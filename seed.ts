/**
 * Supabase Seed Script
 * Run with: npx tsx seed.ts
 *
 * Populates Supabase Auth and all database tables with demo data
 * from the original academy_db.json file.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// ── Demo Users ──────────────────────────────────────────────────────────────
const DEMO_USERS = [
  {
    email: 'admin@academy.com',
    password: 'admin123',
    profile: {
      name: 'Directeur Admin',
      role: 'admin',
      isActive: true,
      status: 'active',
      phone: '+213555000001'
    }
  },
  {
    email: 'sarah@academy.com',
    password: 'teacher123',
    profile: {
      name: 'Dr. Sarah Jenkins',
      role: 'teacher',
      isActive: true,
      status: 'active',
      phone: '+213555000002'
    }
  },
  {
    email: 'alan@academy.com',
    password: 'teacher123',
    profile: {
      name: 'Prof. Alan Turing',
      role: 'teacher',
      isActive: true,
      status: 'active',
      phone: '+213555000003'
    }
  },
  {
    email: 'alex@academy.com',
    password: 'student123',
    profile: {
      name: 'Alex Mercer',
      role: 'student',
      isActive: true,
      status: 'active',
      phone: '+213555000004'
    }
  },
  {
    email: 'sophia@academy.com',
    password: 'student123',
    profile: {
      name: 'Sophia Chen',
      role: 'student',
      isActive: true,
      status: 'active',
      phone: '+213555000005'
    }
  }
];

// ── Helper ───────────────────────────────────────────────────────────────────
async function upsertUser(userData: typeof DEMO_USERS[0]): Promise<string> {
  const { email, password, profile } = userData;

  // Check if user already exists in public.users by email
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existing) {
    console.log(`  ✓ User ${email} already exists (id: ${existing.id})`);
    return existing.id;
  }

  // Try to create in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (authError) {
    // User may already exist in auth - try listing
    console.warn(`  ⚠ Auth createUser for ${email} returned error: ${authError.message}`);

    // Try to find via admin API
    const { data: { users: authUsers } } = await supabase.auth.admin.listUsers();
    const found = authUsers?.find((u: any) => u.email === email);
    if (found) {
      // Insert profile
      await supabase.from('users').upsert({
        id: found.id,
        email,
        ...profile
      }, { onConflict: 'id' });
      console.log(`  ✓ Linked existing auth user ${email} (id: ${found.id})`);
      return found.id;
    }
    throw new Error(`Failed to create auth user for ${email}: ${authError.message}`);
  }

  const userId = authData.user!.id;

  // Insert profile
  const { error: profileError } = await supabase.from('users').insert({
    id: userId,
    email,
    ...profile
  });

  if (profileError) {
    console.warn(`  ⚠ Profile insert error for ${email}: ${profileError.message}`);
  } else {
    console.log(`  ✓ Created auth user + profile ${email} (id: ${userId})`);
  }

  return userId;
}

// ── Main Seed ────────────────────────────────────────────────────────────────
async function seed() {
  console.log('\n════════════════════════════════════════');
  console.log('  Supabase Seed Script - Edrak Academy  ');
  console.log('════════════════════════════════════════\n');

  // 1. Users
  console.log('📋 Seeding users...');
  const userIdMap: Record<string, string> = {};

  for (const user of DEMO_USERS) {
    try {
      const id = await upsertUser(user);
      // Map the old JSON ids to new Supabase UUIDs
      if (user.profile.role === 'admin') userIdMap['user-admin'] = id;
      else if (user.email === 'sarah@academy.com') userIdMap['user-teacher-1'] = id;
      else if (user.email === 'alan@academy.com') userIdMap['user-teacher-2'] = id;
      else if (user.email === 'alex@academy.com') userIdMap['user-student-1'] = id;
      else if (user.email === 'sophia@academy.com') userIdMap['user-student-2'] = id;
    } catch (err: any) {
      console.error(`  ✗ Failed for ${user.email}: ${err.message}`);
    }
  }

  console.log('\n  User ID mapping:', userIdMap);

  const sarahId = userIdMap['user-teacher-1'];
  const alanId = userIdMap['user-teacher-2'];
  const alexId = userIdMap['user-student-1'];

  // 2. Courses
  console.log('\n📚 Seeding courses...');
  
  const courses = [
    {
      id: 'course-primary-ar',
      title_ar: 'لغة عربية - ابتدائي',
      title_fr: 'Arabe - Primaire',
      section_type: 'support_lessons',
      sub_section: 'primary',
      subject: 'arabic',
      description_ar: 'لغة عربية - ابتدائي - تفاصيل الدورة',
      description_fr: 'Arabe - Primaire - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400',
      price: 2000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-primary-math',
      title_ar: 'رياضيات - ابتدائي',
      title_fr: 'Mathématiques - Primaire',
      section_type: 'support_lessons',
      sub_section: 'primary',
      subject: 'math',
      description_ar: 'رياضيات - ابتدائي - تفاصيل الدورة',
      description_fr: 'Mathématiques - Primaire - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=400',
      price: 2500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-primary-en',
      title_ar: 'إنجليزية - ابتدائي',
      title_fr: 'Anglais - Primaire',
      section_type: 'support_lessons',
      sub_section: 'primary',
      subject: 'english',
      description_ar: 'إنجليزية - ابتدائي - تفاصيل الدورة',
      description_fr: 'Anglais - Primaire - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=400',
      price: 2500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-middle-math',
      title_ar: 'رياضيات - متوسط',
      title_fr: 'Mathématiques - Moyen',
      section_type: 'support_lessons',
      sub_section: 'middle',
      subject: 'math',
      description_ar: 'رياضيات - متوسط - تفاصيل الدورة',
      description_fr: 'Mathématiques - Moyen - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400',
      price: 3000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-middle-physics',
      title_ar: 'فيزياء - متوسط',
      title_fr: 'Physique - Moyen',
      section_type: 'support_lessons',
      sub_section: 'middle',
      subject: 'physics',
      description_ar: 'فيزياء - متوسط - تفاصيل الدورة',
      description_fr: 'Physique - Moyen - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=400',
      price: 3000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-middle-science',
      title_ar: 'علوم - متوسط',
      title_fr: 'Sciences - Moyen',
      section_type: 'support_lessons',
      sub_section: 'middle',
      subject: 'sciences',
      description_ar: 'علوم - متوسط - تفاصيل الدورة',
      description_fr: 'Sciences - Moyen - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1530210120071-aa1d23570a31?auto=format&fit=crop&q=80&w=400',
      price: 3000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-middle-fr',
      title_ar: 'فرنسية - متوسط',
      title_fr: 'Français - Moyen',
      section_type: 'support_lessons',
      sub_section: 'middle',
      subject: 'french',
      description_ar: 'فرنسية - متوسط - تفاصيل الدورة',
      description_fr: 'Français - Moyen - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400',
      price: 2500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-middle-en',
      title_ar: 'إنجليزية - متوسط',
      title_fr: 'Anglais - Moyen',
      section_type: 'support_lessons',
      sub_section: 'middle',
      subject: 'english',
      description_ar: 'إنجليزية - متوسط - تفاصيل الدورة',
      description_fr: 'Anglais - Moyen - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400',
      price: 2500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-business',
      title_ar: 'تسيير واقتصاد - ثانوي',
      title_fr: 'Gestion et Economie - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'business',
      description_ar: 'تسيير واقتصاد - ثانوي - تفاصيل الدورة',
      description_fr: 'Gestion et Economie - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=400',
      price: 4000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-engineering',
      title_ar: 'هندسة - ثانوي',
      title_fr: 'Ingénierie - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'engineering',
      description_ar: 'هندسة - ثانوي - تفاصيل الدورة',
      description_fr: 'Ingénierie - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400',
      price: 4500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-math',
      title_ar: 'رياضيات - ثانوي',
      title_fr: 'Mathématiques - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'math',
      description_ar: 'رياضيات - ثانوي - تفاصيل الدورة',
      description_fr: 'Mathématiques - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400',
      price: 4000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-physics',
      title_ar: 'فيزياء - ثانوي',
      title_fr: 'Physique - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'physics',
      description_ar: 'فيزياء - ثانوي - تفاصيل الدورة',
      description_fr: 'Physique - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=400',
      price: 4000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-science',
      title_ar: 'علوم - ثانوي',
      title_fr: 'Sciences Naturelles - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'sciences',
      description_ar: 'علوم - ثانوي - تفاصيل الدورة',
      description_fr: 'Sciences Naturelles - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=400',
      price: 4000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-fr',
      title_ar: 'فرنسية - ثانوي',
      title_fr: 'Français - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'french',
      description_ar: 'فرنسية - ثانوي - تفاصيل الدورة',
      description_fr: 'Français - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400',
      price: 3500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-secondary-en',
      title_ar: 'إنجليزية - ثانوي',
      title_fr: 'Anglais - Lycée',
      section_type: 'support_lessons',
      sub_section: 'secondary',
      subject: 'english',
      description_ar: 'إنجليزية - ثانوي - تفاصيل الدورة',
      description_fr: 'Anglais - Lycée - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400',
      price: 3500,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-lang-fr',
      title_ar: 'فرنسية تواصلية',
      title_fr: 'Français Communicatif',
      section_type: 'languages',
      sub_section: 'french',
      subject: 'french',
      description_ar: 'فرنسية تواصلية - تفاصيل الدورة',
      description_fr: 'Français Communicatif - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=400',
      price: 5000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-lang-en',
      title_ar: 'إنجليزية تواصلية',
      title_fr: 'Anglais Communicatif',
      section_type: 'languages',
      sub_section: 'english',
      subject: 'english',
      description_ar: 'إنجليزية تواصلية - تفاصيل الدورة',
      description_fr: 'Anglais Communicatif - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&q=80&w=400',
      price: 5000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-spec-pharmacy',
      title_ar: 'دورة بائع صيدلي',
      title_fr: 'Assistant en Pharmacie',
      section_type: 'specialized',
      sub_section: 'pharmacy',
      subject: 'pharmacy',
      description_ar: 'دورة بائع صيدلي - تفاصيل الدورة',
      description_fr: 'Assistant en Pharmacie - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=400',
      price: 12000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-spec-firstaid',
      title_ar: 'إسعافات أولية',
      title_fr: 'Premiers Secours',
      section_type: 'specialized',
      sub_section: 'first_aid',
      subject: 'first_aid',
      description_ar: 'إسعافات أولية - تفاصيل الدورة',
      description_fr: 'Premiers Secours - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=400',
      price: 8000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-self-time',
      title_ar: 'تنظيم الوقت',
      title_fr: 'Gestion du Temps',
      section_type: 'self_development',
      sub_section: 'time_management',
      subject: 'self_development',
      description_ar: 'تنظيم الوقت - تفاصيل الدورة',
      description_fr: 'Gestion du Temps - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=400',
      price: 3000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-self-confidence',
      title_ar: 'الثقة بالنفس',
      title_fr: 'Confiance en Soi',
      section_type: 'self_development',
      sub_section: 'confidence',
      subject: 'self_development',
      description_ar: 'الثقة بالنفس - تفاصيل الدورة',
      description_fr: 'Confiance en Soi - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400',
      price: 3000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    },
    {
      id: 'course-self-speaking',
      title_ar: 'مهارات التحدث والإلقاء',
      title_fr: 'Prise de Parole en Public',
      section_type: 'self_development',
      sub_section: 'public_speaking',
      subject: 'self_development',
      description_ar: 'مهارات التحدث والإلقاء - تفاصيل الدورة',
      description_fr: 'Prise de Parole en Public - Détails du cours',
      thumbnail: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&q=80&w=400',
      price: 4000,
      duration_weeks: 12,
      teacherId: sarahId,
      teacherName: 'Dr. Sarah Jenkins',
      createdAt: new Date().toISOString()
    }
  ];


  const { error: coursesError } = await supabase.from('courses').upsert(courses, { onConflict: 'id' });
  if (coursesError) {
    console.error('  ✗ Courses error:', coursesError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${courses.length} courses`);
  }

  // 3. Resources
  console.log('\n📄 Seeding resources...');
  const resources = [
    {
      id: 'resource-1-1',
      courseId: 'course-1',
      title: 'مقدمة في الهندسة المستوية / Introduction à la Géométrie Plane',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-1-2',
      courseId: 'course-1',
      title: 'الجبر والمعادلات / Algèbre et Équations',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 2,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-1-3',
      courseId: 'course-1',
      title: 'درس مرئي: حل المعادلات / Vidéo: Résolution d\'équations',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      order: 3,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-2-1',
      courseId: 'course-2',
      title: 'Le présent de l\'indicatif / زمن المضارع',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-2-2',
      courseId: 'course-2',
      title: 'Vocabulaire quotidien / المفردات اليومية',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 2,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-3-1',
      courseId: 'course-3',
      title: 'أساسيات الصيدلة / Bases de la Pharmacologie',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-3-2',
      courseId: 'course-3',
      title: 'تسيير مخزون الأدوية / Gestion des stocks de médicaments',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 2,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-4-1',
      courseId: 'course-4',
      title: 'التنظيم الهرموني / Organisation Hormonale',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-5-1',
      courseId: 'course-5',
      title: 'English Grammar Fundamentals / أساسيات القواعد',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 1,
      uploadedAt: new Date().toISOString()
    },
    {
      id: 'resource-5-2',
      courseId: 'course-5',
      title: 'Business Communication in English / التواصل المهني',
      type: 'pdf',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      order: 2,
      uploadedAt: new Date().toISOString()
    }
  ];

  const { error: resourcesError } = await supabase.from('resources').upsert(resources, { onConflict: 'id' });
  if (resourcesError) {
    console.error('  ✗ Resources error:', resourcesError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${resources.length} resources`);
  }

  // 4. Sessions
  console.log('\n🎥 Seeding sessions...');
  const now = new Date();
  const sessions = [
    {
      id: 'session-1',
      courseId: 'course-1',
      courseTitle: 'Soutien Scolaire - Mathématiques Moyen',
      title: 'Math Live Solving / حلول نموذجية مباشرة',
      scheduledAt: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(), // +2 days
      duration: 90,
      meetLink: 'https://meet.google.com/abc-defg-hij',
      teacherId: sarahId
    },
    {
      id: 'session-2',
      courseId: 'course-2',
      courseTitle: 'Formation Linguistique - Français Interactif',
      title: 'Conversation Practice / تدريب على المحادثة',
      scheduledAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(), // +3 days
      duration: 60,
      meetLink: 'https://meet.google.com/xyz-uvwx-yz1',
      teacherId: sarahId
    },
    {
      id: 'session-3',
      courseId: 'course-3',
      courseTitle: 'Formation Spécialisée - Assistant en Pharmacie',
      title: 'Pharmacologie Pratique / الصيدلة العملية',
      scheduledAt: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(), // +4 days
      duration: 120,
      meetLink: 'https://meet.google.com/rst-mnop-qr2',
      teacherId: alanId
    },
    {
      id: 'session-4',
      courseId: 'course-5',
      courseTitle: 'Formation Linguistique - Anglais Communicatif',
      title: 'Business English / الإنجليزية المهنية',
      scheduledAt: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(), // +5 days
      duration: 90,
      meetLink: 'https://meet.google.com/lmn-opqr-st3',
      teacherId: alanId
    }
  ];

  const { error: sessionsError } = await supabase.from('sessions').upsert(sessions, { onConflict: 'id' });
  if (sessionsError) {
    console.error('  ✗ Sessions error:', sessionsError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${sessions.length} sessions`);
  }

  // 5. Enrollments
  console.log('\n📝 Seeding enrollments...');
  if (alexId) {
    const enrollments = [
      {
        id: 'enroll-1',
        courseId: 'course-1',
        userId: alexId,
        status: 'active',
        progress: 50,
        completedResources: ['resource-1-1'],
        enrolledAt: new Date().toISOString()
      },
      {
        id: 'enroll-2',
        courseId: 'course-2',
        userId: alexId,
        status: 'active',
        progress: 0,
        completedResources: [],
        enrolledAt: new Date().toISOString()
      }
    ];

    const { error: enrollError } = await supabase.from('enrollments').upsert(enrollments, { onConflict: 'id' });
    if (enrollError) {
      console.error('  ✗ Enrollments error:', enrollError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${enrollments.length} enrollments`);
    }

    // 6. Attendance
    console.log('\n📊 Seeding attendance...');
    const currentMonth = now.toISOString().slice(0, 7);
    const attendance = [
      {
        id: 'att-1',
        courseId: 'course-1',
        userId: alexId,
        attended: 4,
        total: 5,
        month: currentMonth
      }
    ];

    const { error: attError } = await supabase.from('attendance').upsert(attendance, { onConflict: 'id' });
    if (attError) {
      console.error('  ✗ Attendance error:', attError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${attendance.length} attendance records`);
    }
  }

  // 7. Homework
  console.log('\n📋 Seeding homework...');
  const homework = [
    {
      id: 'hw-1',
      courseId: 'course-1',
      title: 'Geometry Assignment 1 / واجب الهندسة الأول',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      file: ''
    },
    {
      id: 'hw-2',
      courseId: 'course-1',
      title: 'Algebra Practice / تدريب على الجبر',
      dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      file: ''
    },
    {
      id: 'hw-3',
      courseId: 'course-2',
      title: 'Rédaction Française / التعبير الكتابي بالفرنسية',
      dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      file: ''
    }
  ];

  const { error: hwError } = await supabase.from('homework').upsert(homework, { onConflict: 'id' });
  if (hwError) {
    console.error('  ✗ Homework error:', hwError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${homework.length} homework records`);
  }

  // 8. Homework Submissions
  if (alexId) {
    console.log('\n📤 Seeding homework submissions...');
    const submissions = [
      {
        id: 'sub-hw-1',
        homeworkId: 'hw-1',
        studentId: alexId,
        studentName: 'Alex Mercer',
        file: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        submittedAt: new Date().toISOString(),
        grade: '',
        feedback: ''
      }
    ];

    const { error: subError } = await supabase.from('homework_submissions').upsert(submissions, { onConflict: 'id' });
    if (subError) {
      console.error('  ✗ Submissions error:', subError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${submissions.length} homework submissions`);
    }
  }

  // 9. Quizzes
  console.log('\n🧪 Seeding quizzes...');
  const quizzes = [
    {
      id: 'quiz-1',
      courseId: 'course-1',
      title: 'Math Diagnostic Quiz / اختبار الرياضيات التشخيصي',
      dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          questionText: "What is 5 + 7?",
          options: ["10", "11", "12", "13"],
          correctOptionIndex: 2
        },
        {
          questionText: "Solve for x: 2x - 4 = 10",
          options: ["x=5", "x=7", "x=6", "x=8"],
          correctOptionIndex: 1
        },
        {
          questionText: "What is the area of a rectangle with length 6 and width 4?",
          options: ["20", "24", "18", "10"],
          correctOptionIndex: 1
        }
      ]
    },
    {
      id: 'quiz-2',
      courseId: 'course-2',
      title: 'Quiz Français Niveau A2 / اختبار الفرنسية المستوى الثاني',
      dueDate: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          questionText: "Quelle est la forme correcte? / ما هي الصيغة الصحيحة؟",
          options: ["Je mange", "Je mangeons", "Je manges", "Je mangent"],
          correctOptionIndex: 0
        },
        {
          questionText: "Traduisez: 'Je vais à l'école' / ترجم:",
          options: ["I go to the library", "I go to school", "I went to school", "I go to the shop"],
          correctOptionIndex: 1
        }
      ]
    }
  ];

  const { error: quizError } = await supabase.from('quizzes').upsert(quizzes, { onConflict: 'id' });
  if (quizError) {
    console.error('  ✗ Quizzes error:', quizError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${quizzes.length} quizzes`);
  }

  // 10. Chats and Messages
  console.log('\n💬 Seeding chats and messages...');
  if (alexId && sarahId) {
    const chats = [
      {
        id: 'chat-alex-sarah',
        participants: [alexId, sarahId],
        createdAt: new Date().toISOString()
      }
    ];

    const { error: chatError } = await supabase.from('chats').upsert(chats, { onConflict: 'id' });
    if (chatError) {
      console.error('  ✗ Chats error:', chatError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${chats.length} chats`);
    }

    const messages = [
      {
        id: 'msg-1',
        chatId: 'chat-alex-sarah',
        senderId: sarahId,
        senderName: 'Dr. Sarah Jenkins',
        text: 'Hello Alex! Welcome to the course. Let me know if you need help.',
        createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-2',
        chatId: 'chat-alex-sarah',
        senderId: alexId,
        senderName: 'Alex Mercer',
        text: 'Thank you Dr. Sarah! I\'m looking forward to the lessons.',
        createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString()
      }
    ];

    const { error: msgError } = await supabase.from('messages').upsert(messages, { onConflict: 'id' });
    if (msgError) {
      console.error('  ✗ Messages error:', msgError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${messages.length} messages`);
    }
  }

  // 11. Announcements
  console.log('\n📢 Seeding announcements...');
  const announcements = [
    {
      id: 'ann-1',
      title: 'مرحباً بكم في أكاديمية إدراك / Bienvenue à l\'Académie Edrak',
      body: 'يسعدنا إطلاق النظام التعليمي الجديد المتكامل! / Nous sommes ravis de lancer le nouveau système d\'apprentissage en ligne intégré!',
      target_role: 'all',
      createdAt: new Date().toISOString()
    },
    {
      id: 'ann-2',
      title: 'الفصل الدراسي الجديد يبدأ / Nouvelle session de cours',
      body: 'يبدأ الفصل الدراسي الجديد الأسبوع القادم. يرجى التسجيل مبكراً للاستفادة من جميع المواد. / La nouvelle session de cours commence la semaine prochaine. Inscrivez-vous tôt pour profiter de tous les matériaux.',
      target_role: 'student',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'ann-3',
      title: 'تحديث الجداول الدراسية / Mise à jour des horaires',
      body: 'تم تحديث جداول الحصص المباشرة. يرجى مراجعة قسم الحصص لتأكيد مواعيدكم. / Les horaires des cours en direct ont été mis à jour. Veuillez vérifier la section des séances pour confirmer vos rendez-vous.',
      target_role: 'all',
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const { error: annError } = await supabase.from('announcements').upsert(announcements, { onConflict: 'id' });
  if (annError) {
    console.error('  ✗ Announcements error:', annError.message);
  } else {
    console.log(`  ✓ Inserted/updated ${announcements.length} announcements`);
  }

  // 12. Welcome Notifications
  console.log('\n🔔 Seeding notifications...');
  if (alexId) {
    const notifications = [
      {
        id: 'notif-1',
        userId: alexId,
        message: 'مرحباً بك في أكاديمية إدراك! تم تفعيل حسابك بنجاح. / Bienvenue à l\'Académie Edrak! Votre compte a été activé avec succès.',
        type: 'general',
        read: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'notif-2',
        userId: alexId,
        message: 'تم قبول تسجيلك في دروس الرياضيات! يمكنك الآن الوصول لجميع الدروس. / Votre inscription au cours de Mathématiques a été approuvée!',
        type: 'enrollment_approved',
        read: false,
        createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString()
      }
    ];

    const { error: notifError } = await supabase.from('notifications').upsert(notifications, { onConflict: 'id' });
    if (notifError) {
      console.error('  ✗ Notifications error:', notifError.message);
    } else {
      console.log(`  ✓ Inserted/updated ${notifications.length} notifications`);
    }
  }

  console.log('\n════════════════════════════════════════');
  console.log('  ✅ Seed complete! Database is ready.  ');
  console.log('════════════════════════════════════════');
  console.log('\nDemo login credentials:');
  console.log('  Admin:   admin@academy.com   / admin123');
  console.log('  Teacher: sarah@academy.com   / teacher123');
  console.log('  Teacher: alan@academy.com    / teacher123');
  console.log('  Student: alex@academy.com    / student123');
  console.log('  Student: sophia@academy.com  / student123\n');
}

seed().catch((err) => {
  console.error('\n✗ Seed failed:', err);
  process.exit(1);
});
