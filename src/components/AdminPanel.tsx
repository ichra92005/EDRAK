import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  Video, 
  PlusCircle, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  ShieldCheck, 
  Mail, 
  Key,
  Calendar,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Check,
  X,
  Clock,
  Coins,
  FileCheck,
  ExternalLink,
  Link
} from 'lucide-react';
import { Course, Stats, User, CourseRequest, LiveSession } from '../types';
import { useLanguage } from '../context/LanguageContext';

const DAYS_OF_WEEK = [
  { value: 'Saturday', label_fr: 'Samedi', label_ar: 'السبت' },
  { value: 'Sunday', label_fr: 'Dimanche', label_ar: 'الأحد' },
  { value: 'Monday', label_fr: 'Lundi', label_ar: 'الاثنين' },
  { value: 'Tuesday', label_fr: 'Mardi', label_ar: 'الثلاثاء' },
  { value: 'Wednesday', label_fr: 'Mercredi', label_ar: 'الأربعاء' },
  { value: 'Thursday', label_fr: 'Jeudi', label_ar: 'الخميس' },
  { value: 'Friday', label_fr: 'Vendredi', label_ar: 'الجمعة' }
];

const TIME_SLOTS = [
  { value: '08:30 - 10:00', label: '08:30 - 10:00' },
  { value: '10:00 - 11:30', label: '10:00 - 11:30' },
  { value: '13:30 - 15:00', label: '13:30 - 15:00' },
  { value: '15:00 - 16:30', label: '15:00 - 16:30' },
  { value: '16:30 - 18:00', label: '16:30 - 18:00' },
  { value: '18:00 - 19:30', label: '18:00 - 19:30' },
  { value: 'custom', label_fr: 'Autre horaire...', label_ar: 'توقيت مخصص آخر...' }
];

const parseTimingString = (timing: string) => {
  const days: string[] = [];
  const lowerTiming = (timing || '').toLowerCase();
  
  DAYS_OF_WEEK.forEach(day => {
    if (
      lowerTiming.includes(day.value.toLowerCase()) || 
      lowerTiming.includes(day.label_fr.toLowerCase()) || 
      lowerTiming.includes(day.label_ar.toLowerCase())
    ) {
      days.push(day.value);
    }
  });
  
  let slot = '08:30 - 10:00';
  let custom = '';
  const slots = ['08:30 - 10:00', '10:00 - 11:30', '13:30 - 15:00', '15:00 - 16:30', '16:30 - 18:00', '18:00 - 19:30'];
  const foundSlot = slots.find(s => lowerTiming.includes(s));
  if (foundSlot) {
    slot = foundSlot;
  } else {
    const match = timing.match(/\d{2}:\d{2}\s*-\s*\d{2}:\d{2}/);
    if (match) {
      slot = 'custom';
      custom = match[0];
    }
  }
  
  const recurrence = lowerTiming.includes('une seule') || lowerTiming.includes('une fois') || lowerTiming.includes('مرة واحدة') || lowerTiming.includes('once') ? 'once' : 'weekly';
  const dateMatch = timing.match(/\d{4}-\d{2}-\d{2}/);
  const date = dateMatch ? dateMatch[0] : '';
  
  return { days, slot, custom, recurrence: recurrence as 'once' | 'weekly', date };
};

interface AdminPanelProps {
  user: User;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function AdminPanel({ user, showToast }: AdminPanelProps) {
  const { language, dir, t } = useLanguage();
  
  // Navigation Tabs for Admin
  const [currentTab, setCurrentTab] = useState<'users' | 'sessions' | 'payments' | 'courses' | 'groups'>('users');

  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [stats, setStats] = useState<Stats>({ totalStudents: 0, totalCourses: 0, activeSessions: 0 });
  const [activeFormTab, setActiveFormTab] = useState<'student' | 'teacher'>('student');
  
  // Student course interest requests
  const [courseRequests, setCourseRequests] = useState<CourseRequest[]>([]);

  // Weekly Calendar States
  const [anchorDate, setAnchorDate] = useState<Date>(new Date());

  // Sessions Form / Modals State
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [showEditSessionModal, setShowEditSessionModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<any>(null);

  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionCourseId, setSessionCourseId] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [sessionDuration, setSessionDuration] = useState(60);
  const [sessionTeacherId, setSessionTeacherId] = useState('');
  const [sessionGroupId, setSessionGroupId] = useState('');

  // Groups Management States
  const [groups, setGroups] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showEditGroupModal, setShowEditGroupModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [groupName, setGroupName] = useState('');
  const [groupCourseId, setGroupCourseId] = useState('');
  const [groupTiming, setGroupTiming] = useState('');
  const [groupStudentIds, setGroupStudentIds] = useState<string[]>([]);
  const [groupSearchStudentQuery, setGroupSearchStudentQuery] = useState('');

  // Structured Group Timing States
  const [groupDate, setGroupDate] = useState('');
  const [groupSelectedDays, setGroupSelectedDays] = useState<string[]>([]);
  const [groupTimeSlot, setGroupTimeSlot] = useState('08:30 - 10:00');
  const [groupCustomTime, setGroupCustomTime] = useState('');
  const [groupRecurrence, setGroupRecurrence] = useState<'weekly' | 'once'>('weekly');

  // Dynamically compile timing text
  useEffect(() => {
    const finalSlot = groupTimeSlot === 'custom' ? groupCustomTime : groupTimeSlot;
    if (!finalSlot) return;

    const dayLabels = groupSelectedDays.map(d => {
      const found = DAYS_OF_WEEK.find(day => day.value === d);
      return found ? (language === 'fr' ? found.label_fr : found.label_ar) : d;
    });

    let timingText = '';
    if (groupRecurrence === 'once') {
      timingText = language === 'fr'
        ? `Une seule fois le ${groupDate || '...'} à ${finalSlot}`
        : `مرة واحدة بتاريخ ${groupDate || '...'} في ${finalSlot}`;
    } else {
      const daysPart = dayLabels.length > 0 ? dayLabels.join(' + ') : (language === 'fr' ? 'jours non choisis' : 'لم يتم اختيار أيام');
      timingText = language === 'fr'
        ? `Chaque [${daysPart}] à [${finalSlot}]`
        : `كل [${daysPart}] في [${finalSlot}]`;
      if (groupDate) {
        timingText += language === 'fr' ? ` (Dès le ${groupDate})` : ` (بدءاً من ${groupDate})`;
      }
    }
    setGroupTiming(timingText);
  }, [groupSelectedDays, groupTimeSlot, groupCustomTime, groupDate, groupRecurrence, language]);

  // Edit User Profile & Payment/Enrollment States
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserPhone, setEditUserPhone] = useState('');
  const [editUserRole, setEditUserRole] = useState<string>('student');
  const [editUserIsActive, setEditUserIsActive] = useState(true);
  const [editUserEnrollments, setEditUserEnrollments] = useState<any[]>([]);

  // Course Form / Modals State
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);

  // Course Inputs
  const [courseTitleAr, setCourseTitleAr] = useState('');
  const [courseTitleFr, setCourseTitleFr] = useState('');
  const [courseDescAr, setCourseDescAr] = useState('');
  const [courseDescFr, setCourseDescFr] = useState('');
  const [courseSectionType, setCourseSectionType] = useState('soutien_scolaire');
  const [courseSubSection, setCourseSubSection] = useState('');
  const [courseSubject, setCourseSubject] = useState('');
  const [courseThumbnail, setCourseThumbnail] = useState('');
  const [coursePrice, setCoursePrice] = useState(0);
  const [courseDurationWeeks, setCourseDurationWeeks] = useState(4);
  const [courseTeacherId, setCourseTeacherId] = useState('');

  // Manual Payment Form State
  const [manualStudentId, setManualStudentId] = useState('');
  const [manualCourseId, setManualCourseId] = useState('');
  const [manualPaymentDate, setManualPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  // Create Student Form state
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentCourses, setStudentCourses] = useState<string[]>([]);

  // Create Teacher Form state
  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');

  const [loading, setLoading] = useState(true);

  // Fetch all Administrative records
  const fetchAdminData = async () => {
    try {
      const [usersRes, coursesRes, statsRes, requestsRes, sessionsRes, paymentsRes, groupsRes, enrollmentsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/courses'),
        fetch('/api/stats'),
        fetch('/api/course-requests'),
        fetch('/api/sessions'),
        fetch('/api/payments'),
        fetch('/api/groups'),
        fetch('/api/enrollments')
      ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (requestsRes?.ok) setCourseRequests(await requestsRes.json());
      if (sessionsRes?.ok) setSessions(await sessionsRes.json());
      if (paymentsRes?.ok) setPayments(await paymentsRes.json());
      if (groupsRes?.ok) setGroups(await groupsRes.json());
      if (enrollmentsRes?.ok) setEnrollments(await enrollmentsRes.json());
    } catch (err) {
      console.error(err);
      showToast(language === 'fr' ? 'Erreur de récupération des données' : 'خطأ في جلب بيانات الإدارة.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Switch weeks in Calendar
  const handlePrevWeek = () => {
    const prev = new Date(anchorDate);
    prev.setDate(prev.getDate() - 7);
    setAnchorDate(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(anchorDate);
    next.setDate(next.getDate() + 7);
    setAnchorDate(next);
  };

  const getDaysOfWeek = (anchor: Date) => {
    const start = new Date(anchor);
    const day = start.getDay(); // Sunday is 0
    start.setDate(start.getDate() - day); // roll back to Sunday
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const getSessionsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return sessions.filter(s => {
      if (!s.scheduledAt) return false;
      const sessionDateStr = new Date(s.scheduledAt).toISOString().split('T')[0];
      return sessionDateStr === dateStr;
    });
  };

  // Create/Edit/Delete Sessions
  const handleAddSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionCourseId || !sessionTitle || !sessionDate || !sessionTime) {
      showToast(language === 'fr' ? 'Veuillez remplir tous les champs requis' : 'يرجى ملء جميع الحقول المطلوبة.', 'error');
      return;
    }

    try {
      const scheduledAt = new Date(`${sessionDate}T${sessionTime}:00`).toISOString();
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer token-${user.id}`
        },
        body: JSON.stringify({
          courseId: sessionCourseId,
          title: sessionTitle,
          scheduledAt,
          duration: Number(sessionDuration),
          teacherId: sessionTeacherId || undefined,
          groupId: sessionGroupId || undefined
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Séance ajoutée avec succès !' : 'تم إضافة الحصة بنجاح !', 'success');
        setShowAddSessionModal(false);
        setSessionTitle('');
        setSessionCourseId('');
        setSessionDate('');
        setSessionTime('');
        setSessionDuration(60);
        setSessionTeacherId('');
        setSessionGroupId('');
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur lors de la création', 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Error', 'error');
    }
  };

  const handleEditSessionClick = (session: any) => {
    setSelectedSession(session);
    setSessionTitle(session.title);
    setSessionCourseId(session.courseId);
    setSessionDuration(session.duration || 60);
    setSessionTeacherId(session.teacherId || '');
    
    if (session.scheduledAt) {
      const d = new Date(session.scheduledAt);
      // Format as YYYY-MM-DD local
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      setSessionDate(`${year}-${month}-${day}`);
      setSessionTime(d.toTimeString().substring(0, 5));
    }
    setShowEditSessionModal(true);
  };

  const handleEditSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;

    try {
      const scheduledAt = new Date(`${sessionDate}T${sessionTime}:00`).toISOString();
      const res = await fetch(`/api/sessions/${selectedSession.id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer token-${user.id}`
        },
        body: JSON.stringify({
          courseId: sessionCourseId,
          title: sessionTitle,
          scheduledAt,
          duration: Number(sessionDuration)
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Séance modifiée avec succès !' : 'تم تعديل الحصة بنجاح !', 'success');
        setShowEditSessionModal(false);
        setSelectedSession(null);
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur lors de la modification', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    const confirmMsg = language === 'fr' 
      ? 'Êtes-vous sûr de vouloir supprimer cette séance ?' 
      : 'هل أنت متأكد من حذف هذه الحصة؟';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer token-${user.id}` }
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Séance supprimée.' : 'تم حذف الحصة بنجاح.', 'success');
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Course Management Handlers
  const handleAddCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitleAr || !courseTitleFr) {
      showToast(language === 'fr' ? 'Veuillez saisir les titres requis' : 'يرجى إدخال العناوين المطلوبة.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title_ar: courseTitleAr,
          title_fr: courseTitleFr,
          section_type: courseSectionType,
          sub_section: courseSubSection,
          subject: courseSubject,
          description_ar: courseDescAr,
          description_fr: courseDescFr,
          thumbnail: courseThumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
          price: Number(coursePrice),
          duration_weeks: Number(courseDurationWeeks),
          teacherId: courseTeacherId
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Cours créé avec succès !' : 'تم إضافة الكورس بنجاح !', 'success');
        setShowAddCourseModal(false);
        // Clear inputs
        setCourseTitleAr('');
        setCourseTitleFr('');
        setCourseDescAr('');
        setCourseDescFr('');
        setCourseSubSection('');
        setCourseSubject('');
        setCourseThumbnail('');
        setCoursePrice(0);
        setCourseDurationWeeks(4);
        setCourseTeacherId('');
        fetchAdminData();
      } else {
        showToast('Erreur lors de la création du cours.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditCourseClick = (course: any) => {
    setSelectedCourse(course);
    setCourseTitleAr(course.title_ar || course.title || '');
    setCourseTitleFr(course.title_fr || course.title || '');
    setCourseDescAr(course.description_ar || course.description || '');
    setCourseDescFr(course.description_fr || course.description || '');
    setCourseSectionType(course.section_type || 'soutien_scolaire');
    setCourseSubSection(course.sub_section || '');
    setCourseSubject(course.subject || '');
    setCourseThumbnail(course.thumbnail || '');
    setCoursePrice(course.price || 0);
    setCourseDurationWeeks(course.duration_weeks || 4);
    setCourseTeacherId(course.teacherId || '');
    setShowEditCourseModal(true);
  };

  const handleEditCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    try {
      const res = await fetch(`/api/courses/${selectedCourse.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title_ar: courseTitleAr,
          title_fr: courseTitleFr,
          section_type: courseSectionType,
          sub_section: courseSubSection,
          subject: courseSubject,
          description_ar: courseDescAr,
          description_fr: courseDescFr,
          thumbnail: courseThumbnail,
          price: Number(coursePrice),
          duration_weeks: Number(courseDurationWeeks),
          teacherId: courseTeacherId
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Cours modifié avec succès !' : 'تم تعديل الكورس بنجاح !', 'success');
        setShowEditCourseModal(false);
        setSelectedCourse(null);
        fetchAdminData();
      } else {
        showToast('Erreur', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    const confirmMsg = language === 'fr' 
      ? 'Voulez-vous supprimer ce cours ainsi que ses séances associées ?' 
      : 'هل تريد حذف هذا الكورس وجميع الحصص المرتبطة به؟';
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Cours supprimé avec succès !' : 'تم حذف الكورس بنجاح !', 'success');
        fetchAdminData();
      } else {
        showToast('Erreur lors de la suppression.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Payments Handlers
  const handleApprovePayment = async (id: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/approve`, { method: 'PATCH' });
      if (res.ok) {
        showToast(language === 'fr' ? 'Paiement approuvé avec succès !' : 'تم تفعيل وقبول الدفع بنجاح !', 'success');
        fetchAdminData();
      } else {
        showToast('Erreur', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRejectPayment = async (id: string) => {
    try {
      const res = await fetch(`/api/payments/${id}/reject`, { method: 'PATCH' });
      if (res.ok) {
        showToast(language === 'fr' ? 'Paiement rejeté.' : 'تم رفض الإيصال بنجاح.', 'info');
        fetchAdminData();
      } else {
        showToast('Erreur', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateManualPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualStudentId || !manualCourseId) {
      showToast(language === 'fr' ? 'Veuillez sélectionner un étudiant et un cours' : 'يرجى تحديد الطالب والكورس.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/admin/payments/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: manualStudentId,
          courseId: manualCourseId,
          date: manualPaymentDate
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Inscription et paiement enregistrés !' : 'تم تسجيل الدفع اليدوي بنجاح وتفعيل كورس الطالب !', 'success');
        setManualStudentId('');
        setManualCourseId('');
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Existing user creations
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim()) return;

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: studentName,
          email: studentEmail,
          password: studentPassword || 'student123',
          role: 'student',
          assignedCourses: studentCourses
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStudentName('');
        setStudentEmail('');
        setStudentPassword('');
        setStudentCourses([]);
        showToast('Student account created successfully!', 'success');
        fetchAdminData();
      } else {
        showToast(data.error || 'Failed to create student account.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName.trim() || !teacherEmail.trim()) return;

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: teacherName,
          email: teacherEmail,
          password: teacherPassword || 'teacher123',
          role: 'teacher',
          assignedCourses: []
        })
      });

      const data = await res.json();

      if (res.ok) {
        setTeacherName('');
        setTeacherEmail('');
        setTeacherPassword('');
        showToast('Teacher account added successfully!', 'success');
        fetchAdminData();
      } else {
        showToast(data.error || 'Failed to add teacher.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStudentCourseToggle = (courseId: string) => {
    if (studentCourses.includes(courseId)) {
      setStudentCourses(studentCourses.filter(id => id !== courseId));
    } else {
      setStudentCourses([...studentCourses, courseId]);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/users/${userId}/toggle`, { method: 'POST' });
      if (res.ok) {
        const updatedUser = await res.json();
        showToast(`User ${updatedUser.name} has been ${updatedUser.isActive ? 'activated' : 'deactivated'}.`, 'success');
        fetchAdminData();
      } else {
        showToast('Status change failed.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper: Students who have paid (status === 'active') for a specific course
  const getPaidStudentsForCourse = (cId: string) => {
    if (!cId) return [];
    // Filter active enrollments for this course
    const activeCourseEnrollments = enrollments.filter(e => e.courseId === cId && e.status === 'active');
    const studentIds = activeCourseEnrollments.map(e => e.userId);
    // Return users whose role is student and have active enrollment
    return users.filter(u => u.role === 'student' && studentIds.includes(u.id));
  };

  // Click handler to open User Profile and Payment/Enrollment Status Modal
  const handleEditUserClick = (u: any) => {
    setSelectedUser(u);
    setEditUserName(u.name || '');
    setEditUserEmail(u.email || '');
    setEditUserPhone(u.phone || '');
    setEditUserRole(u.role || 'student');
    setEditUserIsActive(u.isActive !== false);

    // Build enrollment registry for all courses
    const userEnrollments = courses.map(c => {
      const existing = enrollments.find(e => e.userId === u.id && e.courseId === c.id);
      return {
        courseId: c.id,
        courseName: c.title_fr || c.title,
        status: existing ? existing.status : 'not_enrolled'
      };
    });

    setEditUserEnrollments(userEnrollments);
    setShowEditUserModal(true);
  };

  // Save User Edit Modal Changes
  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token-${user.id}`
        },
        body: JSON.stringify({
          name: editUserName,
          email: editUserEmail,
          phone: editUserPhone,
          role: editUserRole,
          isActive: editUserIsActive,
          enrollments: editUserEnrollments
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Utilisateur mis à jour avec succès !' : 'تم تحديث حساب الطالب ومعلومات الدفع بنجاح!', 'success');
        setShowEditUserModal(false);
        setSelectedUser(null);
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error', 'error');
    }
  };

  // Click handler for editing Group
  const handleEditGroupClick = (group: any) => {
    setSelectedGroup(group);
    setGroupName(group.name);
    setGroupCourseId(group.courseId);
    setGroupTiming(group.timing || '');
    setGroupStudentIds(group.studentIds || []);
    setGroupSearchStudentQuery('');

    // Parse timing structure
    const parsed = parseTimingString(group.timing || '');
    setGroupSelectedDays(parsed.days);
    setGroupTimeSlot(parsed.slot);
    setGroupCustomTime(parsed.custom);
    setGroupRecurrence(parsed.recurrence);
    setGroupDate(parsed.date);

    setShowEditGroupModal(true);
  };

  // Add Group Submission
  const handleAddGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName || !groupCourseId || !groupTiming) {
      showToast(language === 'fr' ? 'Veuillez remplir tous les champs obligatoires' : 'يرجى ملء كافة الحقول المطلوبة', 'error');
      return;
    }

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token-${user.id}`
        },
        body: JSON.stringify({
          name: groupName,
          courseId: groupCourseId,
          timing: groupTiming,
          studentIds: groupStudentIds
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Groupe créé avec succès !' : 'تم إنشاء المجموعة بنجاح!', 'success');
        setShowAddGroupModal(false);
        setGroupName('');
        setGroupCourseId('');
        setGroupTiming('');
        setGroupStudentIds([]);
        setGroupDate('');
        setGroupSelectedDays([]);
        setGroupTimeSlot('08:30 - 10:00');
        setGroupCustomTime('');
        setGroupRecurrence('weekly');
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error', 'error');
    }
  };

  // Edit Group Submission
  const handleEditGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup) return;

    try {
      const res = await fetch(`/api/groups/${selectedGroup.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer token-${user.id}`
        },
        body: JSON.stringify({
          name: groupName,
          courseId: groupCourseId,
          timing: groupTiming,
          studentIds: groupStudentIds
        })
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Groupe mis à jour avec succès !' : 'تم تحديث المجموعة بنجاح!', 'success');
        setShowEditGroupModal(false);
        setSelectedGroup(null);
        setGroupName('');
        setGroupCourseId('');
        setGroupTiming('');
        setGroupStudentIds([]);
        setGroupDate('');
        setGroupSelectedDays([]);
        setGroupTimeSlot('08:30 - 10:00');
        setGroupCustomTime('');
        setGroupRecurrence('weekly');
        fetchAdminData();
      } else {
        const err = await res.json();
        showToast(err.error || 'Erreur', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error', 'error');
    }
  };

  // Delete Group
  const handleDeleteGroup = async (groupId: string) => {
    if (!window.confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce groupe ?' : 'هل أنت متأكد من حذف هذه المجموعة؟')) return;

    try {
      const res = await fetch(`/api/groups/${groupId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer token-${user.id}`
        }
      });

      if (res.ok) {
        showToast(language === 'fr' ? 'Groupe supprimé !' : 'تم حذف المجموعة!', 'success');
        fetchAdminData();
      } else {
        showToast('Error', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Schedule Session directly for a Group (fills in Course and Group)
  const handleScheduleForGroup = (group: any) => {
    setSessionCourseId(group.courseId);
    setSessionGroupId(group.id);
    setSessionTitle(`${language === 'fr' ? 'Séance' : 'حصة'} - ${group.name}`);
    setShowAddSessionModal(true);
  };

  const handleUpdateRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/course-requests/${requestId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        showToast('تم تحديث حالة طلب الاهتمام بنجاح.', 'success');
        fetchAdminData();
      } else {
        showToast('فشل تحديث حالة الطلب.', 'error');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#24B1B1] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-500 font-sans">Loading System Archives...</p>
        </div>
      </div>
    );
  }

  // Week Calendar Calculations
  const currentWeekDays = getDaysOfWeek(anchorDate);
  const startOfWeekStr = currentWeekDays[0].toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG', { month: 'short', day: 'numeric' });
  const endOfWeekStr = currentWeekDays[6].toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 space-y-6" dir={dir}>
      
      {/* Admin Panel Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck size={24} className="text-[#24B1B1]" />
            <span>{language === 'fr' ? 'Administration du Système' : 'إدارة النظام والأكاديمية'}</span>
          </h2>
          <p className="text-xs text-slate-500 font-bold mt-1">
            {language === 'fr' 
              ? 'Portail d\'administration globale pour la gestion des profils, des cours, des paiements et des séances de formation.' 
              : 'بوابة التحكم العالمية لإدارة الحسابات، الحصص، مراجعة إيصالات دفع الطلاب والمناهج الدراسية.'}
          </p>
        </div>

        {/* Global Stats */}
        <div className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100 shrink-0">
          <div className="text-center px-3 border-r border-slate-200">
            <span className="text-[9px] uppercase font-black text-slate-400 block">{language === 'fr' ? 'Étudiants' : 'الطلاب'}</span>
            <strong className="text-base text-slate-800 font-black">{stats.totalStudents}</strong>
          </div>
          <div className="text-center px-3 border-r border-slate-200">
            <span className="text-[9px] uppercase font-black text-slate-400 block">{language === 'fr' ? 'Cours' : 'المناهج'}</span>
            <strong className="text-base text-slate-800 font-black">{stats.totalCourses}</strong>
          </div>
          <div className="text-center px-3">
            <span className="text-[9px] uppercase font-black text-slate-400 block">{language === 'fr' ? 'Séances' : 'الحصص'}</span>
            <strong className="text-base text-slate-800 font-black">{sessions.length}</strong>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-1" dir={dir}>
        <button
          onClick={() => setCurrentTab('users')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            currentTab === 'users' 
              ? 'border-[#24B1B1] text-[#24B1B1] bg-white shadow-3xs' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Users size={16} />
          <span>{language === 'fr' ? 'Utilisateurs & Demandes' : 'المستخدمين والطلبات'}</span>
        </button>

        <button
          onClick={() => setCurrentTab('sessions')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            currentTab === 'sessions' 
              ? 'border-[#24B1B1] text-[#24B1B1] bg-white shadow-3xs' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Calendar size={16} />
          <span>{language === 'fr' ? 'Calendrier Hebdomadaire' : 'جدول الحصص الأسبوعي'}</span>
        </button>

        <button
          onClick={() => setCurrentTab('payments')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            currentTab === 'payments' 
              ? 'border-[#24B1B1] text-[#24B1B1] bg-white shadow-3xs' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <CreditCard size={16} />
          <span>{language === 'fr' ? 'Gestion des Paiements' : 'إدارة المدفوعات والرسوم'}</span>
        </button>

        <button
          onClick={() => setCurrentTab('courses')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            currentTab === 'courses' 
              ? 'border-[#24B1B1] text-[#24B1B1] bg-white shadow-3xs' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <BookOpen size={16} />
          <span>{language === 'fr' ? 'Gestion des Cours' : 'إدارة المناهج والمساقات'}</span>
        </button>

        <button
          onClick={() => setCurrentTab('groups')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-t-xl transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
            currentTab === 'groups' 
              ? 'border-[#24B1B1] text-[#24B1B1] bg-white shadow-3xs' 
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Users size={16} />
          <span>{language === 'fr' ? 'Groupes d\'étude' : 'المجموعات الدراسية'}</span>
        </button>
      </div>

      {/* TAB CONTENT 1: USERS & REGISTRY */}
      {currentTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Users registries table */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* User Registry Database */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-black text-slate-800 text-xs uppercase tracking-wider">
                  {language === 'fr' ? 'Registre des Comptes' : 'قاعدة بيانات الحسابات'}
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  {users.length} {language === 'fr' ? 'comptes' : 'حساب'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs" dir={dir}>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3 text-right">{language === 'fr' ? 'Nom complet' : 'الاسم الكامل'}</th>
                      <th className="p-3 text-right">{language === 'fr' ? 'Email' : 'البريد الإلكتروني'}</th>
                      <th className="p-3 text-right">{language === 'fr' ? 'Rôle' : 'الدور'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Statut' : 'الحالة'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Action' : 'التحكم'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-bold text-slate-800">{item.name}</td>
                        <td className="p-3 text-slate-500 font-mono">{item.email}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide ${
                            item.role === 'admin' 
                              ? 'bg-red-50 text-red-600' 
                              : item.role === 'teacher' 
                                ? 'bg-indigo-50 text-indigo-600' 
                                : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {item.role}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            {item.isActive ? (language === 'fr' ? 'Actif' : 'نشط') : (language === 'fr' ? 'Inactif' : 'معطل')}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {item.role !== 'admin' ? (
                              <>
                                <button
                                  onClick={() => handleEditUserClick(item)}
                                  className="px-2 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded text-[10px] font-black cursor-pointer transition-all"
                                >
                                  {language === 'fr' ? 'Modifier' : 'تعديل'}
                                </button>
                                <button
                                  onClick={() => handleToggleUserStatus(item.id, item.isActive)}
                                  className={`px-2 py-1 rounded text-[10px] font-black cursor-pointer transition-all ${
                                    item.isActive 
                                      ? 'bg-red-50 hover:bg-red-100 text-red-600' 
                                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {item.isActive ? (language === 'fr' ? 'Désactiver' : 'تعطيل') : (language === 'fr' ? 'Activer' : 'تنشيط')}
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-bold italic">Immutable</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Registration/Interest Requests List */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-black text-slate-800 text-xs uppercase tracking-wider">
                  {language === 'fr' ? 'Demandes d\'Inscription' : 'طلبات تسجيل واهتمام الطلاب بالمناهج'}
                </span>
                <span className="bg-slate-200 text-slate-700 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  {courseRequests.length} {language === 'fr' ? 'demandes' : 'طلب'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs" dir="rtl">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-500 uppercase tracking-wider">
                      <th className="p-3 text-right">اسم الطالب</th>
                      <th className="p-3 text-right">البريد الإلكتروني للولي</th>
                      <th className="p-3 text-right">الكورس المطلق</th>
                      <th className="p-3 text-right">تاريخ الطلب</th>
                      <th className="p-3 text-right">الحالة والتحكم</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courseRequests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 italic font-bold">
                          {language === 'fr' ? 'Aucune demande d\'intérêt enregistrée.' : 'لا توجد طلبات اهتمام مسجلة حالياً.'}
                        </td>
                      </tr>
                    ) : (
                      courseRequests.map((req, idx) => (
                        <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-bold text-slate-800">{req.studentName}</td>
                          <td className="p-3 text-slate-500 font-mono">{req.studentEmail}</td>
                          <td className="p-3 font-bold text-slate-700">{req.courseName}</td>
                          <td className="p-3 text-slate-400 text-[10px]">
                            {new Date(req.createdAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG')}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2 justify-start">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black ${
                                req.status === 'pending' ? 'bg-amber-100 text-amber-700' 
                                : req.status === 'contacted' ? 'bg-[#24B1B1]/10 text-[#24B1B1]'
                                : req.status === 'accepted' ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                              }`}>
                                {req.status === 'pending' && 'قيد الانتظار'}
                                {req.status === 'contacted' && 'تم التواصل'}
                                {req.status === 'accepted' && 'مقبول'}
                                {req.status === 'declined' && 'مرفوض'}
                              </span>
                              <select
                                value={req.status}
                                onChange={(e) => handleUpdateRequestStatus(req.id, e.target.value)}
                                className="text-[10px] bg-slate-50 border border-slate-200 rounded-md p-1 outline-none text-slate-800 cursor-pointer"
                              >
                                <option value="pending">قيد الانتظار</option>
                                <option value="contacted">تم التواصل</option>
                                <option value="accepted">مقبول</option>
                                <option value="declined">مرفوض</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Forms Column */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
              
              {/* Tabs for provisioning */}
              <div className="p-1 bg-slate-50 rounded-xl flex gap-1 border border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveFormTab('student')}
                  className={`flex-1 py-1.5 text-xs font-black rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    activeFormTab === 'student' ? 'bg-[#007979] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <PlusCircle size={12} />
                  <span>{language === 'fr' ? 'Éleve' : 'طالب جديد'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFormTab('teacher')}
                  className={`flex-1 py-1.5 text-xs font-black rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    activeFormTab === 'teacher' ? 'bg-[#007979] text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <PlusCircle size={12} />
                  <span>{language === 'fr' ? 'Prof' : 'أستاذ جديد'}</span>
                </button>
              </div>

              {/* Student form */}
              {activeFormTab === 'student' && (
                <form onSubmit={handleCreateStudent} className="space-y-4">
                  <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                    {language === 'fr' ? 'Créer profil Étudiant' : 'إنشاء حساب طالب جديد'}
                  </h4>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Nom complet (الاسم)</label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Alex Mercer"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Email (البريد الإلكتروني)</label>
                    <input
                      type="email"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="e.g. alex@academy.com"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Mot de passe (كلمة المرور)</label>
                    <input
                      type="password"
                      value={studentPassword}
                      onChange={(e) => setStudentPassword(e.target.value)}
                      placeholder="Default: student123"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Assigner à des cours (تعيين في كورسات)</label>
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto border border-slate-200 rounded-xl p-2.5 bg-slate-50">
                      {courses.map((course) => (
                        <label key={course.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900 font-bold">
                          <input
                            type="checkbox"
                            checked={studentCourses.includes(course.id)}
                            onChange={() => handleStudentCourseToggle(course.id)}
                            className="rounded border-slate-300 text-[#24B1B1] focus:ring-[#20bcf5]"
                          />
                          <span className="truncate">{course.title_fr || course.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#007979] hover:bg-[#007979]/95 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all text-center"
                  >
                    {language === 'fr' ? 'Créer le compte Étudiant' : 'إنشاء حساب الطالب'}
                  </button>
                </form>
              )}

              {/* Teacher form */}
              {activeFormTab === 'teacher' && (
                <form onSubmit={handleCreateTeacher} className="space-y-4">
                  <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                    {language === 'fr' ? 'Créer profil Enseignant' : 'إنشاء حساب معلم جديد'}
                  </h4>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Nom complet (الاسم)</label>
                    <input
                      type="text"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="e.g. Prof. Alan Turing"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Email (البريد الإلكتروني)</label>
                    <input
                      type="email"
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      placeholder="e.g. alan@academy.com"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Mot de passe (كلمة المرور)</label>
                    <input
                      type="password"
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                      placeholder="Default: teacher123"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#007979] hover:bg-[#007979]/95 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all text-center"
                  >
                    {language === 'fr' ? 'Créer le compte Enseignant' : 'إنشاء حساب الأستاذ'}
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT 2: SESSIONS CALENDAR */}
      {currentTab === 'sessions' && (
        <div className="space-y-4">
          
          {/* Calendar Controller & Nav */}
          <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
            
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevWeek}
                className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                title={language === 'fr' ? 'Semaine Précédente' : 'الأسبوع السابق'}
              >
                {dir === 'rtl' ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </button>

              <div className="text-center md:text-left">
                <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">
                  {language === 'fr' ? 'Période Hebdomadaire' : 'نطاق الأسبوع الحالي'}
                </span>
                <strong className="text-sm font-black text-slate-700 font-mono">
                  {startOfWeekStr} - {endOfWeekStr}
                </strong>
              </div>

              <button
                onClick={handleNextWeek}
                className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                title={language === 'fr' ? 'Semaine Suivante' : 'الأسبوع التالي'}
              >
                {dir === 'rtl' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAnchorDate(new Date())}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-xs font-black rounded-xl transition-all cursor-pointer"
              >
                {language === 'fr' ? "Aujourd'hui" : 'اليوم'}
              </button>
              
              <button
                onClick={() => {
                  setSessionTitle('');
                  setSessionCourseId('');
                  setSessionDate(new Date().toISOString().split('T')[0]);
                  setSessionTime('14:00');
                  setSessionDuration(60);
                  setSessionTeacherId('');
                  setShowAddSessionModal(true);
                }}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus size={16} />
                <span>{language === 'fr' ? 'Ajouter une séance' : 'إضافة حصة دراسية'}</span>
              </button>
            </div>

          </div>

          {/* Jira-Style Weekly Grid (7 Days) */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3" dir={dir}>
            {currentWeekDays.map((day, i) => {
              const daySessions = getSessionsForDate(day);
              const isToday = new Date().toDateString() === day.toDateString();
              
              return (
                <div 
                  key={i} 
                  className={`bg-white rounded-2xl border ${
                    isToday ? 'border-[#24B1B1] ring-2 ring-[#20bcf5]/10' : 'border-slate-100'
                  } overflow-hidden flex flex-col min-h-[300px] shadow-2xs`}
                >
                  {/* Day Header */}
                  <div className={`p-3 border-b text-center ${
                    isToday ? 'bg-[#24B1B1]/5 border-[#24B1B1]/20' : 'bg-slate-50/50 border-slate-100'
                  }`}>
                    <span className={`text-[10px] font-black uppercase tracking-wider block ${
                      isToday ? 'text-[#24B1B1]' : 'text-slate-400'
                    }`}>
                      {day.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG', { weekday: 'short' })}
                    </span>
                    <strong className={`text-sm font-black mt-0.5 block ${
                      isToday ? 'text-slate-800' : 'text-slate-700'
                    }`}>
                      {day.getDate()}
                    </strong>
                  </div>

                  {/* Sessions Stack */}
                  <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                    {daySessions.length === 0 ? (
                      <div className="h-full flex items-center justify-center py-8">
                        <span className="text-[10px] text-slate-300 font-bold italic">
                          {language === 'fr' ? 'Vide' : 'لا توجد حصص'}
                        </span>
                      </div>
                    ) : (
                      daySessions.map((s) => {
                        const sessionTimeStr = s.scheduledAt 
                          ? new Date(s.scheduledAt).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'ar-EG', { hour: '2-digit', minute: '2-digit', hour12: false })
                          : '00:00';

                        return (
                          <div 
                            key={s.id} 
                            className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100/75 transition-all group space-y-2 text-right"
                          >
                            <div className="flex justify-between items-start gap-1">
                              <span className="text-[9px] font-black text-[#24B1B1] bg-[#24B1B1]/5 px-1.5 py-0.5 rounded font-mono flex items-center gap-1 shrink-0">
                                <Clock size={8} />
                                <span>{sessionTimeStr}</span>
                              </span>
                              <span className="text-[9px] font-black text-slate-400 truncate text-left w-full">
                                {s.courseTitle}
                              </span>
                            </div>

                            <p className="text-[11px] font-black text-slate-800 line-clamp-2 leading-snug">
                              {s.title}
                            </p>

                            {/* Meeting Join / actions */}
                            <div className="flex items-center justify-between border-t border-slate-200/50 pt-1.5 mt-1.5">
                              {s.meetLink ? (
                                <a
                                  href={s.meetLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[9px] font-black text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded flex items-center gap-0.5"
                                  title={language === 'fr' ? 'Rejoindre Meet' : 'رابط اللقاء'}
                                >
                                  <ExternalLink size={10} />
                                  <span>Meet</span>
                                </a>
                              ) : (
                                <span />
                              )}

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleEditSessionClick(s)}
                                  className="p-1 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded transition-colors cursor-pointer"
                                  title={language === 'fr' ? 'Modifier' : 'تعديل'}
                                >
                                  <Pencil size={11} />
                                </button>
                                <button
                                  onClick={() => handleDeleteSession(s.id)}
                                  className="p-1 hover:bg-rose-50 text-rose-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                                  title={language === 'fr' ? 'Supprimer' : 'حذف'}
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB CONTENT 3: PAYMENTS MANAGEMENT */}
      {currentTab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Verification Tables */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Pending Payments Proof */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
              <div className="p-4 bg-amber-500/5 border-b border-slate-100 flex justify-between items-center">
                <span className="font-black text-amber-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={15} />
                  <span>{language === 'fr' ? 'Preuves en attente d\'approbation' : 'إيصالات قيد المراجعة والموافقة'}</span>
                </span>
                <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  {payments.filter(p => p.status === 'pending').length} {language === 'fr' ? 'en attente' : 'معلق'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs" dir={dir}>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3 text-right">{language === 'fr' ? 'Étudiant' : 'اسم الطالب'}</th>
                      <th className="p-3 text-right">{language === 'fr' ? 'Cours' : 'الكورس'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Date de soumission' : 'تاريخ الإرسال'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Preuve' : 'إيصال الدفع'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Actions' : 'التحكم بالقبول'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.filter(p => p.status === 'pending').length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 italic font-bold">
                          {language === 'fr' ? 'Aucun paiement en attente.' : 'لا توجد إيصالات دفع معلقة حالياً للتحقق.'}
                        </td>
                      </tr>
                    ) : (
                      payments.filter(p => p.status === 'pending').map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-slate-800">{p.studentName}</div>
                            {p.studentPhone && <div className="text-[10px] text-slate-400 font-bold font-mono">{p.studentPhone}</div>}
                          </td>
                          <td className="p-3 font-bold text-slate-700">{p.courseName}</td>
                          <td className="p-3 text-center text-slate-500 font-mono">
                            {new Date(p.submittedAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG')}
                          </td>
                          <td className="p-3 text-center">
                            {p.file ? (
                              <a
                                href={p.file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md font-bold inline-flex items-center gap-1"
                              >
                                <ExternalLink size={11} />
                                <span>{language === 'fr' ? 'Voir' : 'عرض الإيصال'}</span>
                              </a>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-bold italic">Pas de fichier</span>
                            )}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 justify-center">
                              <button
                                onClick={() => handleApprovePayment(p.id)}
                                className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md font-black flex items-center gap-1 cursor-pointer"
                              >
                                <Check size={11} />
                                <span>{language === 'fr' ? 'Approuver' : 'موافق'}</span>
                              </button>
                              <button
                                onClick={() => handleRejectPayment(p.id)}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md font-black flex items-center gap-1 cursor-pointer"
                              >
                                <X size={11} />
                                <span>{language === 'fr' ? 'Rejeter' : 'رفض'}</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Approved Payments Registry */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
              <div className="p-4 bg-emerald-500/5 border-b border-slate-100 flex justify-between items-center">
                <span className="font-black text-emerald-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck size={15} />
                  <span>{language === 'fr' ? 'Registre des Paiements Approuvés' : 'سجل المقبوضات والمدفوعات المعتمدة'}</span>
                </span>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  {payments.filter(p => p.status === 'approved').length} {language === 'fr' ? 'approuvés' : 'مقبول'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs" dir={dir}>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3 text-right">{language === 'fr' ? 'Étudiant' : 'اسم الطالب'}</th>
                      <th className="p-3 text-right">{language === 'fr' ? 'Cours' : 'الكورس'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Méthode' : 'طريقة الدفع'}</th>
                      <th className="p-3 text-center">{language === 'fr' ? 'Date de Validation' : 'تاريخ الموافقة'}</th>
                      <th className="p-3 text-right">{language === 'fr' ? 'Montant' : 'المبلغ'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.filter(p => p.status === 'approved').length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 italic font-bold">
                          {language === 'fr' ? 'Aucun paiement approuvé.' : 'لا توجد مقبوضات مسجلة حالياً.'}
                        </td>
                      </tr>
                    ) : (
                      payments.filter(p => p.status === 'approved').map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-bold text-slate-800">{p.studentName}</td>
                          <td className="p-3 font-bold text-slate-700">{p.courseName}</td>
                          <td className="p-3 text-center">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[9px] font-black">
                              {p.method || (language === 'fr' ? 'En ligne' : 'إلكتروني')}
                            </span>
                          </td>
                          <td className="p-3 text-center text-slate-400 font-mono">
                            {new Date(p.submittedAt || p.createdAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-EG')}
                          </td>
                          <td className="p-3 text-right font-black text-slate-800 font-mono">
                            {p.amount || 0} DZD
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* Right Column - Manual Payment Addition */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Coins size={15} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Saisie de Paiement Manuel' : 'تسجيل دفع يدوي / كاش'}</span>
              </h4>

              <form onSubmit={handleCreateManualPayment} className="space-y-4">
                
                {/* Select Student */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    {language === 'fr' ? 'Choisir l\'Étudiant' : 'اختر الطالب'}
                  </label>
                  <select
                    value={manualStudentId}
                    onChange={(e) => setManualStudentId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  >
                    <option value="">{language === 'fr' ? '-- Sélectionner Étudiant --' : '-- اختر طالب --'}</option>
                    {users.filter(u => u.role === 'student').map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                  </select>
                </div>

                {/* Select Course */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    {language === 'fr' ? 'Choisir le Cours' : 'اختر المنهج / الكورس'}
                  </label>
                  <select
                    value={manualCourseId}
                    onChange={(e) => setManualCourseId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  >
                    <option value="">{language === 'fr' ? '-- Sélectionner Cours --' : '-- اختر كورس --'}</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.title_fr || c.title}</option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    {language === 'fr' ? 'Date de Paiement' : 'تاريخ الدفع والقبول'}
                  </label>
                  <input
                    type="date"
                    value={manualPaymentDate}
                    onChange={(e) => setManualPaymentDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <CheckCircle size={14} />
                  <span>{language === 'fr' ? 'Enregistrer le Paiement' : 'تسجيل وتفعيل اشتراك الطالب'}</span>
                </button>
              </form>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT 4: COURSES MANAGEMENT */}
      {currentTab === 'courses' && (
        <div className="space-y-6">
          
          {/* Header Controls */}
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              {language === 'fr' ? 'Tous les Ménéges Actifs' : 'مناهج الأكاديمية والمواد الفعالة'}
            </span>
            <button
              onClick={() => {
                setCourseTitleAr('');
                setCourseTitleFr('');
                setCourseDescAr('');
                setCourseDescFr('');
                setCourseSubSection('');
                setCourseSubject('');
                setCourseThumbnail('');
                setCoursePrice(5000);
                setCourseDurationWeeks(4);
                setCourseTeacherId('');
                setShowAddCourseModal(true);
              }}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={16} />
              <span>{language === 'fr' ? 'Ajouter un cours' : 'إضافة مساق دراسي جديد'}</span>
            </button>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course: any) => (
              <div key={course.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-2xs flex flex-col justify-between">
                <div>
                  {/* Thumbnail */}
                  <img
                    src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'}
                    alt={course.title_fr}
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover"
                  />
                  
                  {/* Info */}
                  <div className="p-4 space-y-2 text-right">
                    <span className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {course.section_type === 'soutien_scolaire' ? 'Soutien Scolaire' : course.section_type === 'langues' ? 'Langues' : 'Professionnelle'}
                    </span>

                    <h4 className="text-sm font-black text-slate-800 leading-snug">
                      {language === 'fr' ? (course.title_fr || course.title) : (course.title_ar || course.title)}
                    </h4>

                    <p className="text-[11px] text-slate-500 font-bold line-clamp-2">
                      {language === 'fr' ? (course.description_fr || course.description) : (course.description_ar || course.description)}
                    </p>

                    <div className="flex justify-between items-center border-t border-slate-100 pt-2.5 mt-2.5">
                      <span className="text-[11px] font-black text-emerald-600 font-mono">
                        {course.price || 0} DZD
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {course.teacherName || 'À attribuer'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Edit Controls */}
                <div className="bg-slate-50/75 p-3 border-t border-slate-100 flex justify-between gap-2">
                  <button
                    onClick={() => handleEditCourseClick(course)}
                    className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Pencil size={12} />
                    <span>{language === 'fr' ? 'Modifier' : 'تعديل المساق'}</span>
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(course.id)}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center"
                    title={language === 'fr' ? 'Supprimer' : 'حذف'}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB CONTENT 5: GROUPS MANAGEMENT */}
      {currentTab === 'groups' && (
        <div className="space-y-6">
          {/* Header Controls */}
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-xs" dir={dir}>
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              {language === 'fr' ? 'Groupes d\'étude actifs' : 'المجموعات الدراسية النشطة'}
            </span>
            <button
              onClick={() => {
                setGroupName('');
                setGroupCourseId('');
                setGroupTiming('');
                setGroupStudentIds([]);
                setGroupSearchStudentQuery('');
                setGroupDate('');
                setGroupSelectedDays([]);
                setGroupTimeSlot('08:30 - 10:00');
                setGroupCustomTime('');
                setGroupRecurrence('weekly');
                setShowAddGroupModal(true);
              }}
              className="px-5 py-2 bg-[#24B1B1] hover:bg-[#1E9E9E] text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={16} />
              <span>{language === 'fr' ? 'Nouveau groupe d\'étude' : 'إنشاء مجموعة جديدة'}</span>
            </button>
          </div>

          {/* Groups Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" dir={dir}>
            {groups.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-white p-12 text-center border border-slate-100 rounded-3xl text-slate-400 font-bold italic">
                {language === 'fr' ? 'Aucun groupe créé pour le moment.' : 'لا توجد مجموعات دراسية منشأة حالياً.'}
              </div>
            ) : (
              groups.map((group: any) => (
                <div key={group.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-2xs flex flex-col justify-between">
                  <div className="p-4 space-y-3 text-right">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[9px] font-black bg-[#24B1B1]/10 text-[#24B1B1] px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {group.course ? (group.course.title_fr || group.course.title) : (language === 'fr' ? 'Cours Supprimé' : 'كورس محذوف')}
                      </span>
                      <h4 className="text-sm font-black text-slate-800 leading-none">
                        {group.name}
                      </h4>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-slate-600 bg-slate-50/70 p-2 rounded-xl border border-slate-100">
                      <Clock size={13} className="text-slate-400" />
                      <span className="font-mono text-[11px]">{group.timing}</span>
                    </div>

                    <div className="space-y-1.5 pt-1.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                        {language === 'fr' ? `Étudiants inscrits (${group.studentIds?.length || 0})` : `الطلاب المقيدون بالمجموعة (${group.studentIds?.length || 0})`}
                      </span>
                      <div className="flex flex-wrap justify-end gap-1 max-h-24 overflow-y-auto p-1 bg-slate-50/40 rounded-xl">
                        {(group.students || []).length === 0 ? (
                          <span className="text-[10px] text-slate-400 font-bold italic">{language === 'fr' ? 'Aucun membre' : 'لا يوجد أعضاء'}</span>
                        ) : (
                          (group.students || []).map((s: any) => (
                            <span key={s.id} className="text-[9px] font-bold bg-white border border-slate-100 text-slate-700 px-2 py-0.5 rounded-full shadow-4xs">
                              {s.name}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Group Action Controls */}
                  <div className="bg-slate-50 p-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                    <button
                      onClick={() => handleScheduleForGroup(group)}
                      className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-[10px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Calendar size={12} />
                      <span>{language === 'fr' ? 'Planifier' : 'جدولة حصة'}</span>
                    </button>
                    <button
                      onClick={() => handleEditGroupClick(group)}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-black text-[10px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Pencil size={12} />
                      <span>{language === 'fr' ? 'Gérer' : 'تعديل'}</span>
                    </button>
                    <button
                      onClick={() => handleDeleteGroup(group.id)}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center"
                      title={language === 'fr' ? 'Supprimer' : 'حذف'}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL 1: ADD SESSION */}
      {showAddSessionModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Calendar size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Nouvelle Séance' : 'إضافة حصة جديدة'}</span>
              </h4>
              <button 
                onClick={() => setShowAddSessionModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSessionSubmit} className="space-y-4">
              
              {/* Choose Course */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Sélectionner le Cours' : 'اختر الكورس / المادة'}</label>
                <select
                  value={sessionCourseId}
                  onChange={(e) => setSessionCourseId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                >
                  <option value="">{language === 'fr' ? '-- Sélectionner --' : '-- اختر كورس --'}</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title_fr || c.title}</option>
                  ))}
                </select>
              </div>

              {/* Choose Group (Optional) */}
              {sessionCourseId && (
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                    {language === 'fr' ? 'Groupe d\'étude (Optionnel)' : 'المجموعة الدراسية (اختياري)'}
                  </label>
                  <select
                    value={sessionGroupId}
                    onChange={(e) => setSessionGroupId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  >
                    <option value="">{language === 'fr' ? '-- Tous les étudiants du cours --' : '-- جميع طلاب الكورس --'}</option>
                    {groups.filter(g => g.courseId === sessionCourseId).map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Titre de la Séance' : 'عنوان الحصة'}</label>
                <input
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g. Session 1: Algèbre ou Révision générale"
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Date' : 'التاريخ'}</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Heure' : 'التوقيت'}</label>
                  <input
                    type="time"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Durée (Minutes)' : 'مدة الحصة (بالدقائق)'}</label>
                <input
                  type="number"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSessionModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Ajouter' : 'إضافة الحصة'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT SESSION */}
      {showEditSessionModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Pencil size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Modifier la Séance' : 'تعديل الحصة الدراسية'}</span>
              </h4>
              <button 
                onClick={() => setShowEditSessionModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSessionSubmit} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Titre' : 'العنوان'}</label>
                <input
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Date' : 'التاريخ'}</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Heure' : 'التوقيت'}</label>
                  <input
                    type="time"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Durée (Minutes)' : 'المدة (بالدقائق)'}</label>
                <input
                  type="number"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditSessionModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#007979] hover:bg-[#007979]/95 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Enregistrer' : 'تعديل وحفظ'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD COURSE */}
      {showAddCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <BookOpen size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Nouveau Cours' : 'إضافة منهج دراسي جديد'}</span>
              </h4>
              <button 
                onClick={() => setShowAddCourseModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddCourseSubmit} className="space-y-4 text-right">
              
              {/* Title Bilingual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">اسم المنهج (بالعربية)</label>
                  <input
                    type="text"
                    value={courseTitleAr}
                    onChange={(e) => setCourseTitleAr(e.target.value)}
                    placeholder="مثال: الرياضيات المتقدمة"
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Titre du cours (Français)</label>
                  <input
                    type="text"
                    value={courseTitleFr}
                    onChange={(e) => setCourseTitleFr(e.target.value)}
                    placeholder="e.g. Mathématiques Avancées"
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left"
                    required
                  />
                </div>
              </div>

              {/* Desc Bilingual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الوصف (بالعربية)</label>
                  <textarea
                    value={courseDescAr}
                    onChange={(e) => setCourseDescAr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right h-20 resize-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Description (Français)</label>
                  <textarea
                    value={courseDescFr}
                    onChange={(e) => setCourseDescFr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left h-20 resize-none"
                    required
                  />
                </div>
              </div>

              {/* Extra Meta Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">نوع المنهج (Secteur)</label>
                  <select
                    value={courseSectionType}
                    onChange={(e) => setCourseSectionType(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  >
                    <option value="soutien_scolaire">Soutien Scolaire (دعم مدرسي)</option>
                    <option value="langues">Langues (لغات)</option>
                    <option value="professionnelle">Professionnelle (تكوين مهني)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الفرع (Filière/Section)</label>
                  <input
                    type="text"
                    value={courseSubSection}
                    onChange={(e) => setCourseSubSection(e.target.value)}
                    placeholder="e.g. 3ème Année Lycée"
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">المادة (Matière)</label>
                  <input
                    type="text"
                    value={courseSubject}
                    onChange={(e) => setCourseSubject(e.target.value)}
                    placeholder="e.g. Physique"
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  />
                </div>
              </div>

              {/* Price, Weeks & Teacher */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">السعر (DZD)</label>
                  <input
                    type="number"
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">المدة بالأسابيع</label>
                  <input
                    type="number"
                    value={courseDurationWeeks}
                    onChange={(e) => setCourseDurationWeeks(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الأستاذ المنسق</label>
                  <select
                    value={courseTeacherId}
                    onChange={(e) => setCourseTeacherId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  >
                    <option value="">{language === 'fr' ? '-- Choisir prof --' : '-- اختر أستاذ --'}</option>
                    {users.filter(u => u.role === 'teacher').map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Thumbnail URL */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">رابط غلاف المنهج (Image URL)</label>
                <input
                  type="text"
                  value={courseThumbnail}
                  onChange={(e) => setCourseThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2" dir={dir}>
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Créer le cours' : 'إضافة المساق'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: EDIT COURSE */}
      {showEditCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Pencil size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Modifier le Cours' : 'تعديل المساق الدراسي'}</span>
              </h4>
              <button 
                onClick={() => setShowEditCourseModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditCourseSubmit} className="space-y-4 text-right">
              
              {/* Title Bilingual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">اسم المنهج (بالعربية)</label>
                  <input
                    type="text"
                    value={courseTitleAr}
                    onChange={(e) => setCourseTitleAr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Titre du cours (Français)</label>
                  <input
                    type="text"
                    value={courseTitleFr}
                    onChange={(e) => setCourseTitleFr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left"
                    required
                  />
                </div>
              </div>

              {/* Desc Bilingual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الوصف (بالعربية)</label>
                  <textarea
                    value={courseDescAr}
                    onChange={(e) => setCourseDescAr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right h-20 resize-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Description (Français)</label>
                  <textarea
                    value={courseDescFr}
                    onChange={(e) => setCourseDescFr(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left h-20 resize-none"
                    required
                  />
                </div>
              </div>

              {/* Extra Meta Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">نوع المنهج (Secteur)</label>
                  <select
                    value={courseSectionType}
                    onChange={(e) => setCourseSectionType(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  >
                    <option value="soutien_scolaire">Soutien Scolaire (دعم مدرسي)</option>
                    <option value="langues">Langues (لغات)</option>
                    <option value="professionnelle">Professionnelle (تكوين مهني)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الفرع (Filière/Section)</label>
                  <input
                    type="text"
                    value={courseSubSection}
                    onChange={(e) => setCourseSubSection(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">المادة (Matière)</label>
                  <input
                    type="text"
                    value={courseSubject}
                    onChange={(e) => setCourseSubject(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  />
                </div>
              </div>

              {/* Price, Weeks & Teacher */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">السعر (DZD)</label>
                  <input
                    type="number"
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">المدة بالأسابيع</label>
                  <input
                    type="number"
                    value={courseDurationWeeks}
                    onChange={(e) => setCourseDurationWeeks(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">الأستاذ المنسق</label>
                  <select
                    value={courseTeacherId}
                    onChange={(e) => setCourseTeacherId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  >
                    <option value="">{language === 'fr' ? '-- Choisir prof --' : '-- اختر أستاذ --'}</option>
                    {users.filter(u => u.role === 'teacher').map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Thumbnail URL */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">رابط غلاف المنهج (Image URL)</label>
                <input
                  type="text"
                  value={courseThumbnail}
                  onChange={(e) => setCourseThumbnail(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-left font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2" dir={dir}>
                <button
                  type="button"
                  onClick={() => setShowEditCourseModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Enregistrer' : 'حفظ التغييرات'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: ADD GROUP */}
      {showAddGroupModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Users size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Nouveau Groupe de Cours' : 'إنشاء مجموعة مساق جديدة'}</span>
              </h4>
              <button 
                onClick={() => setShowAddGroupModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddGroupSubmit} className="space-y-4">
              {/* Group Name */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Nom du groupe' : 'اسم المجموعة (مثال: فوج أ)'}</label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Groupe Alpha / فوج الرياضيات 1"
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              {/* Course Selection (First step) */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Sélectionner le Cours' : 'اختر كورس هذه المجموعة أولاً'}</label>
                <select
                  value={groupCourseId}
                  onChange={(e) => {
                    setGroupCourseId(e.target.value);
                    setGroupStudentIds([]); // reset selected students on course change
                  }}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                >
                  <option value="">{language === 'fr' ? '-- Sélectionner le cours --' : '-- اختر كورس المجموعة --'}</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title_fr || c.title}</option>
                  ))}
                </select>
              </div>

              {/* Group Timing Selector */}
              <div className="bg-slate-50/80 p-4.5 rounded-2xl border border-slate-100 space-y-3.5">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    {language === 'fr' ? 'Planification & Calendrier' : 'الجدولة والتوقيت'}
                  </label>
                  
                  {/* Recurrence Toggle buttons */}
                  <div className="flex border border-slate-200 rounded-lg p-0.5 bg-white shadow-3xs">
                    <button
                      type="button"
                      onClick={() => setGroupRecurrence('weekly')}
                      className={`px-2.5 py-1 text-[10px] font-black rounded-md transition-all cursor-pointer ${
                        groupRecurrence === 'weekly' 
                          ? 'bg-[#24B1B1] text-white shadow-4xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {language === 'fr' ? 'Hebdomadaire' : 'أسبوعي'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGroupRecurrence('once')}
                      className={`px-2.5 py-1 text-[10px] font-black rounded-md transition-all cursor-pointer ${
                        groupRecurrence === 'once' 
                          ? 'bg-[#24B1B1] text-white shadow-4xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {language === 'fr' ? 'Une fois' : 'مرة واحدة'}
                    </button>
                  </div>
                </div>

                {/* Choose Days by checkbox/badges */}
                {groupRecurrence === 'weekly' && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                      {language === 'fr' ? 'Choisir les jours (cocher)' : 'اختر أيام الدراسة (تحديد)'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {DAYS_OF_WEEK.map(day => {
                        const isSelected = groupSelectedDays.includes(day.value);
                        return (
                          <button
                            key={day.value}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setGroupSelectedDays(groupSelectedDays.filter(d => d !== day.value));
                              } else {
                                setGroupSelectedDays([...groupSelectedDays, day.value]);
                              }
                            }}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-[#24B1B1]/15 border-[#24B1B1] text-[#24B1B1] font-extrabold shadow-4xs' 
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {language === 'fr' ? day.label_fr : day.label_ar}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Date Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {groupRecurrence === 'once' 
                        ? (language === 'fr' ? 'Date de la séance' : 'تاريخ الحصة') 
                        : (language === 'fr' ? 'Date de début' : 'تاريخ البدء')}
                    </label>
                    <input
                      type="date"
                      value={groupDate}
                      id="add-group-date-picker"
                      onChange={(e) => setGroupDate(e.target.value)}
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required={groupRecurrence === 'once'}
                    />
                  </div>

                  {/* Select Timing from choices */}
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {language === 'fr' ? 'Timing de la session' : 'توقيت الحصص'}
                    </label>
                    <select
                      value={groupTimeSlot}
                      onChange={(e) => setGroupTimeSlot(e.target.value)}
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required
                    >
                      {TIME_SLOTS.map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {language === 'fr' ? (slot.label_fr || slot.label) : (slot.label_ar || slot.label)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom Timing text input if 'custom' is chosen */}
                {groupTimeSlot === 'custom' && (
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {language === 'fr' ? 'Saisir horaire personnalisé' : 'أدخل توقيت مخصص'}
                    </label>
                    <input
                      type="text"
                      value={groupCustomTime}
                      onChange={(e) => setGroupCustomTime(e.target.value)}
                      placeholder="e.g. 11:15 - 12:45"
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required={groupTimeSlot === 'custom'}
                    />
                  </div>
                )}

                {/* Live Compiled timing preview */}
                <div className="bg-[#24B1B1]/5 border border-[#24B1B1]/10 p-2.5 rounded-xl flex items-center gap-2">
                  <Clock size={14} className="text-[#24B1B1] shrink-0" />
                  <div className="text-[10px] font-black text-[#24B1B1] font-mono leading-tight">
                    <span className="opacity-70 uppercase tracking-wider block text-[8px] mb-0.5">{language === 'fr' ? 'Résultat compilé :' : 'التوقيت الفعلي الناتج :'}</span>
                    <span>{groupTiming || (language === 'fr' ? "Choisissez l'heure et les jours" : 'الرجاء اختيار التوقيت والأيام')}</span>
                  </div>
                </div>
              </div>

              {/* Selection of Student Members who Paid */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                  {language === 'fr' ? 'Étudiants (Uniquement ayant PAYÉ le cours)' : 'أعضاء المجموعة (الطلاب الذين سددوا الرسوم فقط)'}
                </label>
                {!groupCourseId ? (
                  <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 font-bold">
                    {language === 'fr' ? 'Sélectionnez un cours ci-dessus pour charger la liste.' : 'اختر الكورس أولاً لرؤية الطلاب الذين قاموا بالتسديد.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={language === 'fr' ? 'Saisir le nom de l\'élève pour voir les suggestions...' : 'اكتب اسم الطالب لرؤية الاقتراحات...'}
                        value={groupSearchStudentQuery}
                        onChange={(e) => setGroupSearchStudentQuery(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      />
                      {/* Suggestions list dropdown */}
                      {groupSearchStudentQuery.trim() && (
                        <div className="absolute left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100">
                          {(() => {
                            const query = groupSearchStudentQuery.toLowerCase();
                            const matches = getPaidStudentsForCourse(groupCourseId).filter(student =>
                              student.name.toLowerCase().includes(query) ||
                              student.email.toLowerCase().includes(query)
                            );
                            
                            if (matches.length === 0) {
                              return (
                                <div className="p-3 text-center text-xs text-slate-400 italic font-bold">
                                  {language === 'fr' ? 'Aucun résultat trouvé' : 'لم يتم العثور على نتائج'}
                                </div>
                              );
                            }

                            return matches.map(student => {
                              const alreadyAdded = groupStudentIds.includes(student.id);
                              return (
                                <button
                                  type="button"
                                  key={student.id}
                                  disabled={alreadyAdded}
                                  onClick={() => {
                                    setGroupStudentIds([...groupStudentIds, student.id]);
                                    setGroupSearchStudentQuery(''); // Clear search on select!
                                  }}
                                  className={`w-full text-right px-4 py-2 text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                                    alreadyAdded 
                                      ? 'bg-slate-50 text-slate-400 cursor-not-allowed' 
                                      : 'hover:bg-slate-50 text-slate-700'
                                  }`}
                                >
                                  <span className="truncate">{student.name} ({student.email})</span>
                                  {alreadyAdded ? (
                                    <span className="text-[10px] text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-md font-black">
                                      {language === 'fr' ? 'Déjà ajouté' : 'مضاف مسبقاً'}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-[#24B1B1] bg-[#24B1B1]/5 px-1.5 py-0.5 rounded-md font-black">
                                      {language === 'fr' ? 'Sélectionner' : 'اختر للإضافة'}
                                    </span>
                                  )}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>

                    {/* Display of currently enrolled students in the group */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                        {language === 'fr' ? 'Membres sélectionnés' : 'الأعضاء المضافون حالياً في المجموعة'} ({groupStudentIds.length})
                      </span>
                      {groupStudentIds.length === 0 ? (
                        <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-[10px] text-slate-400 font-bold italic">
                          {language === 'fr' ? 'Aucun étudiant sélectionné pour ce groupe.' : 'لم يتم إضافة أي طالب لهذه المجموعة بعد.'}
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-100">
                          {groupStudentIds.map(sId => {
                            const student = users.find(u => u.id === sId);
                            if (!student) return null;
                            return (
                              <div key={sId} className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 shadow-3xs">
                                <span className="truncate max-w-[120px]">{student.name}</span>
                                <button
                                  type="button"
                                  onClick={() => setGroupStudentIds(groupStudentIds.filter(id => id !== sId))}
                                  className="p-0.5 hover:bg-slate-100 hover:text-rose-500 rounded text-slate-400 transition-colors cursor-pointer flex items-center justify-center"
                                  title={language === 'fr' ? 'Retirer' : 'إزالة'}
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2" dir={dir}>
                <button
                  type="button"
                  onClick={() => setShowAddGroupModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#24B1B1] hover:bg-[#1E9E9E] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Créer le Groupe' : 'إنشاء المجموعة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: EDIT GROUP */}
      {showEditGroupModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Users size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Modifier le Groupe' : 'تعديل المجموعة وإضافة أعضاء'}</span>
              </h4>
              <button 
                onClick={() => setShowEditGroupModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditGroupSubmit} className="space-y-4">
              {/* Group Name */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Nom du groupe' : 'اسم المجموعة'}</label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                />
              </div>

              {/* Course Selection */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Sélectionner le Cours' : 'مساق المجموعة الدراسية'}</label>
                <select
                  value={groupCourseId}
                  onChange={(e) => {
                    setGroupCourseId(e.target.value);
                    setGroupStudentIds([]);
                  }}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                  required
                >
                  <option value="">{language === 'fr' ? '-- Sélectionner le cours --' : '-- اختر كورس المجموعة --'}</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title_fr || c.title}</option>
                  ))}
                </select>
              </div>

              {/* Group Timing Selector */}
              <div className="bg-slate-50/80 p-4.5 rounded-2xl border border-slate-100 space-y-3.5">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    {language === 'fr' ? 'Planification & Calendrier' : 'الجدولة والتوقيت'}
                  </label>
                  
                  {/* Recurrence Toggle buttons */}
                  <div className="flex border border-slate-200 rounded-lg p-0.5 bg-white shadow-3xs">
                    <button
                      type="button"
                      onClick={() => setGroupRecurrence('weekly')}
                      className={`px-2.5 py-1 text-[10px] font-black rounded-md transition-all cursor-pointer ${
                        groupRecurrence === 'weekly' 
                          ? 'bg-[#24B1B1] text-white shadow-4xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {language === 'fr' ? 'Hebdomadaire' : 'أسبوعي'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGroupRecurrence('once')}
                      className={`px-2.5 py-1 text-[10px] font-black rounded-md transition-all cursor-pointer ${
                        groupRecurrence === 'once' 
                          ? 'bg-[#24B1B1] text-white shadow-4xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {language === 'fr' ? 'Une fois' : 'مرة واحدة'}
                    </button>
                  </div>
                </div>

                {/* Choose Days by checkbox/badges */}
                {groupRecurrence === 'weekly' && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                      {language === 'fr' ? 'Choisir les jours (cocher)' : 'اختر أيام الدراسة (تحديد)'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {DAYS_OF_WEEK.map(day => {
                        const isSelected = groupSelectedDays.includes(day.value);
                        return (
                          <button
                            key={day.value}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setGroupSelectedDays(groupSelectedDays.filter(d => d !== day.value));
                              } else {
                                setGroupSelectedDays([...groupSelectedDays, day.value]);
                              }
                            }}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-[#24B1B1]/15 border-[#24B1B1] text-[#24B1B1] font-extrabold shadow-4xs' 
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {language === 'fr' ? day.label_fr : day.label_ar}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Date Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {groupRecurrence === 'once' 
                        ? (language === 'fr' ? 'Date de la séance' : 'تاريخ الحصة') 
                        : (language === 'fr' ? 'Date de début' : 'تاريخ البدء')}
                    </label>
                    <input
                      type="date"
                      value={groupDate}
                      id="edit-group-date-picker"
                      onChange={(e) => setGroupDate(e.target.value)}
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required={groupRecurrence === 'once'}
                    />
                  </div>

                  {/* Select Timing from choices */}
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {language === 'fr' ? 'Timing de la session' : 'توقيت الحصص'}
                    </label>
                    <select
                      value={groupTimeSlot}
                      onChange={(e) => setGroupTimeSlot(e.target.value)}
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required
                    >
                      {TIME_SLOTS.map(slot => (
                        <option key={slot.value} value={slot.value}>
                          {language === 'fr' ? (slot.label_fr || slot.label) : (slot.label_ar || slot.label)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom Timing text input if 'custom' is chosen */}
                {groupTimeSlot === 'custom' && (
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      {language === 'fr' ? 'Saisir horaire personnalisé' : 'أدخل توقيت مخصص'}
                    </label>
                    <input
                      type="text"
                      value={groupCustomTime}
                      onChange={(e) => setGroupCustomTime(e.target.value)}
                      placeholder="e.g. 11:15 - 12:45"
                      className="w-full p-2 border border-slate-200 bg-white focus:border-[#24B1B1] text-xs font-bold rounded-xl outline-none text-slate-800"
                      required={groupTimeSlot === 'custom'}
                    />
                  </div>
                )}

                {/* Live Compiled timing preview */}
                <div className="bg-[#24B1B1]/5 border border-[#24B1B1]/10 p-2.5 rounded-xl flex items-center gap-2">
                  <Clock size={14} className="text-[#24B1B1] shrink-0" />
                  <div className="text-[10px] font-black text-[#24B1B1] font-mono leading-tight">
                    <span className="opacity-70 uppercase tracking-wider block text-[8px] mb-0.5">{language === 'fr' ? 'Résultat compilé :' : 'التوقيت الفعلي الناتج :'}</span>
                    <span>{groupTiming || (language === 'fr' ? "Choisissez l'heure et les jours" : 'الرجاء اختيار التوقيت والأيام')}</span>
                  </div>
                </div>
              </div>

              {/* Selection & Search of Student Members who Paid */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                  {language === 'fr' ? 'Ajouter des étudiants payés au groupe' : 'إضافة طلاب مسددين للمجموعة'}
                </label>
                {!groupCourseId ? (
                  <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400 font-bold">
                    {language === 'fr' ? 'Sélectionnez un cours ci-dessus pour charger la liste.' : 'اختر الكورس أولاً لرؤية قائمة الطلاب المشتركين.'}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={language === 'fr' ? 'Saisir le nom de l\'élève pour voir les suggestions...' : 'اكتب اسم الطالب لرؤية الاقتراحات...'}
                        value={groupSearchStudentQuery}
                        onChange={(e) => setGroupSearchStudentQuery(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800"
                      />
                      {/* Suggestions list dropdown */}
                      {groupSearchStudentQuery.trim() && (
                        <div className="absolute left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100">
                          {(() => {
                            const query = groupSearchStudentQuery.toLowerCase();
                            const matches = getPaidStudentsForCourse(groupCourseId).filter(student =>
                              student.name.toLowerCase().includes(query) ||
                              student.email.toLowerCase().includes(query)
                            );
                            
                            if (matches.length === 0) {
                              return (
                                <div className="p-3 text-center text-xs text-slate-400 italic font-bold">
                                  {language === 'fr' ? 'Aucun résultat trouvé' : 'لم يتم العثور على نتائج'}
                                </div>
                              );
                            }

                            return matches.map(student => {
                              const alreadyAdded = groupStudentIds.includes(student.id);
                              return (
                                <button
                                  type="button"
                                  key={student.id}
                                  disabled={alreadyAdded}
                                  onClick={() => {
                                    setGroupStudentIds([...groupStudentIds, student.id]);
                                    setGroupSearchStudentQuery(''); // Clear search on select!
                                  }}
                                  className={`w-full text-right px-4 py-2 text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                                    alreadyAdded 
                                      ? 'bg-slate-50 text-slate-400 cursor-not-allowed' 
                                      : 'hover:bg-slate-50 text-slate-700'
                                  }`}
                                >
                                  <span className="truncate">{student.name} ({student.email})</span>
                                  {alreadyAdded ? (
                                    <span className="text-[10px] text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-md font-black">
                                      {language === 'fr' ? 'Déjà ajouté' : 'مضاف مسبقاً'}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-[#24B1B1] bg-[#24B1B1]/5 px-1.5 py-0.5 rounded-md font-black">
                                      {language === 'fr' ? 'Sélectionner' : 'اختر للإضافة'}
                                    </span>
                                  )}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>

                    {/* Teacher & Students Section (Teacher on TOP) */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                        {language === 'fr' ? 'Membres & Encadrement' : 'الأعضاء والمشرفون'}
                      </span>
                      
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-3 max-h-[350px] overflow-y-auto">
                        {/* 1. TEACHER (At the head of list) */}
                        {(() => {
                          const grpCourse = courses.find(c => c.id === groupCourseId);
                          const grpTeacher = grpCourse ? users.find(u => u.id === grpCourse.teacherId) : null;
                          if (!grpTeacher) {
                            return (
                              <div className="bg-amber-50 border border-dashed border-amber-200 rounded-xl p-2.5 text-center text-[10px] text-amber-700 font-bold">
                                {language === 'fr' ? 'Aucun enseignant assigné à ce cours' : 'لا يوجد أستاذ معين لهذا المساق بعد'}
                              </div>
                            );
                          }
                          return (
                            <div className="bg-white border border-slate-200/60 rounded-xl p-2.5 flex items-center justify-between shadow-4xs">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xs border border-indigo-100 uppercase">
                                  {grpTeacher.name ? grpTeacher.name.substring(0, 2) : 'PR'}
                                </div>
                                <div className="text-right">
                                  <h5 className="text-xs font-black text-slate-800 leading-tight">{grpTeacher.name}</h5>
                                  <p className="text-[10px] text-slate-400 font-medium font-mono">{grpTeacher.email}</p>
                                </div>
                              </div>
                              <span className="text-[9px] font-black bg-indigo-600 text-white px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                {language === 'fr' ? 'Enseignant' : 'الأستاذ المنسق'}
                              </span>
                            </div>
                          );
                        })()}

                        {/* Divider */}
                        <div className="border-t border-slate-200/60 my-2"></div>

                        {/* 2. ENROLLED STUDENTS LIST */}
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                          {language === 'fr' ? `Élèves inscrits (${groupStudentIds.length})` : `الطلاب المقيدون (${groupStudentIds.length})`}
                        </span>

                        {groupStudentIds.length === 0 ? (
                          <div className="text-center py-4 text-[10px] text-slate-400 font-bold italic">
                            {language === 'fr' ? 'Aucun élève dans ce groupe.' : 'لم يتم إضافة أي طالب بعد.'}
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {groupStudentIds.map(sId => {
                              const student = users.find(u => u.id === sId);
                              if (!student) return null;
                              return (
                                <div key={sId} className="bg-white border border-slate-100 rounded-xl p-2 flex items-center justify-between shadow-4xs hover:border-slate-200 transition-colors">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 font-bold text-[10px] border border-slate-100 uppercase">
                                      {student.name ? student.name.substring(0, 2) : 'ST'}
                                    </div>
                                    <div className="text-right">
                                      <h6 className="text-[11px] font-black text-slate-700 leading-tight">{student.name}</h6>
                                      <p className="text-[9px] text-slate-400 font-medium font-mono">{student.email}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setGroupStudentIds(groupStudentIds.filter(id => id !== sId))}
                                    className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-all cursor-pointer flex items-center justify-center border border-transparent hover:border-rose-100"
                                    title={language === 'fr' ? 'Retirer' : 'إزالة من المجموعة'}
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2" dir={dir}>
                <button
                  type="button"
                  onClick={() => setShowEditGroupModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#24B1B1] hover:bg-[#1E9E9E] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Enregistrer' : 'حفظ التغييرات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 7: EDIT USER PROFILE & PAYMENT STATUS */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-100 overflow-y-auto max-h-[90vh]" dir={dir}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Pencil size={18} className="text-[#24B1B1]" />
                <span>{language === 'fr' ? 'Modifier le Profil & Statut de Paiement' : 'تعديل الملف الشخصي وحالة سداد الرسوم'}</span>
              </h4>
              <button 
                onClick={() => setShowEditUserModal(false)}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="space-y-4 text-right">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">{language === 'fr' ? 'Nom complet' : 'الاسم الكامل'}</label>
                <input
                  type="text"
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  required
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">{language === 'fr' ? 'Téléphone' : 'رقم الهاتف'}</label>
                  <input
                    type="text"
                    value={editUserPhone}
                    onChange={(e) => setEditUserPhone(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">{language === 'fr' ? 'Email' : 'البريد الإلكتروني'}</label>
                  <input
                    type="email"
                    value={editUserEmail}
                    onChange={(e) => setEditUserEmail(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                    required
                  />
                </div>
              </div>

              {/* Role & Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center justify-end gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700">{language === 'fr' ? 'Compte Actif' : 'الحساب نشط'}</span>
                  <input
                    type="checkbox"
                    checked={editUserIsActive}
                    onChange={(e) => setEditUserIsActive(e.target.checked)}
                    className="rounded border-slate-300 text-[#24B1B1] focus:ring-[#24B1B1] h-4 w-4 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">{language === 'fr' ? 'Rôle' : 'الدور'}</label>
                  <select
                    value={editUserRole}
                    onChange={(e) => setEditUserRole(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs font-bold rounded-xl outline-none transition-all text-slate-800 text-right"
                  >
                    <option value="student">{language === 'fr' ? 'Étudiant' : 'طالب'}</option>
                    <option value="teacher">{language === 'fr' ? 'Enseignant' : 'أستاذ'}</option>
                  </select>
                </div>
              </div>

              {/* Course Enrollments / Payment Status Overrides */}
              {editUserRole === 'student' && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1 text-right">
                    {language === 'fr' ? 'Inscriptions aux cours & États de Paiement' : 'المساقات وحالة سداد الرسوم'}
                  </label>
                  
                  <div className="border border-slate-150 rounded-2xl p-3 bg-slate-50 space-y-2">
                    {editUserEnrollments.map((courseEnroll, idx) => (
                      <div key={courseEnroll.courseId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-white border border-slate-100 rounded-xl shadow-4xs" dir={dir}>
                        <span className="text-xs font-black text-slate-700 truncate max-w-xs">
                          {courseEnroll.courseName}
                        </span>
                        <select
                          value={courseEnroll.status}
                          onChange={(e) => {
                            const updated = [...editUserEnrollments];
                            updated[idx].status = e.target.value;
                            setEditUserEnrollments(updated);
                          }}
                          className="p-1.5 border border-slate-200 focus:border-[#24B1B1] rounded-lg text-[11px] font-black outline-none bg-slate-50 text-slate-800 cursor-pointer"
                        >
                          <option value="not_enrolled">{language === 'fr' ? 'Non inscrit' : 'غير مسجل'}</option>
                          <option value="pending_payment">{language === 'fr' ? 'Non Payé (En attente)' : 'لم يسدد (بانتظار الإيصال)'}</option>
                          <option value="pending_admin">{language === 'fr' ? 'Validation en attente' : 'بانتظار موافقة الإدارة'}</option>
                          <option value="active">{language === 'fr' ? 'Payé (Actif)' : 'مدفوع ومؤكد (فعال)'}</option>
                          <option value="rejected">{language === 'fr' ? 'Rejeté / Refusé' : 'مرفوض'}</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2" dir={dir}>
                <button
                  type="button"
                  onClick={() => setShowEditUserModal(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Annuler' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#24B1B1] hover:bg-[#1E9E9E] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {language === 'fr' ? 'Enregistrer' : 'حفظ التغييرات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
