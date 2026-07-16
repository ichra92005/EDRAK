import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Setup JSON body parsing
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Supabase configuration
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('WARNING: SUPABASE_URL or SUPABASE_ANON_KEY is not defined in environment variables.');
}

// User-scoped Supabase client (respects RLS)
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Admin-scoped Supabase client (bypasses RLS)
const supabaseAdmin = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// WS client maps
const wsClients = new Map<string, WebSocket>();

// ────────────────────────────────────────────────────────────────
// AUTHENTICATION MIDDLEWARE
// ────────────────────────────────────────────────────────────────

async function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Non autorisé - Session manquante' });
  }

  try {
    let userId = '';

    // Handle mock token for development compatibility
    if (token.startsWith('token-')) {
      userId = token.replace('token-', '');
    } else {
      // Validate token with Supabase Auth
      const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
      if (authErr || !user) {
        return res.status(401).json({ error: 'Session expirée ou invalide' });
      }
      userId = user.id;
    }

    // Retrieve user details from public.users
    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileErr || !profile) {
      return res.status(401).json({ error: 'Utilisateur introuvable dans la base de données' });
    }

    if (profile.status === 'suspended') {
      return res.status(403).json({ error: 'Votre compte est suspendu. Veuillez contacter l\'administration.' });
    }

    req.user = profile;
    next();
  } catch (err) {
    console.error('Auth verification error:', err);
    res.status(500).json({ error: 'Erreur d\'authentification' });
  }
}

function requireRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès interdit - Rôle insuffisant' });
    }
    next();
  };
}

// ────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ────────────────────────────────────────────────────────────────

// Base64 file upload helper to Supabase Storage
async function uploadBase64ToStorage(bucketName: string, fileData: string, fileName: string): Promise<string> {
  const base64Content = fileData.split(',')[1] || fileData;
  const buffer = Buffer.from(base64Content, 'base64');
  
  const fileExt = path.extname(fileName);
  const baseName = path.basename(fileName, fileExt).replace(/[^a-zA-Z0-9]/g, '_');
  const uniqueName = `${Date.now()}_${baseName}${fileExt}`;

  let mimeType = 'application/octet-stream';
  if (fileExt === '.pdf') mimeType = 'application/pdf';
  else if (['.jpg', '.jpeg'].includes(fileExt.toLowerCase())) mimeType = 'image/jpeg';
  else if (fileExt === '.png') mimeType = 'image/png';
  else if (fileExt === '.mp3') mimeType = 'audio/mpeg';
  else if (fileExt === '.mp4') mimeType = 'video/mp4';

  const { error } = await supabaseAdmin.storage
    .from(bucketName)
    .upload(uniqueName, buffer, {
      contentType: mimeType,
      upsert: true
    });

  if (error) {
    console.error(`Storage Upload Error in bucket ${bucketName}:`, error);
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: { publicUrl } } = supabaseAdmin.storage
    .from(bucketName)
    .getPublicUrl(uniqueName);

  return publicUrl;
}

// Send persistent notification & emit realtime event
async function sendNotification(userId: string, message: string, notificationType = 'general') {
  try {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      message,
      type: notificationType,
      read: false,
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin
      .from('notifications')
      .insert(newNotif);

    const ws = wsClients.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'notification',
        data: newNotif
      }));
    }
  } catch (err) {
    console.error('Error sending notification:', err);
  }
}

function notifyApproval(userId: string, type: 'enrollmentApproved' | 'paymentApproved', data: any) {
  const ws = wsClients.get(userId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type, data }));
  }
}

// Conflict detector
async function detectConflictsAndNotify() {
  try {
    const { data: enrollments } = await supabaseAdmin
      .from('enrollments')
      .select('courseId, userId')
      .eq('status', 'active');

    const { data: sessions } = await supabaseAdmin.from('sessions').select('*');
    const { data: studentUsers } = await supabaseAdmin.from('users').select('id, name').eq('role', 'student');

    if (!enrollments || !sessions || !studentUsers) return [];

    const conflicts: any[] = [];
    const studentEnrollMap = new Map<string, string[]>();

    enrollments.forEach((e: any) => {
      const list = studentEnrollMap.get(e.userId) || [];
      list.push(e.courseId);
      studentEnrollMap.set(e.userId, list);
    });

    studentUsers.forEach((student: any) => {
      const enrolledCourseIds = studentEnrollMap.get(student.id) || [];
      if (enrolledCourseIds.length === 0) return;

      const studentSessions = sessions.filter((s: any) => enrolledCourseIds.includes(s.courseId));

      for (let i = 0; i < studentSessions.length; i++) {
        for (let j = i + 1; j < studentSessions.length; j++) {
          const s1 = studentSessions[i];
          const s2 = studentSessions[j];

          const t1_start = new Date(s1.scheduledAt).getTime();
          const t1_end = t1_start + (Number(s1.duration || 60) * 60 * 1000);

          const t2_start = new Date(s2.scheduledAt).getTime();
          const t2_end = t2_start + (Number(s2.duration || 60) * 60 * 1000);

          if (t1_start < t2_end && t2_start < t1_end) {
            conflicts.push({
              id: `conflict-${s1.id}-${s2.id}`,
              studentId: student.id,
              studentName: student.name,
              course1Id: s1.courseId,
              course1Title: s1.courseTitle,
              course2Id: s2.courseId,
              course2Title: s2.courseTitle,
              overlappingTime: `${new Date(s1.scheduledAt).toLocaleTimeString()} - ${new Date(s2.scheduledAt).toLocaleTimeString()}`
            });
          }
        }
      }
    });

    const { data: admins } = await supabaseAdmin.from('users').select('id').eq('role', 'admin');
    if (admins) {
      admins.forEach((admin: any) => {
        const ws = wsClients.get(admin.id);
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'conflict',
            data: { count: conflicts.length, conflicts }
          }));
        }
      });
    }

    return conflicts;
  } catch (err) {
    console.error('Conflict detection error:', err);
    return [];
  }
}

// ────────────────────────────────────────────────────────────────
// AUTH ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      // Demo accounts auto-creation/login fallback for seamless local tests
      const demoAccounts: Record<string, { role: string; name: string; phone: string }> = {
        'admin@academy.com': { role: 'admin', name: 'Directeur Admin', phone: '+213555000001' },
        'sarah@academy.com': { role: 'teacher', name: 'Dr. Sarah Jenkins', phone: '+213555000002' },
        'alan@academy.com': { role: 'teacher', name: 'Prof. Alan Turing', phone: '+213555000003' },
        'alex@academy.com': { role: 'student', name: 'Alex Mercer', phone: '+213555000004' },
        'sophia@academy.com': { role: 'student', name: 'Sophia Chen', phone: '+213555000005' }
      };

      const demo = demoAccounts[email.toLowerCase()];
      const isCorrectDemoPassword = password === (email.toLowerCase().includes('admin') ? 'admin' : email.toLowerCase().includes('teacher') ? 'teacher' : 'student');

      if (demo && isCorrectDemoPassword) {
        const { data: signUpData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
          email,
          password,
          email_confirm: true
        });

        if (!signUpError && signUpData.user) {
          await supabaseAdmin.from('users').insert({
            id: signUpData.user.id,
            name: demo.name,
            email,
            role: demo.role,
            isActive: true,
            status: 'active',
            phone: demo.phone
          });

          const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({ email, password });
          if (!retryError && retryData) {
            const { data: profile } = await supabaseAdmin.from('users').select('*').eq('id', signUpData.user.id).single();
            return res.json({ user: profile, token: retryData.session.access_token });
          }
        }
      }
      return res.status(401).json({ error: 'Identifiants incorrects ou compte introuvable.' });
    }

    const { data: profile, error: profileErr } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileErr || !profile) {
      // Create profile on-the-fly if auth user exists but public profile table is empty
      const newProfile = {
        id: authData.user.id,
        name: authData.user.email?.split('@')[0] || 'Utilisateur',
        email: authData.user.email || email,
        role: 'student',
        isActive: true,
        status: 'active',
        phone: ''
      };
      await supabaseAdmin.from('users').insert(newProfile);
      return res.json({ user: newProfile, token: authData.session.access_token });
    }

    if (profile.status === 'suspended') {
      return res.status(403).json({ error: 'Votre compte est suspendu. Contactez l\'administration.' });
    }

    res.json({ user: profile, token: authData.session.access_token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la connexion' });
  }
});

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body;

  try {
    const { data: exists } = await supabaseAdmin.from('users').select('id').eq('email', email).maybeSingle();
    if (exists) {
      return res.status(400).json({ error: 'Un compte avec cet e-mail existe déjà.' });
    }

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password
    });

    if (signUpError) {
      return res.status(400).json({ error: signUpError.message });
    }

    const newUser = {
      id: signUpData.user!.id,
      name,
      email,
      role: 'student',
      isActive: false,
      status: 'pending',
      phone: phone || ''
    };

    const { error: insertErr } = await supabaseAdmin.from('users').insert(newUser);
    if (insertErr) {
      return res.status(500).json({ error: insertErr.message });
    }

    res.status(201).json({
      user: newUser,
      token: signUpData.session?.access_token || `token-${newUser.id}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de l\'inscription' });
  }
});

// ────────────────────────────────────────────────────────────────
// STUDENT PORTAL ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Get active enrollments for current student
app.get('/api/enrollments/mine', authenticateToken, async (req: any, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('enrollments')
      .select('*, courses(*)')
      .eq('userId', req.user.id)
      .eq('status', 'active');

    const results = data?.map((e: any) => ({ ...e, course: e.courses })) || [];
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Erreur de base de données' });
  }
});

// Get all student enrollments (even pending/rejected)
app.get('/api/enrollments/all_mine', authenticateToken, async (req: any, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('enrollments')
      .select('*, courses(*)')
      .eq('userId', req.user.id);

    const results = data?.map((e: any) => ({ ...e, course: e.courses })) || [];
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Erreur de base de données' });
  }
});

// Enroll into a course (POST)
app.post('/api/enrollments', authenticateToken, async (req: any, res) => {
  const { courseId } = req.body;

  try {
    const { data: exists } = await supabaseAdmin
      .from('enrollments')
      .select('id')
      .eq('userId', req.user.id)
      .eq('courseId', courseId)
      .maybeSingle();

    if (exists) {
      return res.status(400).json({ error: 'Déjà inscrit à ce cours' });
    }

    const newEnroll = {
      id: `enroll-${Date.now()}`,
      courseId,
      userId: req.user.id,
      status: 'pending_admin',
      progress: 0,
      completedResources: [],
      enrolledAt: new Date().toISOString()
    };

    await supabaseAdmin.from('enrollments').insert(newEnroll);
    res.status(201).json(newEnroll);
  } catch (err) {
    res.status(500).json({ error: 'Erreur de base de données' });
  }
});

// Attendance stats per course
app.get('/api/attendance/stats/:courseId', authenticateToken, async (req: any, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('attendance')
      .select('*')
      .eq('courseId', req.params.courseId)
      .eq('userId', req.user.id)
      .maybeSingle();

    res.json(data || { attended: 0, total: 0 });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Sessions of a specific course
app.get('/api/sessions', authenticateToken, async (req, res) => {
  const { course_id } = req.query;

  try {
    let q = supabaseAdmin.from('sessions').select('*');
    if (course_id) {
      q = q.eq('courseId', course_id);
    }
    const { data } = await q;
    const sorted = (data || []).sort((a: any, b: any) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Homework of a course
app.get('/api/homework', authenticateToken, async (req, res) => {
  const { course_id } = req.query;

  try {
    let q = supabaseAdmin.from('homework').select('*');
    if (course_id) {
      q = q.eq('courseId', course_id);
    }
    const { data: homeworks } = await q;
    const { data: submissions } = await supabaseAdmin.from('homework_submissions').select('*');

    const result = (homeworks || []).map((hw: any) => {
      const subs = (submissions || []).filter((s: any) => s.homeworkId === hw.id);
      return { ...hw, submissions: subs };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Submit homework file
app.post('/api/homework/:id/submit', authenticateToken, async (req: any, res) => {
  const { id: hwId } = req.params;
  const { fileData, fileName } = req.body;

  try {
    let fileUrl = '';
    if (fileData && fileName) {
      fileUrl = await uploadBase64ToStorage('homework-submissions', fileData, fileName);
    }

    const newSubmission = {
      id: `sub-${Date.now()}`,
      homeworkId: hwId,
      studentId: req.user.id,
      studentName: req.user.name,
      file: fileUrl,
      submittedAt: new Date().toISOString(),
      grade: '',
      feedback: ''
    };

    // Remove existing submission for this student on this homework (acting like overwrite)
    await supabaseAdmin.from('homework_submissions').delete().eq('homeworkId', hwId).eq('studentId', req.user.id);
    await supabaseAdmin.from('homework_submissions').insert(newSubmission);

    res.json(newSubmission);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Erreur lors de la soumission' });
  }
});

// Quizzes of a course
app.get('/api/quiz', authenticateToken, async (req, res) => {
  const { course_id } = req.query;

  try {
    let q = supabaseAdmin.from('quizzes').select('*');
    if (course_id) {
      q = q.eq('courseId', course_id);
    }
    const { data: quizzes } = await q;
    const { data: submissions } = await supabaseAdmin.from('quiz_submissions').select('*');

    const result = (quizzes || []).map((qz: any) => {
      const subs = (submissions || []).filter((s: any) => s.quizId === qz.id);
      return { ...qz, submissions: subs };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Submit Quiz answers
app.post('/api/quiz/:id/submit', authenticateToken, async (req: any, res) => {
  const { id: quizId } = req.params;
  const { answers } = req.body;

  try {
    const { data: quiz } = await supabaseAdmin.from('quizzes').select('*').eq('id', quizId).single();
    if (!quiz) return res.status(404).json({ error: 'Quiz introuvable' });

    let score = 0;
    const questions = quiz.questions || [];
    questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correctOptionIndex) {
        score++;
      }
    });

    const newSub = {
      id: `qsub-${Date.now()}`,
      quizId,
      studentId: req.user.id,
      answers,
      score,
      totalQuestions: questions.length,
      submittedAt: new Date().toISOString()
    };

    await supabaseAdmin.from('quiz_submissions').delete().eq('quizId', quizId).eq('studentId', req.user.id);
    await supabaseAdmin.from('quiz_submissions').insert(newSub);

    // Auto-update enrollment progress
    const { data: enrollment } = await supabaseAdmin
      .from('enrollments')
      .select('*')
      .eq('userId', req.user.id)
      .eq('courseId', quiz.courseId)
      .maybeSingle();

    if (enrollment) {
      const completed = enrollment.completedResources || [];
      if (!completed.includes(quizId)) {
        completed.push(quizId);
      }

      const { data: courseResources } = await supabaseAdmin.from('resources').select('id').eq('courseId', quiz.courseId);
      const { data: courseQuizzes } = await supabaseAdmin.from('quizzes').select('id').eq('courseId', quiz.courseId);

      const totalCount = (courseResources?.length || 0) + (courseQuizzes?.length || 0);
      const progress = Math.min(100, Math.round((completed.length / (totalCount || 1)) * 100));

      await supabaseAdmin
        .from('enrollments')
        .update({ completedResources: completed, progress })
        .eq('id', enrollment.id);
    }

    res.json(newSub);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Erreur' });
  }
});

// ────────────────────────────────────────────────────────────────
// PAYMENT FLOW ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Submit Payment proof
app.post('/api/payments/submit', authenticateToken, async (req: any, res) => {
  const { enrollment_id, fileData, fileName } = req.body;

  try {
    const { data: enrollment } = await supabaseAdmin.from('enrollments').select('*').eq('id', enrollment_id).single();
    if (!enrollment) return res.status(404).json({ error: 'Inscription introuvable' });

    const { data: course } = await supabaseAdmin.from('courses').select('*').eq('id', enrollment.courseId).single();

    let fileUrl = '';
    if (fileData && fileName) {
      fileUrl = await uploadBase64ToStorage('payment-receipts', fileData, fileName);
    }

    const newPayment = {
      id: `pay-${Date.now()}`,
      enrollmentId: enrollment_id,
      studentName: req.user.name,
      studentPhone: req.user.phone || '',
      courseName: course?.title_fr || 'Cours',
      file: fileUrl,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      amount: course?.price || 0,
      method: 'CCP / Virement'
    };

    await supabaseAdmin.from('payments').insert(newPayment);
    await supabaseAdmin.from('enrollments').update({ status: 'pending_payment' }).eq('id', enrollment_id);

    res.status(201).json(newPayment);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Erreur' });
  }
});

// Get Notifications
app.get('/api/notifications', authenticateToken, async (req: any, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('userId', req.user.id);

    const sorted = (data || []).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Mark notification as read
app.post('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    await supabaseAdmin.from('notifications').update({ read: true }).eq('id', req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Mark all notifications as read
app.post('/api/notifications/read-all', authenticateToken, async (req: any, res) => {
  try {
    await supabaseAdmin.from('notifications').update({ read: true }).eq('userId', req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});


// ────────────────────────────────────────────────────────────────
// TEACHER PORTAL ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Get teacher sessions
app.get('/api/sessions/mine', authenticateToken, requireRole(['teacher', 'admin']), async (req: any, res) => {
  try {
    const { data } = await supabaseAdmin.from('sessions').select('*').eq('teacherId', req.user.id);
    const sorted = (data || []).sort((a: any, b: any) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Add live session (Admin only)
app.post('/api/sessions', authenticateToken, requireRole(['admin']), async (req: any, res) => {
  const { courseId, title, scheduledAt, duration, teacherId: reqTeacherId, groupId } = req.body;

  try {
    const { data: course } = await supabaseAdmin.from('courses').select('*').eq('id', courseId).single();
    if (!course) return res.status(404).json({ error: 'Cours introuvable' });

    const randomStr = Math.random().toString(36).substring(2, 5) + '-' + 
                      Math.random().toString(36).substring(2, 6) + '-' + 
                      Math.random().toString(36).substring(2, 5);
    const meetLink = `https://meet.google.com/${randomStr}`;

    const { data: group } = groupId ? await supabaseAdmin.from('groups').select('*').eq('id', groupId).single() : { data: null };

    const newSession = {
      id: `session-${Date.now()}`,
      courseId,
      courseTitle: course.title_fr || course.title,
      title,
      scheduledAt,
      duration: duration || 60,
      meetLink,
      teacherId: reqTeacherId || course.teacherId || req.user.id,
      groupId: groupId || null,
      groupName: group?.name || null
    };

    await supabaseAdmin.from('sessions').insert(newSession);
    detectConflictsAndNotify();

    res.status(201).json(newSession);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Edit live session (Admin only)
app.patch('/api/sessions/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;
  const { title, courseId, scheduledAt, duration, meetLink } = req.body;

  try {
    const { data: session } = await supabaseAdmin.from('sessions').select('*').eq('id', id).single();
    if (!session) return res.status(404).json({ error: 'Séance introuvable' });

    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (scheduledAt !== undefined) updates.scheduledAt = scheduledAt;
    if (duration !== undefined) updates.duration = duration;
    if (meetLink !== undefined) updates.meetLink = meetLink;

    if (courseId && courseId !== session.courseId) {
      const { data: course } = await supabaseAdmin.from('courses').select('*').eq('id', courseId).single();
      if (course) {
        updates.courseId = courseId;
        updates.courseTitle = course.title_fr || course.title;
      }
    }

    const { data: updated } = await supabaseAdmin.from('sessions').update(updates).eq('id', id).select().single();
    detectConflictsAndNotify();

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Cancel live session (Admin only)
app.delete('/api/sessions/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await supabaseAdmin.from('sessions').delete().eq('id', req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Add manual payment by Admin
app.post('/api/admin/payments/manual', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { userId, courseId, date } = req.body;

  try {
    const { data: student } = await supabaseAdmin.from('users').select('*').eq('id', userId).single();
    if (!student) return res.status(404).json({ error: 'Étudiant introuvable' });

    const { data: course } = await supabaseAdmin.from('courses').select('*').eq('id', courseId).single();
    if (!course) return res.status(404).json({ error: 'Cours introuvable' });

    let { data: enroll } = await supabaseAdmin.from('enrollments').select('*').eq('userId', userId).eq('courseId', courseId).maybeSingle();
    if (!enroll) {
      const newEnroll = {
        id: `enroll-${Date.now()}`,
        courseId,
        userId,
        status: 'active',
        progress: 0,
        completedResources: [],
        enrolledAt: date || new Date().toISOString()
      };
      const { data: inserted } = await supabaseAdmin.from('enrollments').insert(newEnroll).select().single();
      enroll = inserted;
    } else {
      const { data: updated } = await supabaseAdmin.from('enrollments').update({ status: 'active' }).eq('id', enroll.id).select().single();
      enroll = updated;
    }

    const newPayment = {
      id: `pay-${Date.now()}`,
      enrollmentId: enroll!.id,
      studentName: student.name || 'Étudiant',
      studentPhone: student.phone || '',
      courseName: course.title_fr || course.title,
      file: '',
      status: 'approved',
      submittedAt: date || new Date().toISOString(),
      amount: course.price || 0,
      method: 'Espèces / Manuel (Par Administrateur)'
    };

    await supabaseAdmin.from('payments').insert(newPayment);

    notifyApproval(userId, 'paymentApproved', enroll);
    await sendNotification(userId, `Votre paiement pour le cours "${course.title_fr || course.title}" a été enregistré manuellement par l'administration !`);

    res.status(201).json({ success: true, payment: newPayment });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Erreur' });
  }
});

// Resources upload
app.post('/api/resources', authenticateToken, requireRole(['teacher', 'admin']), async (req: any, res) => {
  const { courseId, title, type, fileData, fileName, lessonId } = req.body;

  try {
    let fileUrl = '';
    if (fileData && fileName) {
      fileUrl = await uploadBase64ToStorage('course-resources', fileData, fileName);
    }

    const { data: existing } = await supabaseAdmin.from('resources').select('id').eq('courseId', courseId);
    const order = (existing?.length || 0) + 1;

    const newResource = {
      id: `resource-${Date.now()}`,
      courseId,
      title,
      type: type || 'pdf',
      url: fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order,
      uploadedAt: new Date().toISOString(),
      lessonId: lessonId || null
    };

    await supabaseAdmin.from('resources').insert(newResource);

    // Notify enrolled students
    const { data: enrolls } = await supabaseAdmin.from('enrollments').select('userId').eq('courseId', courseId);
    const { data: course } = await supabaseAdmin.from('courses').select('title_fr').eq('id', courseId).single();
    const courseName = course?.title_fr || 'Cours';

    if (enrolls) {
      for (const e of enrolls) {
        await sendNotification(
          e.userId,
          `Un nouveau document a été partagé par l'enseignant : "${title}" dans le cours "${courseName}" / قام الأستاذ برفع مستند جديد: "${title}" في مادة "${courseName}"`,
          'resource_upload'
        );
      }
    }

    res.status(201).json(newResource);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors du téléchargement' });
  }
});

// List resources
app.get('/api/resources', authenticateToken, async (req, res) => {
  const { course_id } = req.query;

  try {
    let q = supabaseAdmin.from('resources').select('*');
    if (course_id) {
      q = q.eq('courseId', course_id);
    }
    const { data } = await q;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Modify a resource
app.patch('/api/resources/:id', authenticateToken, requireRole(['teacher', 'admin']), async (req, res) => {
  const { id } = req.params;
  const { title, type, url, lessonId } = req.body;

  try {
    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (type !== undefined) updates.type = type;
    if (url !== undefined) updates.url = url;
    if (lessonId !== undefined) updates.lessonId = lessonId;

    const { data } = await supabaseAdmin.from('resources').update(updates).eq('id', id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Delete a resource
app.delete('/api/resources/:id', authenticateToken, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    await supabaseAdmin.from('resources').delete().eq('id', req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Create quiz
app.post('/api/quiz/create', authenticateToken, requireRole(['teacher', 'admin']), async (req: any, res) => {
  const { courseId, title, dueDate, questions, lessonId } = req.body;
  const quizId = `quiz-${Date.now()}`;

  try {
    const newQuiz = {
      id: quizId,
      courseId,
      title,
      dueDate,
      questions: questions || [],
      lessonId: lessonId || null
    };

    await supabaseAdmin.from('quizzes').insert(newQuiz);

    // Auto-generate matching resource item
    const { data: existing } = await supabaseAdmin.from('resources').select('id').eq('courseId', courseId);
    const order = (existing?.length || 0) + 1;

    const newResource = {
      id: quizId,
      courseId,
      title,
      type: 'quiz',
      url: `/quiz/${quizId}`,
      order,
      uploadedAt: new Date().toISOString(),
      lessonId: lessonId || null
    };

    await supabaseAdmin.from('resources').insert(newResource);

    // Notify students
    const { data: enrolls } = await supabaseAdmin.from('enrollments').select('userId').eq('courseId', courseId);
    const { data: course } = await supabaseAdmin.from('courses').select('title_fr').eq('id', courseId).single();
    const courseName = course?.title_fr || 'Cours';

    if (enrolls) {
      for (const e of enrolls) {
        await sendNotification(
          e.userId,
          `Nouveau quiz d'évaluation disponible : "${title}" dans le cours "${courseName}" / تم طرح اختبار تفاعلي جديد: "${title}" في مادة "${courseName}"`,
          'quiz_created'
        );
      }
    }

    res.status(201).json(newQuiz);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la création du quiz' });
  }
});

// Create homework
app.post('/api/homework/create', authenticateToken, requireRole(['teacher', 'admin']), async (req: any, res) => {
  const { courseId, title, dueDate, fileData, fileName } = req.body;

  try {
    let fileUrl = '';
    if (fileData && fileName) {
      fileUrl = await uploadBase64ToStorage('course-resources', fileData, fileName);
    }

    const newHw = {
      id: `hw-${Date.now()}`,
      courseId,
      title,
      dueDate,
      file: fileUrl
    };

    await supabaseAdmin.from('homework').insert(newHw);
    res.status(201).json(newHw);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Get submissions for grading
app.get('/api/homework/submissions', authenticateToken, requireRole(['teacher', 'admin']), async (req: any, res) => {
  try {
    const { data: courses } = await supabaseAdmin.from('courses').select('id').eq('teacherId', req.user.id);
    const myCourseIds = courses?.map((c) => c.id) || [];

    const { data: homeworks } = await supabaseAdmin.from('homework').select('id, title').in('courseId', myCourseIds);
    const myHwIds = homeworks?.map((h) => h.id) || [];

    const { data: subs } = await supabaseAdmin.from('homework_submissions').select('*').in('homeworkId', myHwIds);

    const result = (subs || []).map((s: any) => {
      const hw = homeworks?.find((h) => h.id === s.homeworkId);
      return {
        homeworkId: s.homeworkId,
        homeworkTitle: hw?.title || 'Devoirs',
        ...s
      };
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Grade homework submission
app.patch('/api/homework/:id/grade', authenticateToken, requireRole(['teacher', 'admin']), async (req, res) => {
  const { id: hwId } = req.params;
  const { studentId, grade, feedback } = req.body;

  try {
    const { data: submission } = await supabaseAdmin
      .from('homework_submissions')
      .update({ grade, feedback })
      .eq('homeworkId', hwId)
      .eq('studentId', studentId)
      .select()
      .single();

    const { data: hw } = await supabaseAdmin.from('homework').select('title').eq('id', hwId).single();
    await sendNotification(studentId, `Votre devoir "${hw?.title || 'Devoir'}" a été noté ! Note: ${grade}`);

    res.json(submission);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la notation' });
  }
});


// ────────────────────────────────────────────────────────────────
// CHAT ENDPOINTS
// ────────────────────────────────────────────────────────────────

app.get('/api/messages/inbox', authenticateToken, async (req: any, res) => {
  try {
    const { data: myChats } = await supabaseAdmin
      .from('chats')
      .select('*')
      .contains('participants', [req.user.id]);

    if (!myChats) return res.json([]);

    const { data: allUsers } = await supabaseAdmin.from('users').select('id, name, role');
    const { data: allMessages } = await supabaseAdmin.from('messages').select('*');

    const hydrated = myChats.map((chat: any) => {
      const otherId = chat.participants.find((p: string) => p !== req.user.id);
      const otherUser = allUsers?.find((u: any) => u.id === otherId) || {
        id: 'deleted-user',
        name: 'Utilisateur',
        role: 'student'
      };

      const chatMsgs = (allMessages || [])
        .filter((m: any) => m.chatId === chat.id)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      return {
        id: chat.id,
        otherParticipant: otherUser,
        messages: chatMsgs
      };
    });

    res.json(hydrated);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

app.post('/api/messages/send', authenticateToken, async (req: any, res) => {
  const { receiver_id, content } = req.body;

  try {
    const { data: chats } = await supabaseAdmin
      .from('chats')
      .select('*')
      .contains('participants', [req.user.id])
      .contains('participants', [receiver_id]);

    let chat = chats?.[0];
    if (!chat) {
      chat = {
        id: `chat-${Date.now()}`,
        participants: [req.user.id, receiver_id],
        createdAt: new Date().toISOString()
      };
      await supabaseAdmin.from('chats').insert(chat);
    }

    const newMsg = {
      id: `msg-${Date.now()}`,
      chatId: chat.id,
      senderId: req.user.id,
      senderName: req.user.name,
      text: content,
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin.from('messages').insert(newMsg);

    const recipientSocket = wsClients.get(receiver_id);
    if (recipientSocket && recipientSocket.readyState === WebSocket.OPEN) {
      recipientSocket.send(JSON.stringify({
        type: 'message',
        data: {
          chatId: chat.id,
          message: newMsg
        }
      }));
    }

    res.status(201).json(newMsg);
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de l\'envoi du message' });
  }
});


// ────────────────────────────────────────────────────────────────
// ADMIN PORTAL ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Get users list
app.get('/api/users', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('users').select('*');
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Update user status (Activate/Suspend)
app.patch('/api/users/:id/status', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;
  const { status, isActive } = req.body;

  try {
    const updates: any = {};
    if (status !== undefined) updates.status = status;
    if (isActive !== undefined) updates.isActive = isActive;

    const { data } = await supabaseAdmin.from('users').update(updates).eq('id', id).select().single();
    
    if (status === 'suspended') {
      await supabaseAdmin.auth.admin.updateUserById(id, { ban_duration: 'none' });
    }
    
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Delete user
app.delete('/api/users/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await supabaseAdmin.auth.admin.deleteUser(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Enrollment Approvals list (GET)
app.get('/api/enrollments', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { status } = req.query;

  try {
    let q = supabaseAdmin.from('enrollments').select('*, users(*), courses(*)');
    if (status) {
      q = q.eq('status', status);
    }
    const { data } = await q;

    const hydrated = (data || []).map((e: any) => ({
      ...e,
      studentName: e.users?.name || 'Étudiant',
      courseName: e.courses?.title_fr || 'Cours'
    }));

    res.json(hydrated);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Get enrollments by User ID
app.get('/api/enrollments/:userId', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('enrollments').select('*').eq('userId', req.params.userId);
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Approve Enrollment -> moves to pending_payment
app.patch('/api/enrollments/:id/approve', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data: enroll } = await supabaseAdmin
      .from('enrollments')
      .update({ status: 'pending_payment' })
      .eq('id', req.params.id)
      .select()
      .single();

    if (!enroll) return res.status(404).json({ error: 'Inscription introuvable' });

    const { data: course } = await supabaseAdmin.from('courses').select('title_fr').eq('id', enroll.courseId).single();
    const courseName = course?.title_fr || 'Cours';

    await sendNotification(
      enroll.userId,
      `Votre inscription au cours "${courseName}" a été approuvée par l\'admin ! / تمت الموافقة على طلب تسجيلك في "${courseName}" من قبل الإدارة!`,
      'enrollment_approved'
    );
    notifyApproval(enroll.userId, 'enrollmentApproved', enroll);

    res.json(enroll);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Reject Enrollment
app.patch('/api/enrollments/:id/reject', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('enrollments').update({ status: 'rejected' }).eq('id', req.params.id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Get payments for the logged-in student
app.get('/api/payments/mine', authenticateToken, async (req: any, res) => {
  try {
    const { data: enrollments } = await supabaseAdmin.from('enrollments').select('id').eq('userId', req.user.id);
    const myEnrollIds = enrollments?.map((e) => e.id) || [];

    const { data: payments } = await supabaseAdmin.from('payments').select('*').in('enrollmentId', myEnrollIds);
    res.json(payments || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Payment Proofs list (GET)
app.get('/api/payments', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { status } = req.query;

  try {
    let q = supabaseAdmin.from('payments').select('*');
    if (status) {
      q = q.eq('status', status);
    }
    const { data } = await q;
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Approve Payment proof -> moves enrollment to active
app.patch('/api/payments/:id/approve', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data: payment } = await supabaseAdmin.from('payments').update({ status: 'approved' }).eq('id', req.params.id).select().single();
    if (!payment) return res.status(404).json({ error: 'Preuve introuvable' });

    const { data: enroll } = await supabaseAdmin.from('enrollments').update({ status: 'active' }).eq('id', payment.enrollmentId).select().single();

    if (enroll) {
      const { data: course } = await supabaseAdmin.from('courses').select('title_fr').eq('id', enroll.courseId).single();
      notifyApproval(enroll.userId, 'paymentApproved', enroll);
      await sendNotification(
        enroll.userId,
        `Votre paiement pour le cours "${course?.title_fr || 'Cours'}" a été approuvé ! Le cours est maintenant actif. / تم تأكيد الدفع لمادة "${course?.title_fr || 'Cours'}"! الكورس نشط الآن.`
      );
    }

    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Reject Payment proof
app.patch('/api/payments/:id/reject', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data: payment } = await supabaseAdmin.from('payments').update({ status: 'rejected' }).eq('id', req.params.id).select().single();
    if (!payment) return res.status(404).json({ error: 'Preuve introuvable' });

    const { data: enroll } = await supabaseAdmin.from('enrollments').update({ status: 'pending_payment' }).eq('id', payment.enrollmentId).select().single();

    if (enroll) {
      await sendNotification(enroll.userId, `Preuve de paiement rejetée. Veuillez re-télécharger une preuve valide.`);
    }

    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Get All Courses
app.get('/api/courses', authenticateToken, async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('courses').select('*');
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Get Course by ID (with sessions and resources)
app.get('/api/courses/:id', authenticateToken, async (req: any, res) => {
  const { id } = req.params;

  try {
    const { data: course } = await supabaseAdmin.from('courses').select('*').eq('id', id).single();
    if (!course) return res.status(404).json({ error: 'Cours introuvable' });

    const { data: resources } = await supabaseAdmin.from('resources').select('*').eq('courseId', id);
    let { data: sessions } = await supabaseAdmin.from('sessions').select('*').eq('courseId', id);

    if (req.user && req.user.role === 'student') {
      const { data: groups } = await supabaseAdmin.from('groups').select('*');
      sessions = (sessions || []).filter((s: any) => {
        if (!s.groupId) return true;
        const gp = groups?.find((g) => g.id === s.groupId);
        return gp && (gp.studentIds || []).includes(req.user.id);
      });
    }

    res.json({
      ...course,
      resources: resources || [],
      sessions: sessions || []
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Create Course
app.post('/api/courses', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { 
    title_ar, title_fr, section_type, sub_section, subject, 
    description_ar, description_fr, thumbnail, price, duration_weeks, teacherId 
  } = req.body;

  try {
    let teacherName = 'À attribuer';
    if (teacherId) {
      const { data: teacher } = await supabaseAdmin.from('users').select('name').eq('id', teacherId).single();
      if (teacher) teacherName = teacher.name;
    }

    const newCourse = {
      id: `course-${Date.now()}`,
      title_ar,
      title_fr,
      section_type,
      sub_section,
      subject,
      description_ar,
      description_fr,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
      price: Number(price) || 0,
      duration_weeks: Number(duration_weeks) || 4,
      teacherId: teacherId || null,
      teacherName,
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin.from('courses').insert(newCourse);
    res.status(201).json(newCourse);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Edit Course
app.patch('/api/courses/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;
  const { 
    title_ar, title_fr, section_type, sub_section, subject, 
    description_ar, description_fr, thumbnail, price, duration_weeks, teacherId 
  } = req.body;

  try {
    const updates: any = {};
    if (title_ar !== undefined) updates.title_ar = title_ar;
    if (title_fr !== undefined) updates.title_fr = title_fr;
    if (section_type !== undefined) updates.section_type = section_type;
    if (sub_section !== undefined) updates.sub_section = sub_section;
    if (subject !== undefined) updates.subject = subject;
    if (description_ar !== undefined) updates.description_ar = description_ar;
    if (description_fr !== undefined) updates.description_fr = description_fr;
    if (thumbnail !== undefined) updates.thumbnail = thumbnail;
    if (price !== undefined) updates.price = Number(price);
    if (duration_weeks !== undefined) updates.duration_weeks = Number(duration_weeks);

    if (teacherId !== undefined) {
      updates.teacherId = teacherId || null;
      if (teacherId) {
        const { data: teacher } = await supabaseAdmin.from('users').select('name').eq('id', teacherId).single();
        updates.teacherName = teacher ? teacher.name : 'À attribuer';
      } else {
        updates.teacherName = 'À attribuer';
      }
    }

    const { data } = await supabaseAdmin.from('courses').update(updates).eq('id', id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Delete Course
app.delete('/api/courses/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;

  try {
    await supabaseAdmin.from('courses').delete().eq('id', id);
    res.json({ success: true, message: 'Cours supprimé' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Create Announcement
app.post('/api/announcements', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { title, body, target_role } = req.body;

  try {
    const newAnn = {
      id: `ann-${Date.now()}`,
      title,
      body,
      target_role: target_role || 'all',
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin.from('announcements').insert(newAnn);

    const { data: targetUsers } = await supabaseAdmin.from('users').select('id, role');
    if (targetUsers) {
      for (const u of targetUsers) {
        if (!target_role || target_role === 'all' || u.role === target_role) {
          await sendNotification(
            u.id,
            `Nouvelle annonce : "${title}" / إعلان جديد: "${title}"`,
            'announcement'
          );
        }
      }
    }

    res.status(201).json(newAnn);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Conflict checker API
app.get('/api/conflicts', authenticateToken, requireRole(['admin']), async (req, res) => {
  const conflicts = await detectConflictsAndNotify();
  res.json(conflicts);
});

// Overviews and stats API
app.get('/api/analytics/admin/overview', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data: students } = await supabaseAdmin.from('users').select('id').eq('role', 'student');
    const { data: courses } = await supabaseAdmin.from('courses').select('id');
    const { data: enrolls } = await supabaseAdmin.from('enrollments').select('status');

    const totalStudents = students?.length || 0;
    const activeCourses = courses?.length || 0;
    const pendingPayments = enrolls?.filter((e) => e.status === 'pending_payment').length || 0;
    const pendingEnrollments = enrolls?.filter((e) => e.status === 'pending_admin').length || 0;

    res.json({
      totalStudents,
      activeCourses,
      pendingPayments,
      pendingEnrollments
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Admin stats endpoint (unauthenticated public or dashboard helper)
app.get('/api/stats', async (req, res) => {
  try {
    const { data: students } = await supabaseAdmin.from('users').select('id').eq('role', 'student');
    const { data: courses } = await supabaseAdmin.from('courses').select('id');
    const { data: sessions } = await supabaseAdmin.from('sessions').select('id');

    res.json({
      totalStudents: students?.length || 0,
      totalCourses: courses?.length || 0,
      activeSessions: sessions?.length || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// GET all course requests
app.get('/api/course-requests', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('course_requests').select('*');
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// POST new course request
app.post('/api/course-requests', async (req, res) => {
  const { studentName, studentEmail, courseName } = req.body;

  try {
    const newRequest = {
      id: `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      studentName,
      studentEmail,
      courseName,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin.from('course_requests').insert(newRequest);
    res.json(newRequest);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Update course request status
app.post('/api/course-requests/:id/status', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const { data } = await supabaseAdmin.from('course_requests').update({ status }).eq('id', id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});


// ────────────────────────────────────────────────────────────────
// GENERAL COURSES LIST (PUBLIC)
// ────────────────────────────────────────────────────────────────

app.get('/api/courses_public', async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('courses').select('*');
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// ────────────────────────────────────────────────────────────────
// USER TOGGLE STATUS BACKEND COMPATIBILITY
// ────────────────────────────────────────────────────────────────
app.post('/api/users/:id/toggle', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;

  try {
    const { data: u } = await supabaseAdmin.from('users').select('isActive').eq('id', id).single();
    if (!u) return res.status(404).json({ error: 'Utilisateur introuvable' });

    const { data } = await supabaseAdmin.from('users').update({ isActive: !u.isActive }).eq('id', id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// ────────────────────────────────────────────────────────────────
// EDIT USER INFO & COMPREHENSIVE PAYMENT/ENROLLMENT STATUS
// ────────────────────────────────────────────────────────────────
app.put('/api/admin/users/:id', authenticateToken, requireRole(['admin']), async (req: any, res) => {
  const { id } = req.params;
  const { name, email, phone, role, isActive, enrollments } = req.body;

  try {
    const { data: user } = await supabaseAdmin
      .from('users')
      .update({ name, email, phone, role, isActive })
      .eq('id', id)
      .select()
      .single();

    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

    if (enrollments && Array.isArray(enrollments)) {
      for (const item of enrollments) {
        const { data: existing } = await supabaseAdmin
          .from('enrollments')
          .select('id')
          .eq('userId', id)
          .eq('courseId', item.courseId)
          .maybeSingle();

        if (existing) {
          if (item.status === 'not_enrolled') {
            await supabaseAdmin.from('enrollments').delete().eq('id', existing.id);
          } else {
            await supabaseAdmin.from('enrollments').update({ status: item.status }).eq('id', existing.id);
          }
        } else if (item.status !== 'not_enrolled') {
          await supabaseAdmin.from('enrollments').insert({
            id: `enroll-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            userId: id,
            courseId: item.courseId,
            status: item.status,
            progress: 0,
            completedResources: [],
            enrolledAt: new Date().toISOString()
          });
        }
      }
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur' });
  }
});

// ────────────────────────────────────────────────────────────────
// GROUPS MANAGEMENT ENDPOINTS
// ────────────────────────────────────────────────────────────────

// Get all groups
app.get('/api/groups', authenticateToken, async (req, res) => {
  try {
    const { data: groups } = await supabaseAdmin.from('groups').select('*');
    const { data: courses } = await supabaseAdmin.from('courses').select('*');
    const { data: users } = await supabaseAdmin.from('users').select('id, name, email, role, phone, isActive, createdAt');

    const hydratedGroups = (groups || []).map((group: any) => {
      const course = courses?.find((c) => c.id === group.courseId) || null;
      const students = (group.studentIds || []).map((sId: string) => {
        const u = users?.find((user) => user.id === sId);
        return u || null;
      }).filter(Boolean);

      return {
        ...group,
        course,
        students
      };
    });

    res.json(hydratedGroups);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Create a new group
app.post('/api/groups', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { name, courseId, timing, studentIds } = req.body;

  try {
    const newGroup = {
      id: `group-${Date.now()}`,
      name,
      courseId,
      timing,
      studentIds: studentIds || [],
      createdAt: new Date().toISOString()
    };

    await supabaseAdmin.from('groups').insert(newGroup);
    res.status(201).json(newGroup);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Update an existing group
app.put('/api/groups/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;
  const { name, courseId, timing, studentIds } = req.body;

  try {
    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (courseId !== undefined) updates.courseId = courseId;
    if (timing !== undefined) updates.timing = timing;
    if (studentIds !== undefined) updates.studentIds = studentIds;

    const { data } = await supabaseAdmin.from('groups').update(updates).eq('id', id).select().single();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Delete a group
app.delete('/api/groups/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  const { id } = req.params;

  try {
    await supabaseAdmin.from('groups').delete().eq('id', id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});


// ────────────────────────────────────────────────────────────────
// SUPABASE REALTIME BRIDGE LOGIC
// ────────────────────────────────────────────────────────────────

function initSupabaseRealtime() {
  supabaseAdmin
    .channel('db-changes')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages' },
      async (payload) => {
        try {
          const newMsg = payload.new;
          const { data: chat } = await supabaseAdmin
            .from('chats')
            .select('participants')
            .eq('id', newMsg.chatId)
            .single();

          if (chat) {
            chat.participants.forEach((participantId: string) => {
              if (participantId !== newMsg.senderId) {
                const ws = wsClients.get(participantId);
                if (ws && ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({
                    type: 'message',
                    data: {
                      chatId: newMsg.chatId,
                      message: newMsg
                    }
                  }));
                }
              }
            });
          }
        } catch (err) {
          console.error('Error bridging realtime message:', err);
        }
      }
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications' },
      (payload) => {
        try {
          const newNotif = payload.new;
          const ws = wsClients.get(newNotif.userId);
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'notification',
              data: newNotif
            }));
          }
        } catch (err) {
          console.error('Error bridging realtime notification:', err);
        }
      }
    )
    .subscribe((status) => {
      console.log(`Supabase Realtime bridge registered with status: ${status}`);
    });
}

// ────────────────────────────────────────────────────────────────
// SERVER STARTUP & VITE INTEGRATION
// ────────────────────────────────────────────────────────────────

const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

wss.on('connection', (ws, request) => {
  const urlParams = new URLSearchParams(request.url?.split('?')[1] || '');
  const userId = urlParams.get('userId');

  if (userId) {
    wsClients.set(userId, ws);
    console.log(`User ${userId} socket connected`);
  }

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      if (data.type === 'auth' && data.userId) {
        wsClients.set(data.userId, ws);
        console.log(`User ${data.userId} authenticated via WS message`);
      }
    } catch (err) {
      console.error('WS message error:', err);
    }
  });

  ws.on('close', () => {
    if (userId) {
      wsClients.delete(userId);
      console.log(`User ${userId} socket disconnected`);
    }
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Academy Server running on http://localhost:${PORT}`);
  });

  initSupabaseRealtime();
}

startServer();
