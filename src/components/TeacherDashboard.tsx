import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Sparkles, 
  Plus, 
  PlusCircle, 
  BookOpen, 
  Video, 
  Upload, 
  Users, 
  Clock, 
  FileText, 
  Trash2, 
  MessageSquare, 
  Calendar, 
  X, 
  ChevronDown, 
  ChevronUp, 
  FileCheck,
  Shield,
  HelpCircle,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkle,
  Pencil,
  Check
} from 'lucide-react';
import { Course, Resource, LiveSession, User, Enrollment, ResourceType } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface TeacherDashboardProps {
  user: User;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onSelectView?: (view: string) => void;
}

// Comprehensive local translations dictionary to ensure 100% Arabic and French coverage
const localT = {
  ar: {
    hey: 'مرحباً،',
    welcome_msg: 'لوحة التحكم للمعلم - إدارة الحصص والمحتوى الأكاديمي',
    assigned_courses: 'الأقسام التي تدرسها',
    add_course: 'إضافة قسم جديد',
    courses_desc: 'إليك قائمة الأقسام والسنوات الدراسية تحت إشرافك:',
    schedule_session: 'جدولة حصة مباشرة',
    add_resource: 'إضافة مادة تعليمية',
    cancel_session: 'إلغاء الحصة',
    enrolled_students: 'قائمة الطلاب المسجلين',
    resources: 'الموارد والدروس',
    sessions: 'الحصص المباشرة',
    contact_admin: 'اتصل بالإدارة',
    quick_chat_admin: 'دردشة سريعة مع المشرف العام',
    no_students: 'لا يوجد طلاب مسجلين في هذا القسم حالياً.',
    no_sessions: 'لا توجد حصص مباشرة مجدولة.',
    no_resources: 'لا توجد مواد تعليمية مضافة.',
    countdown_live: 'الحصة المباشرة القادمة',
    countdown_ready: 'جاهز لبدء التدريس',
    days: 'يوم',
    hours: 'ساعة',
    minutes: 'دقيقة',
    seconds: 'ثانية',
    toast_session_deleted: 'تم إلغاء الحصة المباشرة بنجاح.',
    toast_session_delete_err_24h: 'لا يمكن إلغاء الحصة المباشرة قبل أقل من 24 ساعة من موعدها.',
    toast_session_scheduled: 'تمت جدولة الحصة المباشرة وجارٍ إرسال التنبيهات!',
    toast_resource_added: 'تم رفع وإضافة المادة التعليمية بنجاح!',
    modal_add_resource_title: 'إضافة عنصر تعليمي جديد',
    modal_schedule_title: 'جدولة حصة تفاعلية جديدة',
    element_title: 'عنوان العنصر / الدرس',
    description: 'الوصف والتفاصيل',
    resource_type: 'نوع العنصر',
    session_number: 'رقم الحصة المستهدفة',
    select_type: 'حدد النوع',
    quiz: 'اختبار قصير (Quiz)',
    homework: 'واجب منزلي (Homework)',
    lesson: 'درس جديد (Lesson PDF)',
    video: 'تسجيل فيديو (Video Record)',
    drop_file: 'اسحب الملف هنا أو انقر للرفع',
    publish_resource: 'نشر وإتاحة المادة للطلاب',
    publish_session: 'تأكيد جدولة الحصة',
    cancel: 'إلغاء',
    student_chat_tooltip: 'انقر لفتح دردشة خاصة مع الطالب',
    notifications: 'التنبيهات والنشاطات الأخيرة',
    latest_updates: 'تحديثات المنصة الفورية',
    schedule: 'جدول الحصص الأسبوعي',
    upcoming_meetings: 'الاجتماعات واللقاءات القادمة'
  },
  fr: {
    hey: 'Bonjour,',
    welcome_msg: 'Tableau de bord enseignant - Gestion des cours et séminaires',
    assigned_courses: 'Vos classes sous contrôle',
    add_course: 'Ajouter une classe',
    courses_desc: 'Voici la liste des niveaux et sections sous votre supervision :',
    schedule_session: 'Planifier un direct',
    add_resource: 'Ajouter une ressource',
    cancel_session: 'Annuler la séance',
    enrolled_students: 'Liste des élèves inscrits',
    resources: 'Ressources & Supports',
    sessions: 'Séances en direct',
    contact_admin: 'Contacter l\'Admin',
    quick_chat_admin: 'Messagerie instantanée avec l\'administrateur',
    no_students: 'Aucun étudiant inscrit dans cette classe pour le moment.',
    no_sessions: 'Aucun direct planifié.',
    no_resources: 'Aucun support de cours disponible.',
    countdown_live: 'PROCHAIN DIRECT DANS',
    countdown_ready: 'Prêt pour les cours directs',
    days: 'jours',
    hours: 'heures',
    minutes: 'min',
    seconds: 'sec',
    toast_session_deleted: 'La séance en direct a été annulée avec succès.',
    toast_session_delete_err_24h: 'Une séance ne peut pas être annulée moins de 24 heures à l\'avance.',
    toast_session_scheduled: 'Séance planifiée avec succès ! Notifications envoyées.',
    toast_resource_added: 'La ressource pédagogique a été ajoutée avec succès !',
    modal_add_resource_title: 'Ajouter une ressource pédagogique',
    modal_schedule_title: 'Planifier une nouvelle séance interactive',
    element_title: 'Titre de l\'élément / leçon',
    description: 'Description & détails',
    resource_type: 'Type d\'élément',
    session_number: 'Numéro de séance',
    select_type: 'Sélectionner le type',
    quiz: 'Quiz d\'évaluation',
    homework: 'Devoir à la maison',
    lesson: 'Support de cours (Lesson)',
    video: 'Enregistrement vidéo',
    drop_file: 'Glissez un fichier ici ou cliquez pour importer',
    publish_resource: 'Publier la ressource aux élèves',
    publish_session: 'Confirmer la planification',
    cancel: 'Annuler',
    student_chat_tooltip: 'Cliquez pour ouvrir une conversation avec l\'élève',
    notifications: 'Notifications & Activités',
    latest_updates: 'Mises à jour instantanées',
    schedule: 'Planning des séances',
    upcoming_meetings: 'Réunions et cours à venir'
  }
};

export default function TeacherDashboard({ user, showToast, onSelectView }: TeacherDashboardProps) {
  const { language, dir } = useLanguage();
  const lt = language === 'ar' ? localT.ar : localT.fr;

  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Expanded course details
  const [courseResources, setCourseResources] = useState<Resource[]>([]);
  const [courseSessions, setCourseSessions] = useState<LiveSession[]>([]);
  const [enrolledStudents, setEnrolledStudents] = useState<{ student: User; progress: number }[]>([]);

  // Next live session countdown timer states (matching StudentDashboard structure)
  const [nextSession, setNextSession] = useState<LiveSession | null>(null);
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);

  // Dialog/Modal window display states
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showAddResourceModal, setShowAddResourceModal] = useState(false);
  const [showAddCourse, setShowAddCourse] = useState(false);

  // New Course formulation states
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseThumb, setNewCourseThumb] = useState('');

  // Resource Upload formulations
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceDescription, setResourceDescription] = useState('');
  const [resourceType, setResourceType] = useState<'quiz' | 'homework' | 'lesson' | 'video_record'>('lesson');
  const [resourceSessionNum, setResourceSessionNum] = useState('1');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Quiz state variables
  const [numQuestions, setNumQuestions] = useState<number>(3);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([
    { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
    { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
    { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 }
  ]);

  const handleNumQuestionsChange = (num: number) => {
    setNumQuestions(num);
    setQuizQuestions(prev => {
      const updated = [...prev];
      if (num > prev.length) {
        for (let i = prev.length; i < num; i++) {
          updated.push({ questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 });
        }
      } else if (num < prev.length) {
        return updated.slice(0, num);
      }
      return updated;
    });
  };

  // Session scheduling formulations
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [sessionMeetLink, setSessionMeetLink] = useState('');

  // Editing Resource states
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [editResourceTitle, setEditResourceTitle] = useState('');
  const [editResourceType, setEditResourceType] = useState<ResourceType>('pdf');
  const [editResourceUrl, setEditResourceUrl] = useState('');
  const [showEditResourceModal, setShowEditResourceModal] = useState(false);

  // Local notifications (mock pre-populated list combined with live websocket ones)
  const [notifications, setNotifications] = useState<any[]>([
    {
      id: 'notif-1',
      message: language === 'fr' 
        ? "Yasmine Bensaid a soumis son Devoir de Mathématiques (Soutien Scolaire الطور المتوسط)"
        : "قامت الطالبة ياسمين بن سعيد بتسليم واجب الرياضيات (دروس الدعم المتوسط)",
      time: language === 'fr' ? 'Il y a 2h' : 'قبل ساعتين',
      unread: true
    },
    {
      id: 'notif-2',
      message: language === 'fr'
        ? "Nouveau commentaire de Farid Karim sur le Forum d'Algèbre"
        : "تعليق جديد من فريد كريم في منتدى الجبر المتقدم",
      time: language === 'fr' ? 'Il y a 5h' : 'قبل 5 ساعات',
      unread: true
    },
    {
      id: 'notif-3',
      message: language === 'fr'
        ? "L'Administration a approuvé votre demande d'ouverture de session exceptionnelle"
        : "وافقت الإدارة على طلب جدولة حصتك الاستثنائية لجميع الأفواج",
      time: language === 'fr' ? 'Hier' : 'الأمس',
      unread: false
    }
  ]);

  // Fetch all teacher courses
  const fetchTeacherCourses = async () => {
    try {
      const res = await fetch('/api/courses');
      if (res.ok) {
        const allCourses: Course[] = await res.json();
        const teacherAssigned = allCourses.filter(c => c.teacherId === user.id);
        setCourses(teacherAssigned);

        // Retrieve active course from local storage if saved
        const savedCourseId = localStorage.getItem('academy_active_course');
        if (savedCourseId) {
          const match = teacherAssigned.find(c => c.id === savedCourseId);
          if (match) {
            handleSelectCourseId(savedCourseId);
            return;
          }
        }

        // Fallback: Expand first course automatically
        if (teacherAssigned.length > 0 && !expandedCourseId) {
          handleSelectCourseId(teacherAssigned[0].id);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading teacher assignments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Find next upcoming direct live session (to drive countdown widget)
  const fetchNextSession = async () => {
    try {
      const token = localStorage.getItem('academy_token') || `token-${user.id}`;
      const res = await fetch('/api/sessions/mine', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const sessions: LiveSession[] = await res.json();
        const futureSessions = sessions
          .filter(s => new Date(s.scheduledAt).getTime() > Date.now())
          .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
        
        if (futureSessions.length > 0) {
          setNextSession(futureSessions[0]);
        } else {
          setNextSession(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch groups
  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups');
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    } catch (err) {
      console.error('Failed to fetch groups:', err);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
    fetchNextSession();
    fetchGroups();
  }, [user.id]);

  // Handle countdown calculations
  useEffect(() => {
    if (!nextSession) return;

    const interval = setInterval(() => {
      const difference = new Date(nextSession.scheduledAt).getTime() - Date.now();
      
      if (difference <= 0) {
        setTimeLeft(null);
        clearInterval(interval);
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [nextSession]);

  // Handle active notifications from Sockets (academy_new_notification event dispatched in App.tsx)
  useEffect(() => {
    const handleNewNotification = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        const msg = customEvent.detail.message || String(customEvent.detail);
        setNotifications(prev => [
          {
            id: `notif-${Date.now()}`,
            message: msg,
            time: language === 'fr' ? 'À l\'instant' : 'الآن',
            unread: true
          },
          ...prev
        ]);
      }
    };

    window.addEventListener('academy_new_notification', handleNewNotification);
    return () => {
      window.removeEventListener('academy_new_notification', handleNewNotification);
    };
  }, [language]);

  // Listen to sidebar select_course trigger
  useEffect(() => {
    const handleSidebarSelectCourse = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.courseId) {
        handleSelectCourseId(customEvent.detail.courseId);
      }
    };

    window.addEventListener('teacher_select_course', handleSidebarSelectCourse);
    return () => {
      window.removeEventListener('teacher_select_course', handleSidebarSelectCourse);
    };
  }, [courses]);

  // Select a specific course details
  const handleSelectCourseId = async (courseId: string) => {
    setExpandedCourseId(courseId);
    localStorage.setItem('academy_active_course', courseId);
    setCourseResources([]);
    setCourseSessions([]);
    setEnrolledStudents([]);

    try {
      // 1. Fetch Course details
      const res = await fetch(`/api/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setCourseResources(data.resources || []);
        setCourseSessions(data.sessions || []);
      }

      // 2. Fetch enrolled students and their progress
      const usersRes = await fetch('/api/users');
      if (usersRes.ok) {
        const allUsers: User[] = await usersRes.json();
        const students = allUsers.filter(u => u.role === 'student' && u.enrolledCourses?.includes(courseId));

        const progressPromises = students.map(async (st) => {
          const pRes = await fetch(`/api/enrollments/${st.id}`);
          if (pRes.ok) {
            const enrolls: Enrollment[] = await pRes.json();
            const record = enrolls.find(e => e.courseId === courseId);
            return {
              student: st,
              progress: record ? record.progress : 0
            };
          }
          return { student: st, progress: 0 };
        });

        const studentProgressData = await Promise.all(progressPromises);
        setEnrolledStudents(studentProgressData);
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading course workspace details.', 'error');
    }
  };

  const handleExpandCourse = (courseId: string) => {
    if (expandedCourseId === courseId) {
      setExpandedCourseId(null);
      localStorage.removeItem('academy_active_course');
    } else {
      handleSelectCourseId(courseId);
    }
  };

  // Create new course
  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim() || !newCourseDesc.trim()) return;

    try {
      const token = localStorage.getItem('academy_token') || `token-${user.id}`;
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newCourseTitle,
          description: newCourseDesc,
          teacherId: user.id,
          thumbnail: newCourseThumb || undefined
        })
      });

      if (res.ok) {
        setNewCourseTitle('');
        setNewCourseDesc('');
        setNewCourseThumb('');
        setShowAddCourse(false);
        showToast(
          language === 'fr' ? 'Parcours publié avec succès !' : 'تم إضافة المستوى التعليمي بنجاح وتخصيصه لحسابك !', 
          'success'
        );
        fetchTeacherCourses();
      } else {
        showToast('Failed to create course.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error.', 'error');
    }
  };

  // Drag-and-Drop files processing
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setUploading(true);
    showToast(language === 'fr' ? `Téléversement de ${file.name}...` : `جاري رفع الملف ${file.name}...`, 'info');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = reader.result as string;
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileData: base64String
          })
        });

        const uploadData = await uploadRes.json();
        if (uploadRes.ok) {
          setUploadedFileUrl(uploadData.url);
          setUploadedFileName(file.name);
          showToast(
            language === 'fr' ? 'Fichier importé avec succès !' : 'تم رفع الملف وحفظه في خوادم الأكاديمية بنجاح !', 
            'success'
          );
        } else {
          showToast(uploadData.error || 'Upload failed.', 'error');
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      showToast('Error reading file asset.', 'error');
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Publish resource submit handler
  const handleAddResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle.trim() || !expandedCourseId) {
      showToast('Veuillez remplir le titre.', 'error');
      return;
    }

    const typeLabel = resourceType === 'quiz' ? 'Quiz' : resourceType === 'homework' ? 'Devoir' : resourceType === 'lesson' ? 'Support de Cours' : 'Vidéo';
    const finalTitle = `[${typeLabel}] Sess #${resourceSessionNum} - ${resourceTitle}`;

    if (resourceType === 'quiz') {
      // Validate all questions and answers
      const invalid = quizQuestions.some((q) => {
        if (!q.questionText.trim()) return true;
        return q.options.some((opt: string) => !opt.trim());
      });

      if (invalid) {
        showToast(
          language === 'fr' 
            ? 'Veuillez remplir toutes les questions et les options de réponse.' 
            : 'يرجى ملء جميع الأسئلة والخيارات المقترحة للأجوبة.', 
          'error'
        );
        return;
      }

      try {
        const token = localStorage.getItem('academy_token') || `token-${user.id}`;
        const res = await fetch('/api/quiz/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            courseId: expandedCourseId,
            title: finalTitle,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            questions: quizQuestions,
            lessonId: selectedLessonId || undefined
          })
        });

        if (res.ok) {
          setResourceTitle('');
          setResourceDescription('');
          setResourceSessionNum('1');
          setSelectedLessonId('');
          setNumQuestions(3);
          setQuizQuestions([
            { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
            { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 },
            { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 }
          ]);
          setShowAddResourceModal(false);
          showToast(
            language === 'fr' 
              ? 'Quiz créé et publié avec succès !' 
              : 'تم إنشاء ونشر الاختبار القصير بنجاح !', 
            'success'
          );
          handleSelectCourseId(expandedCourseId);
        } else {
          showToast('Failed to create quiz.', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Error connecting to database.', 'error');
      }
      return;
    }
    
    // Determine backend resource type
    const backendType = resourceType === 'lesson' ? 'lesson' : resourceType === 'homework' ? 'homework' : resourceType === 'video_record' ? 'video' : 'pdf';

    try {
      const token = localStorage.getItem('academy_token') || `token-${user.id}`;
      const res = await fetch('/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: expandedCourseId,
          title: finalTitle,
          type: backendType,
          fileData: uploadedFileUrl ? uploadedFileUrl : undefined,
          fileName: uploadedFileName || undefined,
          lessonId: selectedLessonId || undefined
        })
      });

      if (res.ok) {
        setResourceTitle('');
        setResourceDescription('');
        setResourceSessionNum('1');
        setSelectedLessonId('');
        setUploadedFileUrl('');
        setUploadedFileName('');
        setShowAddResourceModal(false);
        showToast(lt.toast_resource_added, 'success');
        handleSelectCourseId(expandedCourseId);
      } else {
        showToast('Failed to append resource to database.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error connecting to database.', 'error');
    }
  };

  // Schedule live session direct
  const handleScheduleSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim() || !sessionDate || !sessionMeetLink.trim() || !expandedCourseId) return;

    try {
      const token = localStorage.getItem('academy_token') || `token-${user.id}`;
      const activeCourse = courses.find(c => c.id === expandedCourseId);
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: expandedCourseId,
          courseTitle: activeCourse ? activeCourse.title : 'Cours de Soutien',
          title: sessionTitle,
          scheduledAt: new Date(sessionDate).toISOString(),
          meetLink: sessionMeetLink,
          teacherId: user.id
        })
      });

      if (res.ok) {
        setSessionTitle('');
        setSessionDate('');
        setSessionMeetLink('');
        setShowScheduleModal(false);
        showToast(lt.toast_session_scheduled, 'success');
        handleSelectCourseId(expandedCourseId);
        fetchNextSession();
      } else {
        showToast('Failed to publish session.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error scheduling live meeting.', 'error');
    }
  };

  // Cancel live session with strict 24-hour enforcement from server.ts
  const handleCancelSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        showToast(lt.toast_session_deleted, 'success');
        if (expandedCourseId) {
          handleSelectCourseId(expandedCourseId);
        }
        fetchNextSession();
      } else {
        const data = await res.json();
        if (data.error === 'la_session_ne_peut_pas_etre_annulee_avant_24_heures') {
          showToast(lt.toast_session_delete_err_24h, 'error');
        } else {
          showToast('Failed to delete live session.', 'error');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Network error while deleting session.', 'error');
    }
  };

  // Start chat with an enrolled student by saving to localStorage and switching view
  const handleStartStudentChat = (studentId: string) => {
    localStorage.setItem('academy_chat_with', studentId);
    if (onSelectView) {
      onSelectView('chat');
    } else {
      window.location.hash = '#chat';
      showToast('Redirection vers la messagerie...', 'info');
    }
  };

  // Contact Admin quick chat trigger
  const handleContactAdmin = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const allUsers: User[] = await res.json();
        const adminUser = allUsers.find(u => u.role === 'admin');
        if (adminUser) {
          localStorage.setItem('academy_chat_with', adminUser.id);
          if (onSelectView) {
            onSelectView('chat');
          } else {
            showToast('Redirection vers l\'administration...', 'info');
          }
        } else {
          showToast('Administrative contact not found.', 'error');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to establish quick admin tunnel.', 'error');
    }
  };

  const handleEditResourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;

    try {
      const res = await fetch(`/api/resources/${editingResource.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: editResourceTitle,
          type: editResourceType,
          url: editResourceUrl
        })
      });

      if (res.ok) {
        showToast(
          language === 'fr' ? 'Ressource modifiée avec succès !' : 'تم تعديل المادة التعليمية بنجاح!',
          'success'
        );
        setShowEditResourceModal(false);
        setEditingResource(null);
        if (expandedCourseId) {
          handleSelectCourseId(expandedCourseId);
        }
      } else {
        showToast('Failed to modify resource.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error editing resource.', 'error');
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm(language === 'fr' ? 'Voulez-vous vraiment supprimer cette ressource ?' : 'هل أنت متأكد من حذف هذه المادة التعليمية؟')) return;
    try {
      const res = await fetch(`/api/resources/${resourceId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        showToast(
          language === 'fr' ? 'Ressource supprimée !' : 'تم حذف المادة التعليمية بنجاح!',
          'success'
        );
        setShowEditResourceModal(false);
        setEditingResource(null);
        if (expandedCourseId) {
          handleSelectCourseId(expandedCourseId);
        }
      } else {
        showToast('Failed to delete resource.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error deleting resource.', 'error');
    }
  };

  // Format date helper matching locale
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  // Default portrait for instructor
  const instructorAvatar = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80";

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-[#f4f6fc]" dir={dir}>
      
      {/* ================= CORE PORTFOLIO WORKSPACE COLUMN ================= */}
      <div className="flex-1 p-4 md:p-8 space-y-6 lg:max-w-[calc(100%-340px)]">
        
        {/* Top Centered Title Section */}
        <div className="flex flex-col items-center text-center space-y-2 mt-2">
          <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight flex items-center justify-center gap-2">
            <Sparkles className="text-[#24B1B1] animate-pulse" size={24} />
            <span>{lt.hey} {user.name}</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400 max-w-xl mx-auto">{lt.welcome_msg}</p>
        </div>

        {/* 1. COGNITIVE INSTRUCTOR INTRO BANNER (Matches StudentDashboard exactly) */}
        <div className="bg-[#007979] rounded-[32px] overflow-hidden shadow-md relative transition-all">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/15 via-transparent to-transparent opacity-80 pointer-events-none" />
          
          <div className="p-6 md:p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
            {/* Left: Avatar & Name */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <img 
                  src={instructorAvatar} 
                  alt={user.name} 
                  className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 border-2 border-[#24B1B1] rounded-full animate-pulse" />
              </div>
              
              <div className="space-y-1">
                <h2 className="text-2xl font-extrabold tracking-tight font-sans leading-none">
                  {user.name}
                </h2>
                <div className="text-[10px] font-black uppercase tracking-widest bg-white/25 px-2 py-0.5 rounded-full inline-block font-sans mt-1">
                  {language === 'fr' ? 'Enseignant Agréé' : 'مستشار تربوي معتمد'}
                </div>
              </div>
            </div>

            {/* Right: Live Course Countdown Grid */}
            <div className="bg-slate-950/20 hover:bg-slate-950/25 border border-white/15 p-3 rounded-2xl flex flex-col md:flex-row items-center gap-4 text-center md:text-right max-w-full md:max-w-md w-full md:w-auto relative z-20 shadow-inner">
              {nextSession ? (
                <>
                  <div className="flex flex-col space-y-1 justify-center">
                    <div className="flex items-center justify-center md:justify-end gap-1.5">
                      <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-orange-50 font-sans">
                        {lt.countdown_live}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white max-w-[180px] truncate leading-tight">
                      {nextSession.title}
                    </div>
                  </div>

                  {timeLeft ? (
                    <div className="flex items-center gap-1.5 font-mono text-white text-sm font-black">
                      {/* Days */}
                      <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2.5 py-1 min-w-[32px]">
                        <span className="leading-none text-xs">{String(timeLeft.days).padStart(2, '0')}</span>
                        <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                          {language === 'fr' ? 'j' : 'يو'}
                        </span>
                      </div>
                      <span className="text-white/40 animate-pulse text-xs">:</span>

                      {/* Hours */}
                      <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2.5 py-1 min-w-[32px]">
                        <span className="leading-none text-xs">{String(timeLeft.hours).padStart(2, '0')}</span>
                        <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                          {language === 'fr' ? 'h' : 'سا'}
                        </span>
                      </div>
                      <span className="text-white/40 animate-pulse text-xs">:</span>

                      {/* Minutes */}
                      <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2.5 py-1 min-w-[32px]">
                        <span className="leading-none text-xs">{String(timeLeft.minutes).padStart(2, '0')}</span>
                        <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                          {language === 'fr' ? 'm' : 'د'}
                        </span>
                      </div>
                      <span className="text-white/40 animate-pulse text-xs">:</span>

                      {/* Seconds */}
                      <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2.5 py-1 min-w-[32px]">
                        <span className="leading-none text-xs">{String(timeLeft.seconds).padStart(2, '0')}</span>
                        <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                          {language === 'fr' ? 's' : 'ثا'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm font-extrabold text-emerald-300 animate-pulse uppercase px-4 font-sans">
                      {language === 'fr' ? 'EN DIRECT' : 'مباشر الآن'}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-3 px-4 py-1">
                  <Sparkle className="text-[#24B1B1] animate-spin" size={16} />
                  <span className="text-xs font-extrabold text-white tracking-tight uppercase font-sans">
                    {lt.countdown_ready}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. ADMIN ESCAPE PANEL AND COURSE CREATION TRIGGERS */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/70 backdrop-blur-xs p-4 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2">
            <span className="bg-[#24B1B1]/10 text-[#24B1B1] p-2 rounded-xl">
              <Shield size={18} />
            </span>
            <div>
              <h4 className="text-xs font-extrabold text-slate-800 leading-none">{lt.assigned_courses}</h4>
              <p className="text-[10px] text-slate-400 font-bold tracking-tight mt-1">{lt.courses_desc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Contact Admin Portal Direct Button */}
            <button
              onClick={handleContactAdmin}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            >
              <MessageSquare size={14} className="text-[#a855f7]" />
              <span>{lt.contact_admin}</span>
            </button>
          </div>
        </div>

        {/* 2.5 MY TEACHER GROUPS SECTIONS */}
        {(() => {
          const teacherCoursesIds = courses.map(c => c.id);
          const myTeacherGroups = groups.filter((g: any) => teacherCoursesIds.includes(g.courseId));
          if (myTeacherGroups.length === 0) return null;

          return (
            <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-100 shadow-3xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-50 justify-end" dir="rtl">
                <Users size={20} className="text-[#24B1B1]" />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  {language === 'fr' ? 'Mes Groupes d\'Enseignement' : 'مجموعات التدريس الخاصة بي'}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myTeacherGroups.map((group: any) => {
                  const courseMatch = courses.find(c => c.id === group.courseId);
                  return (
                    <div key={group.id} className="bg-slate-50/70 border border-slate-100 hover:border-[#24B1B1]/30 transition-all rounded-2xl p-5 flex flex-col justify-between gap-4 text-right">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-[#24B1B1] bg-[#24B1B1]/10 px-2 py-0.5 rounded-full inline-block">
                          {language === 'fr' ? (courseMatch?.title_fr || courseMatch?.title || 'Cours') : (courseMatch?.title || courseMatch?.title_fr || 'كورس')}
                        </span>
                        <h4 className="text-sm font-black text-slate-800">{group.name}</h4>
                      </div>
                      
                      {/* Enrolled Students lists */}
                      <div className="space-y-1.5" dir="rtl">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                          {language === 'fr' ? 'Élèves inscrits' : 'الطلاب المسجلون في الفوج'} ({group.students?.length || 0})
                        </span>
                        {(group.students && group.students.length > 0) ? (
                          <div className="flex flex-wrap gap-1">
                            {group.students.map((student: any) => (
                              <span key={student.id} className="text-[10px] font-bold bg-white text-slate-600 border border-slate-150 rounded-lg px-2 py-0.5 shadow-4xs">
                                {student.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400 italic block">
                            {language === 'fr' ? 'Aucun élève' : 'لا يوجد طلاب مضافين'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white/80 p-2 rounded-xl border border-slate-50 justify-end">
                        <span>{group.timing}</span>
                        <Clock size={14} className="text-[#24B1B1]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Add Course Form Modal Panel */}
        {showAddCourse && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] border border-slate-100 p-6 shadow-md space-y-4"
          >
            <h4 className="font-extrabold text-slate-800 text-sm tracking-tight">Create New Academic Syllabus</h4>
            <form onSubmit={handleCreateCourseSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Course Title</label>
                  <input
                    type="text"
                    value={newCourseTitle}
                    onChange={(e) => setNewCourseTitle(e.target.value)}
                    placeholder="e.g., Soutien 2ème Année Secondaire"
                    className="w-full p-2.5 border border-slate-200/60 bg-slate-50 focus:bg-white text-xs rounded-xl outline-none focus:border-[#24B1B1] transition-all text-slate-800 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Cover Thumbnail Cover URL</label>
                  <input
                    type="text"
                    value={newCourseThumb}
                    onChange={(e) => setNewCourseThumb(e.target.value)}
                    placeholder="e.g., https://images.unsplash.com/photo-..."
                    className="w-full p-2.5 border border-slate-200/60 bg-slate-50 focus:bg-white text-xs rounded-xl outline-none focus:border-[#24B1B1] transition-all text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Syllabus Overview & Description</label>
                  <textarea
                    value={newCourseDesc}
                    onChange={(e) => setNewCourseDesc(e.target.value)}
                    placeholder="Provide details about curriculum objectives, syllabus, and guidelines..."
                    rows={4}
                    className="w-full p-2.5 border border-slate-200/60 bg-slate-50 focus:bg-white text-xs rounded-xl outline-none focus:border-[#24B1B1] transition-all resize-none text-slate-800 font-medium"
                    required
                  />
                </div>
                
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCourse(false)}
                    className="px-4 py-2 text-slate-500 text-xs rounded-xl hover:bg-slate-100 font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#007979] hover:bg-[#007979]/90 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    Publish Course
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        )}

        {/* 3. ASSIGNED COURSES GRID - BENTO INSPIRED CARDS */}
        <div className="space-y-4">
          {courses.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center">
              <BookOpen size={44} className="text-slate-300 mb-2" />
              <p className="text-sm font-extrabold text-slate-800">No courses assigned to your account.</p>
              <p className="text-xs text-slate-400 mt-1">Click "Add New Course" above to build a custom study section.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const isExpanded = expandedCourseId === course.id;

                // Create clean levels label:
                // Sarah Jenkins controls first and second year
                const displaysLabel = language === 'fr' 
                  ? (course.id === 'course-1' ? '1ère Année Moyen' : '2ème Année Moyen')
                  : (course.id === 'course-1' ? 'السنة الأولى متوسط' : 'السنة الثانية متوسط');

                return (
                  <div 
                    key={course.id}
                    className={`bg-white rounded-[28px] border ${isExpanded ? 'border-[#24B1B1]/30 ring-4 ring-[#24B1B1]/5' : 'border-slate-100'} shadow-sm overflow-hidden transition-all duration-200`}
                  >
                    {/* Row Header clickable trigger */}
                    <div 
                      onClick={() => handleExpandCourse(course.id)}
                      className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-all select-none"
                    >
                      <div className="flex gap-4 items-center min-w-0">
                        <div className="w-16 h-12 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-100">
                          <img 
                            src={course.thumbnail} 
                            alt={course.title} 
                            className="w-full h-full object-cover" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h4 className="font-extrabold text-slate-800 text-sm md:text-base tracking-tight leading-snug">
                            {course.title}
                          </h4>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-none font-mono">
                              {course.id.toUpperCase()}
                            </span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full" />
                            <span className="text-[10px] text-[#24B1B1] font-black uppercase tracking-wider font-sans">
                              {displaysLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-block text-[10px] text-[#24B1B1] font-black bg-[#24B1B1]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {language === 'fr' ? 'Syllabus Actif' : 'منهاج نشط'}
                        </span>
                        {isExpanded ? (
                          <span className="p-1.5 bg-slate-100 rounded-full text-slate-500">
                            <ChevronUp size={16} />
                          </span>
                        ) : (
                          <span className="p-1.5 bg-slate-100 rounded-full text-slate-500">
                            <ChevronDown size={16} />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded management workspace */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 p-6 bg-[#f8fafc]/50 grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fadeIn">
                        
                        {/* Column 1: Curriculum resource overview */}
                        <div className="xl:col-span-2 space-y-6">
                          
                          {/* Inner toolbar for Course detail workspace */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                            <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                              <BookOpen size={15} className="text-[#24B1B1]" />
                              <span>{lt.resources}</span>
                            </h5>
                            
                            <div className="flex items-center gap-2">
                              {/* Add Resource button */}
                              <button
                                onClick={() => setShowAddResourceModal(true)}
                                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Plus size={13} />
                                <span>{lt.add_resource}</span>
                              </button>
                            </div>
                          </div>

                          {/* List of Distributed Resources */}
                          <div className="space-y-3">
                            {(() => {
                              const lessonsList = courseResources.filter(res => res.type === 'lesson' || res.title.includes('[Support de Cours]'));
                              const getLessonChildren = (lessonId: string) => {
                                return courseResources.filter(res => res.lessonId === lessonId);
                              };
                              const independentResources = courseResources.filter(res => {
                                const isLesson = res.type === 'lesson' || res.title.includes('[Support de Cours]');
                                if (isLesson) return false;
                                if (!res.lessonId) return true;
                                return !lessonsList.some(l => l.id === res.lessonId);
                              });

                              if (courseResources.length === 0) {
                                return (
                                  <div className="p-8 text-center bg-white/45 rounded-2xl border border-dashed border-slate-200">
                                    <FileText size={32} className="text-slate-300 mx-auto mb-1.5" />
                                    <p className="text-xs font-bold text-slate-500">{lt.no_resources}</p>
                                  </div>
                                );
                              }

                              return (
                                <div className="space-y-6">
                                  {/* 1. Loop over each Lesson group */}
                                  {lessonsList.map((lesson) => {
                                    const children = getLessonChildren(lesson.id);
                                    return (
                                      <div key={lesson.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-2xs hover:shadow-xs transition-all text-start">
                                        {/* Lesson Header Banner */}
                                        <div className="p-4 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                                          <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                              <span className="px-2.5 py-0.5 bg-[#24B1B1]/10 text-[#24B1B1] text-[9px] font-black uppercase rounded-lg font-mono tracking-wider">
                                                {language === 'fr' ? 'Leçon / Support' : 'درس / محاضرة'}
                                              </span>
                                              <span className="text-[10px] font-bold text-slate-400 font-mono">
                                                {formatDate(lesson.uploadedAt)}
                                              </span>
                                            </div>
                                            <h6 className="text-xs font-black text-slate-800 leading-tight">
                                              {lesson.title}
                                            </h6>
                                          </div>

                                          {/* Action buttons for Lesson support itself */}
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            <button 
                                              onClick={() => {
                                                setEditingResource(lesson);
                                                setEditResourceTitle(lesson.title);
                                                setEditResourceType(lesson.type);
                                                setEditResourceUrl(lesson.url);
                                                setShowEditResourceModal(true);
                                              }}
                                              className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                                              title={language === 'fr' ? 'Modifier la leçon' : 'تعديل الدرس'}
                                            >
                                              <Pencil size={12} />
                                            </button>
                                            <a 
                                              href={lesson.url} 
                                              target="_blank" 
                                              rel="noopener noreferrer"
                                              className="p-1.5 bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 rounded-lg transition-colors"
                                              title={language === 'fr' ? 'Ouvrir' : 'فتح الملف'}
                                            >
                                              <ExternalLink size={12} />
                                            </a>
                                          </div>
                                        </div>

                                        {/* Nested Activities (Quizzes, homework, videos connected to this lesson) */}
                                        <div className="p-4 bg-white space-y-3">
                                          <h6 className="text-[10px] font-black text-[#24B1B1] uppercase tracking-wider">
                                            {language === 'fr' ? "Activités liées à la leçon" : 'الأنشطة والتقييمات التابعة للدرس'} ({children.length})
                                          </h6>

                                          {children.length === 0 ? (
                                            <p className="text-[10px] font-bold text-slate-400 italic py-1">
                                              {language === 'fr' ? 'Aucun devoir ou quiz lié à cette leçon.' : 'لا يوجد واجبات أو اختبارات مرتبطة بهذا الدرس بعد.'}
                                            </p>
                                          ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                              {children.map((res) => {
                                                const isQuiz = res.type === 'quiz';
                                                const isHomework = res.type === 'homework';
                                                const isVideo = res.type === 'video';
                                                return (
                                                  <div 
                                                    key={res.id}
                                                    className="p-3 bg-slate-50/40 rounded-2xl border border-slate-100 hover:border-slate-250 transition-all flex items-center justify-between gap-3 text-start"
                                                  >
                                                    <div className="min-w-0 space-y-1">
                                                      <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-sm font-mono tracking-wider ${
                                                          isQuiz ? 'bg-red-50 text-red-600 border border-red-100' : isHomework ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                                                        }`}>
                                                          {isQuiz ? (language === 'fr' ? 'Quiz' : 'اختبار') : isHomework ? (language === 'fr' ? 'Devoir' : 'واجب') : (language === 'fr' ? 'Vidéo' : 'فيديو')}
                                                        </span>
                                                        <span className="text-[9px] text-slate-400 font-bold font-mono">
                                                          {formatDate(res.uploadedAt)}
                                                        </span>
                                                      </div>
                                                      <h6 className="text-[11px] font-extrabold text-slate-700 truncate" title={res.title}>
                                                        {res.title}
                                                      </h6>
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
                                                      <button 
                                                        onClick={() => {
                                                          setEditingResource(res);
                                                          setEditResourceTitle(res.title);
                                                          setEditResourceType(res.type);
                                                          setEditResourceUrl(res.url);
                                                          setShowEditResourceModal(true);
                                                        }}
                                                        className="p-1 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                                                        title={language === 'fr' ? 'Modifier' : 'تعديل'}
                                                      >
                                                        <Pencil size={11} />
                                                      </button>
                                                      <a 
                                                        href={res.url} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="p-1 bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-lg transition-colors"
                                                        title={language === 'fr' ? 'Ouvrir' : 'فتح'}
                                                      >
                                                        <ExternalLink size={11} />
                                                      </a>
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}

                                  {/* 2. Independent resources */}
                                  {independentResources.length > 0 && (
                                    <div className="space-y-3 pt-2 text-start">
                                      <h5 className="font-black text-slate-500 text-[10px] uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                                        <Sparkles size={11} className="text-[#24B1B1]" />
                                        <span>{language === 'fr' ? 'Ressources générales et indépendantes' : 'المستندات العامة والمواد التعليمية المستقلة'}</span>
                                      </h5>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {independentResources.map((res) => {
                                          const isQuiz = res.type === 'quiz';
                                          const isHomework = res.type === 'homework';
                                          const isVideo = res.type === 'video';
                                          return (
                                            <div 
                                              key={res.id}
                                              className="p-3.5 bg-white rounded-2xl border border-slate-100 hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                                            >
                                              <div className="flex items-center gap-3 min-w-0">
                                                <span className={`p-2.5 rounded-xl shrink-0 ${
                                                  isQuiz ? 'bg-red-50 text-red-500' : isHomework ? 'bg-amber-50 text-amber-500' : 'bg-[#24B1B1]/10 text-[#24B1B1]'
                                                }`}>
                                                  <FileText size={16} />
                                                </span>
                                                <div className="min-w-0 space-y-0.5">
                                                  <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-sm font-mono tracking-wider ${
                                                      isQuiz ? 'bg-red-50 text-red-600 border border-red-100' : isHomework ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                                                    }`}>
                                                      {isQuiz ? (language === 'fr' ? 'Quiz' : 'اختبار') : isHomework ? (language === 'fr' ? 'Devoir' : 'واجب') : (language === 'fr' ? 'Vidéo' : 'فيديو')}
                                                    </span>
                                                  </div>
                                                  <h6 className="text-xs font-extrabold text-slate-800 truncate" title={res.title}>
                                                    {res.title}
                                                  </h6>
                                                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                                                    {formatDate(res.uploadedAt)}
                                                  </p>
                                                </div>
                                              </div>

                                              <div className="flex items-center gap-1.5 shrink-0">
                                                <button 
                                                  onClick={() => {
                                                    setEditingResource(res);
                                                    setEditResourceTitle(res.title);
                                                    setEditResourceType(res.type);
                                                    setEditResourceUrl(res.url);
                                                    setShowEditResourceModal(true);
                                                  }}
                                                  className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                                                  title={language === 'fr' ? 'Modifier la ressource' : 'تعديل'}
                                                >
                                                  <Pencil size={13} />
                                                </button>
                                                <a 
                                                  href={res.url} 
                                                  target="_blank" 
                                                  rel="noopener noreferrer"
                                                  className="p-1.5 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition-colors"
                                                  title={language === 'fr' ? 'Ouvrir' : 'فتح'}
                                                >
                                                  <ExternalLink size={13} />
                                                </a>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>

                          {/* Sessions listing */}
                          <div className="space-y-4 pt-4 border-t border-slate-100">
                            <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                              <Video size={15} className="text-emerald-500" />
                              <span>{lt.sessions}</span>
                            </h5>

                            <div className="space-y-3">
                              {courseSessions.length === 0 ? (
                                <div className="p-8 text-center bg-white/45 rounded-2xl border border-dashed border-slate-200">
                                  <Video size={32} className="text-slate-300 mx-auto mb-1.5" />
                                  <p className="text-xs font-bold text-slate-500">{lt.no_sessions}</p>
                                </div>
                              ) : (
                                <div className="space-y-2.5">
                                  {courseSessions.map((sess) => {
                                    return (
                                      <div 
                                        key={sess.id}
                                        className="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-xs transition-all"
                                      >
                                        <div className="flex gap-3 items-center min-w-0">
                                          <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                                            <Calendar size={16} />
                                          </span>
                                          <div className="min-w-0 space-y-0.5">
                                            <h6 className="text-xs font-extrabold text-slate-800 leading-none">
                                              {sess.title}
                                            </h6>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 mt-1">
                                              <Clock size={11} />
                                              <span>{formatDate(sess.scheduledAt)}</span>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2 w-full sm:w-auto self-stretch sm:self-auto justify-end">
                                          <a 
                                            href={sess.meetLink} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-extrabold rounded-xl flex items-center gap-1 cursor-pointer"
                                          >
                                            <ExternalLink size={11} />
                                            <span>{language === 'fr' ? 'Rejoindre' : 'انضمام'}</span>
                                          </a>

                                          {/* Cancel live direct button */}
                                          <button
                                            onClick={() => handleCancelSession(sess.id)}
                                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                                            title={lt.cancel_session}
                                          >
                                            <Trash2 size={13} />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>

                        </div>

                        {/* Column 2: Student matrices with profile direct click to messaging */}
                        <div className="space-y-4">
                          <div className="p-5 bg-white rounded-3xl border border-slate-100 shadow-xs flex flex-col h-full justify-between">
                            <div className="space-y-4">
                              <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
                                <Users size={15} className="text-[#a855f7]" />
                                <span>{lt.enrolled_students}</span>
                              </h5>

                              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                                {enrolledStudents.length === 0 ? (
                                  <p className="text-xs font-bold text-slate-400 text-center py-8">{lt.no_students}</p>
                                ) : (
                                  enrolledStudents.map(({ student, progress }) => (
                                    <div 
                                      key={student.id} 
                                      onClick={() => handleStartStudentChat(student.id)}
                                      className="p-2 hover:bg-slate-50/80 rounded-xl transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                                      title={lt.student_chat_tooltip}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="relative shrink-0">
                                          <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                                            <span className="w-full h-full flex items-center justify-center font-bold text-xs text-slate-500 font-sans uppercase">
                                              {student.name.substring(0, 2)}
                                            </span>
                                          </div>
                                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
                                        </div>
                                        <div className="min-w-0">
                                          <span className="font-extrabold text-slate-800 text-xs block truncate leading-none group-hover:text-[#24B1B1] transition-colors">
                                            {student.name}
                                          </span>
                                          <span className="text-[9px] text-slate-400 font-bold block mt-1">{progress}% completed</span>
                                        </div>
                                      </div>

                                      <span className="p-1.5 bg-slate-50 text-slate-400 group-hover:bg-[#24B1B1]/10 group-hover:text-[#24B1B1] rounded-lg transition-all scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100">
                                        <MessageSquare size={12} />
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 mt-4 grid grid-cols-2 text-center">
                              <div>
                                <span className="text-slate-400 block text-[9px] font-black uppercase tracking-widest font-mono">Resources</span>
                                <strong className="text-lg text-[#24B1B1] font-black block mt-0.5">{courseResources.length}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block text-[9px] font-black uppercase tracking-widest font-mono">Seminars</span>
                                <strong className="text-lg text-[#24B1B1] font-black block mt-0.5">{courseSessions.length}</strong>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* ================= RIGHT UTILITY RAIL PANEL (Matches Student Dashboard) ================= */}
      <aside className="w-full lg:w-[340px] border-t lg:border-t-0 lg:border-l border-slate-100 bg-white/75 backdrop-blur-md p-6 space-y-6 flex flex-col">
        
        {/* Real-time notifications component */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
              <Sparkles className="text-[#a855f7]" size={16} />
              <span>{lt.notifications}</span>
            </h3>
            <span className="text-[9px] font-black uppercase bg-[#a855f7]/10 text-[#a855f7] px-2 py-0.5 rounded-full">
              {notifications.filter(n => n.unread).length} New
            </span>
          </div>

          <div className="space-y-3">
            {notifications.map((notif) => (
              <div 
                key={notif.id}
                className={`p-3 rounded-2xl border ${notif.unread ? 'bg-indigo-50/40 border-indigo-100/50' : 'bg-slate-50/50 border-slate-100/50'} flex gap-3 transition-all`}
              >
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${notif.unread ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`} />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-bold text-slate-700 leading-snug break-words">
                    {notif.message}
                  </p>
                  <span className="text-[9px] text-slate-400 font-bold block font-mono">
                    {notif.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule planning panel */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
              <Calendar className="text-emerald-500" size={16} />
              <span>{lt.schedule}</span>
            </h3>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center space-y-2">
            <Clock size={24} className="text-slate-400 mx-auto" />
            <h4 className="text-xs font-extrabold text-slate-700">{lt.upcoming_meetings}</h4>
            <p className="text-[10px] text-slate-400 font-semibold leading-tight px-2">
              {language === 'fr' 
                ? "Vos séances directes avec vos élèves s'affichent automatiquement ici dès planification."
                : "الحصص المجدولة مسبقاً ستظهر في هذا القسم لمتابعة توقيتها وولوجها."
              }
            </p>
          </div>
        </div>

      </aside>

      {/* ================= MODALS & OVERLAYS ================= */}
      <AnimatePresence>
        {/* Schedule Live Session Modal */}
        {showScheduleModal && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Video size={16} className="text-[#24B1B1]" />
                  <span>{lt.modal_schedule_title}</span>
                </h4>
                <button 
                  onClick={() => setShowScheduleModal(false)}
                  className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleScheduleSessionSubmit} className="space-y-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.element_title}</label>
                    <input
                      type="text"
                      value={sessionTitle}
                      onChange={(e) => setSessionTitle(e.target.value)}
                      placeholder="e.g., Live Resolution - Algebre Moyen"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.schedule}</label>
                    <input
                      type="datetime-local"
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Google Meet Link</label>
                    <input
                      type="url"
                      value={sessionMeetLink}
                      onChange={(e) => setSessionMeetLink(e.target.value)}
                      placeholder="https://meet.google.com/abc-defg-hij"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowScheduleModal(false)}
                    className="px-4 py-2 text-slate-500 text-xs rounded-xl hover:bg-slate-100 font-bold transition-all cursor-pointer"
                  >
                    {lt.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    {lt.publish_session}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Add Resource Modal */}
        {showAddResourceModal && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`bg-white rounded-[32px] ${resourceType === 'quiz' ? 'max-w-2xl' : 'max-w-md'} w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[90vh] overflow-y-auto`}
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Upload size={16} className="text-[#24B1B1]" />
                  <span>{resourceType === 'quiz' ? (language === 'fr' ? 'Créer un nouveau Quiz interactif' : 'إنشاء اختبار قصير تفاعلي') : lt.modal_add_resource_title}</span>
                </h4>
                <button 
                  onClick={() => setShowAddResourceModal(false)}
                  className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddResourceSubmit} className="space-y-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.element_title}</label>
                    <input
                      type="text"
                      value={resourceTitle}
                      onChange={(e) => setResourceTitle(e.target.value)}
                      placeholder={resourceType === 'quiz' ? "e.g., Quiz sur les fonctions quadratiques" : "e.g., Algebre Exercices Corriges"}
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.description}</label>
                    <input
                      type="text"
                      value={resourceDescription}
                      onChange={(e) => setResourceDescription(e.target.value)}
                      placeholder="e.g., Revision de la seance"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.resource_type}</label>
                      <select
                        value={resourceType}
                        onChange={(e) => setResourceType(e.target.value as any)}
                        className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      >
                        <option value="lesson">{lt.lesson}</option>
                        <option value="quiz">{lt.quiz}</option>
                        <option value="homework">{lt.homework}</option>
                        <option value="video_record">{lt.video}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.session_number}</label>
                      <input
                        type="number"
                        min="1"
                        value={resourceSessionNum}
                        onChange={(e) => setResourceSessionNum(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                        required
                      />
                    </div>
                  </div>

                  {resourceType !== 'lesson' && (
                    <div>
                      <label className="block text-[10px] font-black text-[#24B1B1] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Sparkles size={11} className="animate-pulse" />
                        <span>{language === 'fr' ? "Lier à une leçon / séance" : 'الربط بدرس / حصة معينة'}</span>
                      </label>
                      <select
                        value={selectedLessonId}
                        onChange={(e) => setSelectedLessonId(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      >
                        <option value="">
                          {language === 'fr' ? 'Matière générale / Sans leçon particulière' : 'مادة عامة / بدون درس محدد'}
                        </option>
                        {courseResources
                          .filter((r) => r.type === 'lesson' || r.title.includes('[Support de Cours]'))
                          .map((lesson) => (
                            <option key={lesson.id} value={lesson.id}>
                              {lesson.title}
                            </option>
                          ))}
                      </select>
                      <p className="text-[9px] text-slate-400 mt-1 font-semibold leading-relaxed">
                        {language === 'fr' 
                          ? "Associez ce document, devoir ou quiz directement à un support de cours (leçon) pour l'organiser." 
                          : "اربط هذا الملف أو الواجب أو الاختبار بدرس معين لتنظيمه بشكل هيكلي متناسق."}
                      </p>
                    </div>
                  )}

                  {resourceType === 'quiz' ? (
                    /* Dynamic Quiz Questions Builder */
                    <div className="space-y-4 pt-2">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5">
                        <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider">
                          {language === 'fr' ? 'Nombre de questions à poser' : 'عدد الأسئلة المطلوب طرحها'}
                        </label>
                        <select
                          value={numQuestions}
                          onChange={(e) => handleNumQuestionsChange(parseInt(e.target.value))}
                          className="w-full p-2.5 border border-slate-200 bg-white text-xs rounded-xl outline-none text-slate-800 font-bold"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map((num) => (
                            <option key={num} value={num}>
                              {num} {language === 'fr' ? (num === 1 ? 'question' : 'questions') : 'أسئلة'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                        {quizQuestions.map((q, qIdx) => (
                          <div key={qIdx} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-150 space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                              <span className="text-[11px] font-black text-[#24B1B1] uppercase tracking-wider">
                                {language === 'fr' ? `Question ${qIdx + 1}` : `السؤال رقم ${qIdx + 1}`}
                              </span>
                            </div>

                            <div>
                              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">
                                {language === 'fr' ? 'Énoncé de la question' : 'نص السؤال'}
                              </label>
                              <input
                                type="text"
                                required
                                value={q.questionText}
                                onChange={(e) => {
                                  const updated = [...quizQuestions];
                                  updated[qIdx].questionText = e.target.value;
                                  setQuizQuestions(updated);
                                }}
                                placeholder={language === 'fr' ? "Entrez la question..." : "أدخل السؤال هنا..."}
                                className="w-full p-2 border border-slate-200 bg-white text-xs rounded-lg outline-none text-slate-800 font-bold"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider">
                                {language === 'fr' ? 'Options de réponse (Cochez la bonne)' : 'خيارات الإجابة (حدد الإجابة الصحيحة)'}
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, optIdx) => (
                                  <div 
                                    key={optIdx} 
                                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all ${
                                      q.correctOptionIndex === optIdx 
                                        ? 'border-emerald-500 bg-emerald-50/30' 
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = [...quizQuestions];
                                        updated[qIdx].correctOptionIndex = optIdx;
                                        setQuizQuestions(updated);
                                      }}
                                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                                        q.correctOptionIndex === optIdx 
                                          ? 'border-emerald-500 bg-emerald-500 text-white' 
                                          : 'border-slate-300 hover:border-emerald-400 bg-white'
                                      }`}
                                    >
                                      {q.correctOptionIndex === optIdx && <Check size={10} strokeWidth={3} />}
                                    </button>
                                    <input
                                      type="text"
                                      required
                                      value={opt}
                                      onChange={(e) => {
                                        const updated = [...quizQuestions];
                                        updated[qIdx].options[optIdx] = e.target.value;
                                        setQuizQuestions(updated);
                                      }}
                                      placeholder={language === 'fr' ? `Option ${optIdx + 1}` : `الخيار ${optIdx + 1}`}
                                      className="bg-transparent border-none outline-none w-full text-xs font-bold text-slate-700"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Drag and Drop File Upload Container */
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Upload File (PDF / MP4 / MP3)</label>
                      <div 
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        className={`
                          border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all
                          ${dragActive ? 'border-[#24B1B1] bg-[#24B1B1]/5' : 'border-slate-200 hover:border-[#24B1B1]'}
                          ${uploadedFileUrl ? 'bg-[#24B1B1]/5 border-[#24B1B1]' : ''}
                        `}
                        onClick={() => document.getElementById(`resource-file-input-modal`)?.click()}
                      >
                        <input
                          id="resource-file-input-modal"
                          type="file"
                          accept=".pdf,.mp3,.mp4,.wav"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                        
                        {uploading ? (
                          <div className="space-y-1 py-1">
                            <div className="w-5 h-5 border-2 border-[#24B1B1] border-t-transparent rounded-full animate-spin mx-auto" />
                            <p className="text-[10px] text-slate-400 font-bold">Uploading to cloud server...</p>
                          </div>
                        ) : uploadedFileUrl ? (
                          <div className="space-y-1">
                            <CheckCircle2 size={18} className="text-[#24B1B1] mx-auto animate-bounce" />
                            <p className="text-[10px] font-extrabold text-[#24B1B1] truncate px-2">{uploadedFileName}</p>
                            <p className="text-[8px] text-slate-400 font-black uppercase">Ready to save</p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <Upload size={18} className="text-slate-400 mx-auto" />
                            <p className="text-[11px] font-extrabold text-slate-700">{lt.drop_file}</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase font-mono">PDF, MP3, MP4</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddResourceModal(false)}
                    className="px-4 py-2 text-slate-500 text-xs rounded-xl hover:bg-slate-100 font-bold transition-all cursor-pointer"
                  >
                    {lt.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    {resourceType === 'quiz' ? (language === 'fr' ? 'Créer le Quiz' : 'تأكيد إنشاء الاختبار') : lt.publish_resource}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Edit Resource Modal */}
        {showEditResourceModal && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-100"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Pencil size={16} className="text-amber-500" />
                  <span>{language === 'fr' ? 'Modifier la Ressource' : 'تعديل المادة التعليمية'}</span>
                </h4>
                <button 
                  onClick={() => {
                    setShowEditResourceModal(false);
                    setEditingResource(null);
                  }}
                  className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleEditResourceSubmit} className="space-y-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.element_title}</label>
                    <input
                      type="text"
                      value={editResourceTitle}
                      onChange={(e) => setEditResourceTitle(e.target.value)}
                      placeholder="e.g., Algebre Exercices Corriges"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{lt.resource_type}</label>
                    <select
                      value={editResourceType}
                      onChange={(e) => setEditResourceType(e.target.value as any)}
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                    >
                      <option value="pdf">PDF</option>
                      <option value="video">Video</option>
                      <option value="audio">Audio</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{language === 'fr' ? 'Lien de la Ressource (URL)' : 'رابط المادة التعليمية (URL)'}</label>
                    <input
                      type="text"
                      value={editResourceUrl}
                      onChange={(e) => setEditResourceUrl(e.target.value)}
                      placeholder="e.g., https://example.com/file.pdf"
                      className="w-full p-2.5 border border-slate-200 focus:border-[#24B1B1] bg-slate-50 focus:bg-white text-xs rounded-xl outline-none transition-all text-slate-800 font-bold"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={() => editingResource && handleDeleteResource(editingResource.id)}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 size={13} />
                    <span>{language === 'fr' ? 'Supprimer' : 'حذف'}</span>
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditResourceModal(false);
                        setEditingResource(null);
                      }}
                      className="px-4 py-2 text-slate-500 text-xs rounded-xl hover:bg-slate-100 font-bold transition-all cursor-pointer"
                    >
                      {lt.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      {language === 'fr' ? 'Enregistrer les modifications' : 'حفظ التعديلات'}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
