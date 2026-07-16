import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  BookOpen, 
  Video, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft,
  ExternalLink, 
  Info, 
  Clock, 
  GraduationCap,
  Search,
  Bell,
  Download,
  Flame,
  Award,
  Crown,
  Compass,
  Zap,
  Globe,
  Plus,
  ArrowUpRight,
  Shield,
  HelpCircle,
  FileText,
  Phone,
  Settings,
  Users,
  Lock,
  ChevronDown,
  MessageSquare,
  Sparkles,
  Library,
  Play,
  Code,
  X,
  AlertTriangle,
  Eye,
  CreditCard
} from 'lucide-react';
import { Course, Enrollment, LiveSession, User } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface StudentDashboardProps {
  user: User;
  activeTab?: string;
  onViewCourse: (courseId: string) => void;
  onViewSessions: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onViewChange?: (view: string) => void;
}

interface ChildData {
  name: string;
  grade: string;
  avatar: string;
  points: number;
  diamonds: number;
  stars: number;
  documents: number;
  engagement: number;
  engagementCategory: 'Low' | 'Steady' | 'Excellent';
  engagementArrow: string;
  engagementChange: string;
  quote: string;
  attendance: string;
  attendanceTrend: string;
  performance: string;
  homework: string;
  badges: {
    rhythmProgress: number;
    rhythmLocked: boolean;
    ignitionProgress: number;
    ignitionLocked: boolean;
  };
}

const EXPLORE_CURRICULUM: Record<string, any> = {
  'support_lessons': {
    title: 'دروس دعم',
    description: 'دروس دعم وتقوية للمناهج المدرسية لمختلف الأطوار والسنوات الدراسية.',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=400',
    subItems: {
      'primary': {
        title: 'الطور الابتدائي',
        description: 'تأسيس وبناء المهارات الأساسية للتعليم الابتدائي للأطفال.',
        image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=400',
        subjects: [
          { name: 'لغة عربية', desc: 'تنمية مهارات القراءة السليمة بلغة الضاد وقواعد الكتابة والتعبير والخط.', image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400' },
          { name: 'رياضيات', desc: 'تطوير مهارات الحساب الذهني الأساسي، والعمليات الرياضية والأشكال بطرق ممتعة.', image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=400' },
          { name: 'إنجليزية', desc: 'مبادئ اللغة الإنجليزية والحروف الأولى للتمكين من التواصل اللغوي المبكر.', image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=400' }
        ]
      },
      'middle': {
        title: 'الطور المتوسط',
        description: 'دروس دعم لتعميق المفاهيم وتنمية التفكير المنطقي والتحليلي للمتوسط.',
        image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=400',
        subjects: [
          { name: 'رياضيات', desc: 'دروس مخصصة في الجبر، الهندسة المستوية، وحل المسائل الرياضية المعقدة.', image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400' },
          { name: 'فيزياء', desc: 'استكشاف القوانين الفيزيائية، الظواهر الكهربائية، وتحولات المادة والطاقة.', image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=400' },
          { name: 'علوم', desc: 'دراسة الخلية، وظائف الأعضاء، العلوم الطبيعية والبيولوجية والبيئية.', image: 'https://images.unsplash.com/photo-1530210120071-aa1d23570a31?auto=format&fit=crop&q=80&w=400' },
          { name: 'فرنسية', desc: 'تحسين مستويات التواصل الشفهي والكتابي، وقواعد اللغة والتعبير بالفرنسية.', image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400' },
          { name: 'إنجليزية', desc: 'توسيع القاموس اللغوي والتمكن من صياغة المحادثات والقواعد الأساسية.', image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400' }
        ]
      },
      'secondary': {
        title: 'الطور الثانوي',
        description: 'تحضير متميز ومنهجي لاجتياز الامتحانات المصيرية وبناء مستقبل جامعي واعد.',
        image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=400',
        subjects: [
          { name: 'تسيير واقتصاد', desc: 'محاضرات مكثفة في المحاسبة المالية، ومبادئ الاقتصاد والتسيير التجاري.', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=400' },
          { name: 'هندسة', desc: 'دراسة أساسيات الهندسة المدنية والميكانيكية والكهربائية مع برمجيات التصميم.', image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400' },
          { name: 'رياضيات', desc: 'تحليل الدوال العددية، الاحتمالات، المتتاليات، والحساب التكاملي والهندسة الفضائية.', image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400' },
          { name: 'فيزياء', desc: 'دراسة الميكانيك، الكهرباء المترددة، التحولات النووية وتطور المجموعات الكيميائية.', image: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=400' },
          { name: 'علوم', desc: 'التنظيم الهرموني، الاتصال العصبي، دراسة الجيولوجيا وعلم الوراثة الجزيئي والخلية.', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&q=80&w=400' },
          { name: 'فرنسية', desc: 'دراسة تحليلية للنصوص الأدبية، وتنمية مهارات التلخيص والنقد والتعبير الكتابي.', image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=400' },
          { name: 'إنجليزية', desc: 'مهارات كتابة المقال الأكاديمي، فهم الاستماع، وفنون المحادثة والتواصل التام.', image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=400' }
        ]
      }
    }
  },
  'languages': {
    title: 'تكوين لغات',
    description: 'برامج تفاعلية حديثة لإتقان اللغات الأجنبية وتحسين مهارات النطق والكتابة المهنية والأكاديمية.',
    image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=400',
    subjects: [
      { name: 'فرنسية', desc: 'دورات تواصل تفاعلية لتطوير التحدث والتعبير باللغة الفرنسية بطلاقة.', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=400' },
      { name: 'إنجليزية', desc: 'مهارات اللغة الإنجليزية العامة والمهنية للتفوق في الدراسة وسوق العمل ومقابلات التوظيف.', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&q=80&w=400' }
    ]
  },
  'specialized': {
    title: 'تكوين متخصص',
    description: 'دورات وشهادات مهنية متخصصة تهدف لتأهيلك بمهارات عملية فورية لسوق العمل.',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400',
    subjects: [
      { name: 'دورة بائع صيدلي', desc: 'شرح الوصفات الطبية، التعرف على المواد الفعالة والأدوية، وفنون المعاملة والتسيير داخل الصيدليات.', image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=400' },
      { name: 'إسعافات أولية', desc: 'تعلم المهارات والخطوات الحيوية لإنقاذ حياة المصابين والتعامل السليم والآمن في حالات الحوادث والطوارئ.', image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&q=80&w=400' }
    ]
  },
  'self_development': {
    title: 'تنمية ذاتية',
    description: 'مهارات تطوير الذات لبناء الشخصية المتزنة وتحقيق التوازن والتفوق الشخصي والمهني.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400',
    subjects: [
      { name: 'تنظيم الوقت', desc: 'استراتيجيات التخطيط وتجاوز الكسل، إدارة المهام بكفاءة لتحقيق توازن مثالي في يومك.', image: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=400' },
      { name: 'الثقة بالنفس', desc: 'بناء التقدير الذاتي العالي، التخلص من القلق الاجتماعي، وتعزيز الحضور والمثابرة.', image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400' },
      { name: 'مهارات التحدث والإلقاء', desc: 'أساليب لغة الجسد ومواجهة رهاب المسرح للتأثير والإقناع وتوصيل الرسالة بثقة تامة.', image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&q=80&w=400' }
    ]
  }
};

export default function StudentDashboard({ 
  user, 
  activeTab = 'dashboard', 
  onViewCourse, 
  onViewSessions, 
  showToast,
  onViewChange
}: StudentDashboardProps) {
  const { language, t, dir } = useLanguage();
  
  // Local Database for children switching - extremely realistic and high-end!
  const childrenDatabase: Record<string, ChildData> = {
    'Belkahla': {
      name: language === 'fr' ? 'Belkacem' : 'بلقاسم',
      grade: language === 'fr' ? '11ème année (1ère)' : 'الصف الحادي عشر',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120',
      points: 0,
      diamonds: 0,
      stars: 0,
      documents: 3,
      engagement: 40,
      engagementCategory: 'Low',
      engagementArrow: '↑',
      engagementChange: '5',
      quote: language === 'fr' ? "L'engagement de Belkacem est actuellement faible. Aidons-le à construire une habitude d'apprentissage régulière en complétant ses devoirs hebdomadaires." : "تفاعل بلقاسم منخفض حالياً. دعنا نساعده في بناء عادة تعلم منتظمة من خلال إكمال الواجبات الأسبوعية والانضمام إلى حلقات الويب المجدولة.",
      attendance: '2/3',
      attendanceTrend: language === 'fr' ? '↑ 16.67% depuis le mois dernier' : '↑ 16.67% من الشهر الماضي',
      performance: '--',
      homework: '0/2',
      badges: {
        rhythmProgress: 10,
        rhythmLocked: true,
        ignitionProgress: 10,
        ignitionLocked: true,
      }
    },
    'Yassine': {
      name: language === 'fr' ? 'Yassine' : 'ياسين',
      grade: language === 'fr' ? '9ème année (3ème)' : 'الصف التاسع',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
      points: 240,
      diamonds: 18,
      stars: 45,
      documents: 12,
      engagement: 88,
      engagementCategory: 'Excellent',
      engagementArrow: '↑',
      engagementChange: '14',
      quote: language === 'fr' ? "Yassine s'en sort très bien ! Continuez cet excellent élan dans les modules de programmation." : "ياسين يبلي بلاءً حسناً! واصل هذا الزخم الرائع في وحدات البرمجة. إنه يشارك بنشاط في الإجابة على الأسئلة في المنتدى.",
      attendance: '12/12',
      attendanceTrend: language === 'fr' ? '↑ 8.33% depuis le mois dernier' : '↑ 8.33% من الشهر الماضي',
      performance: language === 'fr' ? 'Excellent (A)' : 'امتياز (أ)',
      homework: '4/4',
      badges: {
        rhythmProgress: 100,
        rhythmLocked: false,
        ignitionProgress: 100,
        ignitionLocked: false,
      }
    },
    'Lina': {
      name: language === 'fr' ? 'Lina' : 'لينا',
      grade: language === 'fr' ? '6ème année (6ème)' : 'الصف السادس',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
      points: 80,
      diamonds: 5,
      stars: 12,
      documents: 5,
      engagement: 65,
      engagementCategory: 'Steady',
      engagementArrow: '↑',
      engagementChange: '8',
      quote: language === 'fr' ? "Lina montre des progrès stables. Encouragez-la à participer davantage aux présentations." : "تظهر لينا تقدماً مستقراً. حاول حثها على الانضمام إلى المزيد من ندوات التحدث أمام الجمهور لفتح شارات مهارات التقديم الأعلى.",
      attendance: '7/10',
      attendanceTrend: language === 'fr' ? '↑ 12.5% depuis le mois dernier' : '↑ 12.5% من الشهر الماضي',
      performance: language === 'fr' ? 'Très Bien (B+)' : 'جيد جداً (+ب)',
      homework: '3/5',
      badges: {
        rhythmProgress: 50,
        rhythmLocked: true,
        ignitionProgress: 10,
        ignitionLocked: true,
      }
    }
  };

  const [selectedChildKey, setSelectedChildKey] = useState<string>('Yassine');
  const [childDropdownOpen, setChildDropdownOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState<string>('Algorithms');

  // Keep active subject tab matched with the lesson/course of the selected child/user
  useEffect(() => {
    const childPrimarySubject: Record<string, string> = {
      'Belkahla': 'Algorithms',
      'Yassine': 'Algorithms',
      'Lina': 'UIDesign'
    };
    if (childPrimarySubject[selectedChildKey]) {
      setActiveSubject(childPrimarySubject[selectedChildKey]);
    }
  }, [selectedChildKey]);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number>(29); // Mon 29 is selected in image
  const [showReadMoreModal, setShowReadMoreModal] = useState(false);
  const [showTalkExpertModal, setShowTalkExpertModal] = useState(false);
  const [showScheduleSelectorModal, setShowScheduleSelectorModal] = useState(false);
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
  const [scheduleSelectedDate, setScheduleSelectedDate] = useState('');
  const [scheduleSelectedSubject, setScheduleSelectedSubject] = useState('Math');
  const [scheduleSuggestion, setScheduleSuggestion] = useState('morning'); // morning, afternoon, evening, custom
  const [schedulePhoneNumber, setSchedulePhoneNumber] = useState('');
  const [scheduleCustomText, setScheduleCustomText] = useState('');
  const [showChildScheduleDropdown, setShowChildScheduleDropdown] = useState(false);
  const [insightsOrPayments, setInsightsOrPayments] = useState<'insights' | 'payments'>('insights');
  const [explorePath, setExplorePath] = useState<string[]>([]);

  // State for Resource Library
  const [libSearchQuery, setLibSearchQuery] = useState('');
  const [libSelectedType, setLibSelectedType] = useState('all');
  const [libSelectedCourse, setLibSelectedCourse] = useState('all');
  const [libCompletedResourceIds, setLibCompletedResourceIds] = useState<string[]>(['res-1', 'res-4']);

  // Dynamic greetings based on hour of Algiers timezone
  const [greeting, setGreeting] = useState('طاب مساؤك!');
  useEffect(() => {
    const updateGreeting = () => {
      const now = new Date();
      const hour = now.getHours();
      if (hour >= 5 && hour < 12) {
        setGreeting('صباح الخير!');
      } else if (hour >= 12 && hour < 18) {
        setGreeting('مساء الخير!');
      } else {
        setGreeting('طاب مساؤك!');
      }
    };
    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  const [dbResources, setDbResources] = useState<any[]>([]);
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const token = localStorage.getItem('academy_token');
        const res = await fetch('/api/resources', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        });
        if (res.ok) {
          const data = await res.json();
          setDbResources(data);
        }
      } catch (err) {
        console.error('Failed to fetch resources:', err);
      }
    };
    fetchResources();
  }, []);

  const [studentEnrollments, setStudentEnrollments] = useState<any[]>([]);
  const [studentPayments, setStudentPayments] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState<any | null>(null);
  const [payingEnrollment, setPayingEnrollment] = useState<any | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isDraggingProof, setIsDraggingProof] = useState(false);
  const [proofSubmitting, setProofSubmitting] = useState(false);
  const [proofSuccess, setProofSuccess] = useState(false);

  // Interactive Quiz States
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<any | null>(null);
  const [activeQuizAnswers, setActiveQuizAnswers] = useState<number[]>([]);
  const [activeQuizSubmitting, setActiveQuizSubmitting] = useState(false);
  const [activeQuizResult, setActiveQuizResult] = useState<any | null>(null);
  const [activeQuizLoading, setActiveQuizLoading] = useState(false);

  const handleStartQuiz = async (quizId: string) => {
    setActiveQuizLoading(true);
    setShowQuizModal(true);
    setActiveQuiz(null);
    setActiveQuizResult(null);
    setActiveQuizAnswers([]);

    try {
      const token = localStorage.getItem('academy_token');
      // Fetch the specific quiz content from server
      const courseId = selectedCourseForDetail?.id;
      const res = await fetch(`/api/quiz?course_id=${courseId}`, {
        headers: { 'Authorization': token ? `Bearer ${token}` : '' }
      });
      if (res.ok) {
        const quizzes = await res.json();
        const found = quizzes.find((q: any) => q.id === quizId);
        if (found) {
          setActiveQuiz(found);
          // Check if student has already submitted this quiz
          const submission = found.submissions?.find((s: any) => s.studentId === user.id);
          if (submission) {
            setActiveQuizResult({
              alreadySubmitted: true,
              score: submission.score,
              totalQuestions: found.questions.length,
              submissionDate: submission.submittedAt
            });
          } else {
            // Fill answers list with -1 representing unanswered
            setActiveQuizAnswers(new Array(found.questions.length).fill(-1));
          }
        } else {
          showToast('Quiz not found.', 'error');
          setShowQuizModal(false);
        }
      } else {
        showToast('Error loading quiz metadata.', 'error');
        setShowQuizModal(false);
      }
    } catch (err) {
      console.error(err);
      showToast('Network error loading quiz.', 'error');
      setShowQuizModal(false);
    } finally {
      setActiveQuizLoading(false);
    }
  };

  const handleSubmitQuizAnswers = async () => {
    if (!activeQuiz) return;
    
    // Check if any question is left unanswered
    const unansweredIdx = activeQuizAnswers.findIndex(ans => ans === -1);
    if (unansweredIdx !== -1) {
      showToast(
        language === 'fr' 
          ? `Veuillez répondre à toutes les questions avant de soumettre. (Question ${unansweredIdx + 1} manquante)` 
          : `يرجى الإجابة على جميع الأسئلة قبل تقديم الإجابة. (السؤال رقم ${unansweredIdx + 1} لم يُحل بعد)`, 
        'error'
      );
      return;
    }

    setActiveQuizSubmitting(true);
    try {
      const token = localStorage.getItem('academy_token');
      const res = await fetch(`/api/quiz/${activeQuiz.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          answers: activeQuizAnswers
        })
      });

      if (res.ok) {
        const resultData = await res.json();
        setActiveQuizResult({
          score: resultData.score,
          totalQuestions: activeQuiz.questions.length,
          correctAnswers: resultData.score,
          details: activeQuiz.questions.map((q: any, idx: number) => ({
            questionText: q.questionText,
            options: q.options,
            studentAnswerIndex: activeQuizAnswers[idx],
            correctOptionIndex: q.correctOptionIndex,
            isCorrect: activeQuizAnswers[idx] === q.correctOptionIndex
          }))
        });
        showToast(
          language === 'fr' ? 'Quiz soumis avec succès !' : 'تم تسليم الإجابة وتصحيحها بنجاح !',
          'success'
        );
        // Refresh detail course to show updated progress
        if (selectedCourseForDetail) {
          fetchStudentEnrollments();
        }
      } else {
        showToast('Submission failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error submitting quiz answers.', 'error');
    } finally {
      setActiveQuizSubmitting(false);
    }
  };

  const fetchStudentEnrollments = async () => {
    try {
      setLoadingEnrollments(true);
      const token = localStorage.getItem('academy_token');
      
      const [enrollRes, payRes, groupsRes] = await Promise.all([
        fetch('/api/enrollments/all_mine', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        }),
        fetch('/api/payments/mine', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        }),
        fetch('/api/groups', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        })
      ]);

      if (enrollRes.ok) {
        const data = await enrollRes.json();
        setStudentEnrollments(data);
      }

      if (payRes.ok) {
        const payData = await payRes.json();
        setStudentPayments(payData);
      }

      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData);
      }
    } catch (err) {
      console.error('Failed to fetch enrollments, payments and groups:', err);
    } finally {
      setLoadingEnrollments(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('academy_token');
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': token ? `Bearer ${token}` : '' }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchStudentEnrollments();
    fetchNotifications();

    const handleNewNotification = (e: Event) => {
      const customEvent = e as CustomEvent;
      const newNotif = customEvent.detail;
      if (newNotif && newNotif.userId === user.id) {
        setNotifications(prev => [newNotif, ...prev]);
        // Refetch enrollments if this was an approval or rejection to keep UI in sync
        if (newNotif.type === 'enrollment_approved' || newNotif.type === 'payment_approved') {
          fetchStudentEnrollments();
        }
      }
    };

    window.addEventListener('academy_new_notification', handleNewNotification);
    return () => {
      window.removeEventListener('academy_new_notification', handleNewNotification);
    };
  }, [user.id]);

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const token = localStorage.getItem('academy_token');
      await fetch(`/api/notifications/${id}/read`, {
        method: 'POST',
        headers: { 'Authorization': token ? `Bearer ${token}` : '' }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      const token = localStorage.getItem('academy_token');
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Authorization': token ? `Bearer ${token}` : '' }
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofFile || !payingEnrollment) return;

    setProofSubmitting(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(proofFile);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const token = localStorage.getItem('academy_token');
        const res = await fetch('/api/payments/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify({
            enrollment_id: payingEnrollment.id,
            fileData: base64data,
            fileName: proofFile.name
          })
        });

        if (res.ok) {
          showToast(
            language === 'fr' 
              ? 'Preuve de paiement soumise avec succès !' 
              : 'تم إرسال إثبات الدفع بنجاح !', 
            'success'
          );
          setProofSuccess(true);
          setProofFile(null);
          fetchStudentEnrollments();
        } else {
          const errData = await res.json();
          showToast(errData.error || 'Upload failed', 'error');
        }
        setProofSubmitting(false);
      };
    } catch (err) {
      console.error(err);
      showToast('Error uploading proof of payment', 'error');
      setProofSubmitting(false);
    }
  };

  const [nextSession, setNextSession] = useState<LiveSession | null>(null);
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);

  useEffect(() => {
    const fetchNextSession = async () => {
      try {
        const token = localStorage.getItem('academy_token');
        const res = await fetch('/api/courses', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        });
        if (res.ok) {
          const courses: Course[] = await res.json();
          // Filter enrolled courses if the student is enrolled in courses
          const enrolled = courses.filter(c => user.enrolledCourses?.includes(c.id));

          if (enrolled.length > 0) {
            // Fetch detail of each to get sessions list
            const detailsPromises = enrolled.map(c => 
              fetch(`/api/courses/${c.id}`, {
                headers: { 'Authorization': token ? `Bearer ${token}` : '' }
              }).then(r => r.json())
            );
            const detailedCourses = await Promise.all(detailsPromises);

            const allSessions: LiveSession[] = [];
            detailedCourses.forEach(c => {
              if (c.sessions) {
                allSessions.push(...c.sessions);
              }
            });

            // Filter out sessions that ended (e.g. scheduledAt + duration < now)
            const nowTime = Date.now();
            const activeOrFutureSessions = allSessions.filter(s => {
              const scheduledTime = new Date(s.scheduledAt).getTime();
              const durationMs = 60 * 60 * 1000; // default 60 mins duration
              return scheduledTime + durationMs > nowTime;
            });

            // Sort chronologically
            activeOrFutureSessions.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

            if (activeOrFutureSessions.length > 0) {
              setNextSession(activeOrFutureSessions[0]);
              return;
            }
          }

          // Fallback session if no active session in enrolled courses
          const tomorrowAt3PM = new Date();
          tomorrowAt3PM.setDate(tomorrowAt3PM.getDate() + 1);
          tomorrowAt3PM.setHours(15, 0, 0, 0);

          setNextSession({
            id: 'fallback-session',
            courseId: 'all',
            courseTitle: language === 'fr' ? 'Algorithmique & Logique' : 'الخوارزميات والمنطق البرمجي',
            title: language === 'fr' ? 'Session de révision' : 'جلسة مراجعة وحل مشكلات',
            scheduledAt: tomorrowAt3PM.toISOString(),
            meetLink: 'https://meet.google.com/abc-defg-hij',
            teacherId: 'user-teacher-1'
          });
        }
      } catch (err) {
        console.error('Error fetching sessions:', err);
      }
    };

    fetchNextSession();
  }, [user.id, user.enrolledCourses, language]);

  useEffect(() => {
    if (!nextSession) return;

    const updateTimer = () => {
      const now = Date.now();
      const scheduledTime = new Date(nextSession.scheduledAt).getTime();
      const diff = scheduledTime - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [nextSession]);

  // Dynamic header based on activeTab
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: language === 'fr' ? 'Tableau de Bord' : 'الصفحة الرئيسية',
          subtitle: language === 'fr' ? 'Suivez les progrès, les cours et les statistiques de votre enfant' : 'تابع تقدم طفلك الأكاديمي ومساراته الدراسية والتحليلات المتكاملة'
        };
      case 'explore':
        return {
          title: language === 'fr' ? 'Explorer les Parcours' : 'استكشاف المسارات البرمجية',
          subtitle: language === 'fr' ? 'Choisissez le programme idéal pour votre enfant et commencez son apprentissage' : 'اختر المسار الأنسب لطفلك وابدأ رحلة التعلم التقني مع مستشارينا'
        };
      case 'learn':
        return {
          title: language === 'fr' ? 'Cours et Apprentissage' : 'التعليم المستمر والمناهج الحالية',
          subtitle: language === 'fr' ? 'Accédez aux cours en ligne, leçons interactives et devoirs à faire' : 'تابع الكورسات والمواد التعليمية والدروس التفاعلية التي يدرسها الطالب'
        };
      case 'library':
        return {
          title: language === 'fr' ? 'Bibliothèque Numérique' : 'المكتبة الرقمية والمصادر الدراسية',
          subtitle: language === 'fr' ? 'Manuels, fiches de révision, codes d\'exemple et enregistrements vidéo' : 'كتب دراسية، أوراق عمل، شفرات برمجية وفيديوهات مسجلة للحصص المباشرة'
        };
      case 'certificates':
        return {
          title: language === 'fr' ? 'Certificats Obtenus' : 'الشهادات المعتمدة والمكتملة',
          subtitle: language === 'fr' ? 'Visualisez et téléchargez les certificats de réussite officiels de votre enfant' : 'استعرض وحمّل شهادات الإنجاز الممنوحة للطالب في مساراته المختلفة'
        };
      case 'payments':
        return {
          title: language === 'fr' ? 'Factures et Paiements' : 'المدفوعات والفواتير',
          subtitle: language === 'fr' ? 'Consultez l\'historique des transactions, les reçus et les frais en attente.' : 'مراجعة سجل المعاملات، كشوف الحساب، وتفاصيل الرسوم المعلقة.'
        };
      default:
        return {
          title: language === 'fr' ? 'Portail Académique Edrak' : 'بوابة إدراك الأكاديمية',
          subtitle: language === 'fr' ? 'Bâtissez l\'avenir numérique de votre enfant dès aujourd\'hui' : 'لوحة التحكم والوصول للمواد والتحليلات الأكاديمية'
        };
    }
  };

  const headerInfo = getTabTitle();

  const selectedChild = childrenDatabase[selectedChildKey] || childrenDatabase['Belkahla'];

  const handleChildSelect = (key: string) => {
    setSelectedChildKey(key);
    setChildDropdownOpen(false);
    showToast(`Switched view to ${key}'s metrics`, 'success');
  };

  const handleEnrollSubject = async (subjectName: string) => {
    try {
      const token = localStorage.getItem('academy_token');
      const res = await fetch('/api/course-requests', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({
          studentName: selectedChild ? selectedChild.name : user.name,
          studentEmail: user.email,
          courseName: subjectName
        })
      });
      if (res.ok) {
        setShowEnrollmentModal(true);
      } else {
        showToast('فشل في إرسال طلب التسجيل. يرجى المحاولة لاحقاً.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('خطأ في الاتصال بالخادم عند إرسال الطلب.', 'error');
    }
  };

  const handleBack = () => {
    setExplorePath(prev => prev.slice(0, -1));
  };

  // SVG Gauge calculations
  const calculateGaugeStrokeDash = (percentage: number) => {
    // Semi-circle gauge (circumference of 180 degrees)
    // Radius of circle is 50, circumference is 2 * pi * 50 = 314.16
    // Semi-circle is 157.08
    const maxDash = 157;
    const offset = maxDash - (maxDash * percentage) / 100;
    return `${maxDash - offset} ${maxDash}`;
  };

  // Helper colors for engagement categories
  const getCategoryColor = (category: 'Low' | 'Steady' | 'Excellent') => {
    if (category === 'Excellent') return 'text-emerald-500';
    if (category === 'Steady') return 'text-amber-500';
    return 'text-rose-500';
  };

  const getCategoryBg = (category: 'Low' | 'Steady' | 'Excellent') => {
    if (category === 'Excellent') return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    if (category === 'Steady') return 'bg-amber-50 text-amber-700 border-amber-100';
    return 'bg-rose-50 text-rose-700 border-rose-100';
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-screen bg-[#f4f6fc]" dir={dir}>
      
      {/* ----------------- CORE HUB COLUMN ----------------- */}
      <div className="flex-1 p-4 md:p-8 space-y-6 lg:max-w-[calc(100%-340px)]">
        
        {/* Top Centered Title Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-200/60 pb-5 mt-2">
          <div className="space-y-1 text-center sm:text-start">
            <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="text-[#24B1B1] shrink-0" size={24} />
              <span>{headerInfo.title}</span>
            </h1>
            <p className="text-xs font-semibold text-slate-400 max-w-xl">{headerInfo.subtitle}</p>
          </div>

          {/* Real-time Notification Bell Dropdown */}
          <div className="relative z-50">
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="relative p-3 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl shadow-3xs hover:shadow-2xs transition-all duration-150 flex items-center justify-center group cursor-pointer"
              id="notification-bell-btn"
            >
              <Bell className="text-slate-500 group-hover:text-[#24B1B1] transition-colors" size={20} />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-xs animate-bounce border-2 border-white">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>

            {notifDropdownOpen && (
              <div 
                className={`absolute ${dir === 'rtl' ? 'left-0' : 'right-0'} mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100/80 p-4 space-y-3.5 animate-fadeIn z-50`}
                style={{ maxHeight: '420px', overflowY: 'auto' }}
              >
                <div className="flex justify-between items-center border-b border-slate-50 pb-2.5">
                  <h3 className="font-extrabold text-xs text-slate-800">
                    {language === 'fr' ? 'Notifications' : 'الإشعارات الواردة'}
                  </h3>
                  {notifications.filter(n => !n.read).length > 0 && (
                    <button
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[10px] font-bold text-[#24B1B1] hover:underline"
                    >
                      {language === 'fr' ? 'Tout marquer lu' : 'تحديد الكل كمقروء'}
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 space-y-2">
                      <Bell className="text-slate-300 mx-auto opacity-60" size={30} />
                      <p className="text-[10px] text-slate-400 font-bold">
                        {language === 'fr' ? 'Aucune notification pour le moment' : 'لا توجد إشعارات جديدة حالياً'}
                      </p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleMarkNotificationRead(notif.id)}
                        className={`p-3 rounded-xl border text-right transition-all flex gap-3 cursor-pointer ${
                          notif.read
                            ? 'bg-slate-50/50 border-slate-100/60 opacity-70'
                            : 'bg-emerald-50/25 border-emerald-100/60 hover:bg-emerald-50/40'
                        }`}
                      >
                        <div className="flex-1 space-y-1 min-w-0">
                          <p className={`text-[11px] leading-relaxed text-slate-700 text-start ${notif.read ? 'font-medium' : 'font-black'}`}>
                            {notif.message}
                          </p>
                          <span className="text-[9px] text-slate-400 block font-mono text-start">
                            {new Date(notif.createdAt).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'ar-DZ', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${notif.read ? 'bg-transparent' : 'bg-[#24B1B1]'}`} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Render INSIGHTS Tab */}
        {activeTab !== 'payments' && (
          <>
            {/* Render DIFFERENT modules depending on Sidebar Navigation state */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                
                {/* 1. MAIN COGNITIVE SKY BLUE CHILD CONTAINER CARD */}
                <div className="bg-[#007979] rounded-[32px] overflow-hidden shadow-md relative transition-all">
                  
                  {/* Decorative curved grid overlay */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-80 pointer-events-none" />
                  
                  {/* Top Sky-Blue Header area */}
                  <div className="p-6 md:p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    
                    {/* Left: Avatar & Name ONLY */}
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={selectedChild.avatar} 
                          alt={selectedChild.name} 
                          className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 border-2 border-[#24B1B1] rounded-full animate-pulse" />
                      </div>
                      
                      <div className="space-y-1">
                        <h2 className="text-2xl font-extrabold tracking-tight font-sans leading-none">
                          {selectedChild.name}
                        </h2>
                      </div>
                    </div>

                    {/* Center: Live Next Course Countdown */}
                    {nextSession && timeLeft && (
                      <div className="bg-slate-950/20 hover:bg-slate-950/25 border border-white/15 p-3 rounded-2xl flex flex-col md:flex-row items-center gap-4 text-center md:text-right max-w-full md:max-w-md w-full md:w-auto relative z-20 shadow-inner">
                        <div className="flex flex-col space-y-1 justify-center">
                          <div className="flex items-center justify-center md:justify-end gap-1.5">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-orange-50 font-sans">
                              {language === 'fr' ? 'PROCHAIN COURS DIRECT' : 'الحصة المباشرة القادمة'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-white max-w-[180px] truncate leading-tight" title={nextSession.courseTitle}>
                            {nextSession.courseTitle}
                          </div>
                        </div>

                        {/* Visual Timer Grid */}
                        <div className="flex items-center gap-1.5 font-mono text-white text-sm font-black">
                          {/* Days */}
                          <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2 py-1 min-w-[32px]">
                            <span className="leading-none text-xs">{String(timeLeft.days).padStart(2, '0')}</span>
                            <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                              {language === 'fr' ? 'j' : 'يو'}
                            </span>
                          </div>
                          
                          <span className="text-white/40 animate-pulse text-xs">:</span>

                          {/* Hours */}
                          <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2 py-1 min-w-[32px]">
                            <span className="leading-none text-xs">{String(timeLeft.hours).padStart(2, '0')}</span>
                            <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                              {language === 'fr' ? 'h' : 'سا'}
                            </span>
                          </div>
                          
                          <span className="text-white/40 animate-pulse text-xs">:</span>

                          {/* Minutes */}
                          <div className="flex flex-col items-center bg-slate-900/50 rounded-xl px-2 py-1 min-w-[32px]">
                            <span className="leading-none text-xs">{String(timeLeft.minutes).padStart(2, '0')}</span>
                            <span className="text-[7px] text-orange-100/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                              {language === 'fr' ? 'm' : 'دق'}
                            </span>
                          </div>

                          <span className="text-white/40 animate-pulse text-xs">:</span>

                          {/* Seconds */}
                          <div className="flex flex-col items-center bg-rose-500/25 border border-rose-400/20 rounded-xl px-2 py-1 min-w-[32px] text-rose-200">
                            <span className="leading-none text-xs">{String(timeLeft.seconds).padStart(2, '0')}</span>
                            <span className="text-[7px] text-rose-300/80 uppercase font-bold tracking-wider mt-0.5 leading-none">
                              {language === 'fr' ? 's' : 'ثا'}
                            </span>
                          </div>
                        </div>

                        {/* CTA / Action */}
                        <div className="shrink-0">
                          {timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0 ? (
                            <a
                              href={nextSession.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all shadow-md animate-pulse cursor-pointer"
                            >
                              <ExternalLink size={10} />
                              <span>{language === 'fr' ? 'Rejoindre' : 'انضم الآن'}</span>
                            </a>
                          ) : (
                            <button
                              onClick={onViewSessions}
                              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-[10px] px-3 py-2 rounded-xl transition-all"
                            >
                              {language === 'fr' ? 'Calendrier' : 'الجدول'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Right: Custom Active Child Indicator (No dropdown for single user) */}
                    <div className="relative self-stretch md:self-auto flex items-center">
                      <div className="bg-white/10 border border-white/20 px-4 py-2 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-white shadow-2xs">
                        <img 
                          src={selectedChild.avatar} 
                          alt="" 
                          className="w-5 h-5 rounded-full object-cover border border-white/20" 
                        />
                        <span>{language === 'fr' ? 'Élève : ' : 'الطالب: '}{selectedChild.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Overlapping Coding Tab Selector Overlay */}
                  <div className="px-6 md:px-8 relative z-10 flex gap-1">
                    {[
                      { id: 'Algorithms', label: language === 'fr' ? 'Algorithmes' : 'الخوارزميات والمنطق', icon: Zap, color: 'text-amber-300' },
                      { id: 'UIDesign', label: language === 'fr' ? 'Design d\'interfaces' : 'تصميم واجهات المستخدم', icon: BookOpen, color: 'text-rose-300' }
                    ].map((subj) => (
                      <button
                        key={subj.id}
                        onClick={() => {
                          setActiveSubject(subj.id);
                          showToast(language === 'fr' ? `Statistiques de ${subj.label} pour ${selectedChild.name}` : `عرض إحصائيات ${subj.label} لـ ${selectedChild.name}`, 'info');
                        }}
                        className={`px-5 py-2 text-xs font-extrabold rounded-t-2xl transition-all flex items-center gap-1.5 ${
                          activeSubject === subj.id
                            ? 'bg-white text-slate-800 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]'
                            : 'bg-white/10 text-white hover:bg-white/15'
                        }`}
                      >
                        <subj.icon size={13} className={subj.color} />
                        <span>{subj.label}</span>
                      </button>
                    ))}
                </div>

                  {/* 2. WHITE CARD BODY WITH STATISTICS */}
                  <div className="bg-white rounded-b-[32px] p-6 md:p-8 relative z-10 border-t border-slate-50 shadow-sm space-y-6">
                    
                    {/* Greeting & Date selector */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="text-xl font-extrabold text-slate-900 leading-none">
                          مرحباً يوسف،
                        </h3>
                        <p className="text-xs text-slate-400 font-bold mt-1.5">
                          دعنا نراجع كيف يسير تقدم {selectedChild.name} مع أكاديمية إدراك!
                        </p>
                      </div>
                      
                      {/* Month dropdown selector */}
                      <div className="relative">
                        <button className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2 text-xs font-bold text-slate-600 flex items-center gap-2">
                          <span>سبتمبر ٢٠٢٥</span>
                          <ChevronDown size={12} className="text-slate-400" />
                        </button>
                      </div>
                    </div>

                    {/* Progress grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      
                      {/* Left: Overall Engagement Semi-circular Arc */}
                      <div className="bg-slate-50/50 rounded-[24px] border border-slate-100/60 p-6 flex flex-col justify-between relative space-y-4">
                        
                        {/* Header of Engagement widget */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-extrabold text-slate-800">التفاعل الإجمالي</span>
                            <div className="group relative">
                              <Info size={12} className="text-slate-400 cursor-pointer" />
                              <div className="absolute hidden group-hover:block bottom-6 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-[9px] font-medium p-2 rounded-xl w-44 z-50 shadow-lg leading-normal">
                                الحساب الإجمالي للحصص المكتملة، متوسط الدرجات، والواجبات المرسلة.
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Beautiful Gauged Arc Chart inside */}
                        <div className="flex flex-col items-center justify-center py-4 relative">
                          <svg className="w-40 h-24" viewBox="0 0 120 70">
                            {/* Background Gray Arc */}
                            <path 
                              d="M 10 60 A 50 50 0 0 1 110 60" 
                              fill="none" 
                              stroke="#e2e8f0" 
                              strokeWidth="10" 
                              strokeLinecap="round" 
                            />
                            
                            {/* Colored Arc matching Child progress */}
                            <path 
                              d="M 10 60 A 50 50 0 0 1 110 60" 
                              fill="none" 
                              stroke={selectedChild.engagementCategory === 'Excellent' ? '#10b981' : selectedChild.engagementCategory === 'Steady' ? '#f59e0b' : '#ef4444'} 
                              strokeWidth="10" 
                              strokeLinecap="round" 
                              strokeDasharray={calculateGaugeStrokeDash(selectedChild.engagement)}
                            />

                            {/* Pointer cursor on the Arc */}
                            <circle 
                              cx="60" 
                              cy="60" 
                              r="2" 
                              fill="#475569" 
                            />
                          </svg>

                          {/* Stat indicators in the center */}
                          <div className="absolute bottom-3 flex flex-col items-center">
                            <span className="text-emerald-500 text-[11px] font-extrabold flex items-center gap-0.5 leading-none mb-1">
                              {selectedChild.engagementArrow} {selectedChild.engagementChange}
                            </span>
                            <span className="text-2xl font-black text-slate-800 leading-none">
                              {selectedChild.engagement}%
                            </span>
                            <span className={`text-[10px] font-black mt-1 uppercase tracking-wider px-2 py-0.5 rounded-full border ${getCategoryBg(selectedChild.engagementCategory)}`}>
                              {selectedChild.engagementCategory === 'Excellent' ? 'ممتاز' : selectedChild.engagementCategory === 'Steady' ? 'مستقر' : 'منخفض'}
                            </span>
                          </div>
                        </div>

                        {/* Quotation text below */}
                        <div className="bg-white rounded-2xl border border-slate-100/80 p-4 relative shadow-3xs text-right">
                          {/* Giant decorative quotation marks */}
                          <span className="absolute top-1 left-2 text-[#5a33e3]/10 text-4xl font-serif leading-none select-none">“</span>
                          <p className="text-xs text-slate-500 leading-relaxed ps-4 pe-2">
                            {selectedChild.quote}
                          </p>
                          <button 
                            onClick={() => setShowReadMoreModal(true)}
                            className="text-[#5a33e3] hover:underline text-[10px] font-black ps-4 block mt-2"
                          >
                            اقرأ المزيد
                          </button>
                        </div>
                      </div>

                      {/* Right: Dynamic List Items (Attendance, Performance, Homework) */}
                      <div className="space-y-4 flex flex-col justify-between">
                        
                        {/* Attendance Card */}
                        <div className="bg-slate-50/50 rounded-[24px] border border-slate-100/60 p-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-2xl text-rose-500">
                              <Users size={18} />
                            </div>
                            <div className="min-w-0 text-right">
                              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">الحضور والغياب</span>
                              <span className="text-xl font-black text-slate-800 block leading-none mt-1">{selectedChild.attendance}</span>
                            </div>
                          </div>
                          <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[9px] font-black px-2.5 py-1 rounded-full">
                            {selectedChild.attendanceTrend}
                          </span>
                        </div>

                        {/* Homework Completion Card */}
                        <div className="bg-slate-50/50 rounded-[24px] border border-slate-100/60 p-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="p-3.5 bg-amber-50 border border-amber-100 rounded-2xl text-amber-500">
                              <Award size={18} />
                            </div>
                            <div className="min-w-0 text-right">
                              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">إكمال الواجبات والاختبارات</span>
                              <span className="text-xl font-black text-slate-800 block leading-none mt-1">{selectedChild.homework}</span>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold text-slate-400">مُسلّم في سبتمبر</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. SOLID LIGHT PURPLE FOOTER CARD BANNER */}
                  <div className="bg-[#f3e8ff] px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-purple-100">
                    <p className="text-xs font-bold text-indigo-950/80 text-center sm:text-right">
                      أطلق العنان لكامل إمكانيات {selectedChild.name} التعليمية مع مسارات برمجة مخصصة!
                    </p>
                    <button 
                      onClick={() => setShowTalkExpertModal(true)}
                      className="text-[#5a33e3] hover:bg-white bg-white/70 border border-purple-200/50 text-[11px] font-black px-4 py-2 rounded-2xl flex items-center gap-2.5 transition-all shadow-3xs"
                    >
                      <Phone size={12} className="animate-pulse" />
                      <span>تحدث مع مستشار أكاديمي</span>
                    </button>
                  </div>
                </div>

                {/* 1.5 STUDY GROUPS SECTIONS */}
                {(() => {
                  const myGroups = groups.filter(g => g.studentIds?.includes(user.id));
                  if (myGroups.length === 0) return null;

                  return (
                    <div className="bg-white rounded-[32px] p-6 md:p-8 border border-slate-100 shadow-3xs space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-50 justify-end" dir="rtl">
                        <Users size={20} className="text-[#24B1B1]" />
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                          {language === 'fr' ? 'Mes Groupes d\'Étude' : 'مجموعاتي الدراسية ومواعيد الحصص'}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {myGroups.map((group: any) => (
                          <div key={group.id} className="bg-slate-50/70 border border-slate-100 hover:border-[#24B1B1]/30 transition-all rounded-2xl p-4 flex flex-col justify-between gap-3 text-right">
                            <div className="space-y-1">
                              <span className="text-[10px] font-black text-[#24B1B1] bg-[#24B1B1]/10 px-2 py-0.5 rounded-full inline-block">
                                {language === 'fr' ? (group.course?.title_fr || group.course?.title || 'Soutien') : (group.course?.title || group.course?.title_fr || 'كورس دعم')}
                              </span>
                              <h4 className="text-sm font-black text-slate-800">{group.name}</h4>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white/80 p-2 rounded-xl border border-slate-50 justify-end">
                              <span>{group.timing}</span>
                              <Clock size={14} className="text-[#24B1B1]" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

              </div>
            )}

            {/* explore tab page layout */}
            {activeTab === 'explore' && (() => {
              // Determine current level and titles
              let currentTitle = 'استكشاف المناهج الدراسية المستقبلية';
              let currentDesc = 'تصفح وسجل في البرامج التعليمية المتقدمة لجميع المستويات في شتى التخصصات واللغات.';
              
              if (explorePath.length === 1) {
                const cat = EXPLORE_CURRICULUM[explorePath[0]];
                if (cat) {
                  currentTitle = cat.title;
                  currentDesc = cat.description || '';
                }
              } else if (explorePath.length === 2) {
                const grandparent = EXPLORE_CURRICULUM[explorePath[0]];
                const cat = grandparent?.subItems?.[explorePath[1]];
                if (cat) {
                  currentTitle = cat.title;
                  currentDesc = cat.description || '';
                }
              }

              return (
                <div className="space-y-6 text-right">
                  <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs">
                    
                    {/* BREADCRUMBS & BACK BUTTON */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center border-b border-slate-100 pb-5 mb-6">
                      
                      {/* Breadcrumbs (aligned to right in RTL) */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold flex-row-reverse order-1 sm:order-2">
                        <span 
                          className={`cursor-pointer hover:text-[#5a33e3] transition-colors ${explorePath.length === 0 ? 'text-slate-800 font-black' : ''}`}
                          onClick={() => setExplorePath([])}
                        >
                          استكشاف المناهج
                        </span>
                        {explorePath.map((pathKey, index) => {
                          let title = '';
                          if (index === 0) {
                            title = EXPLORE_CURRICULUM[pathKey]?.title || pathKey;
                          } else if (index === 1) {
                            const parentKey = explorePath[0];
                            title = EXPLORE_CURRICULUM[parentKey]?.subItems?.[pathKey]?.title || pathKey;
                          }
                          return (
                            <React.Fragment key={pathKey}>
                              <span className="text-slate-300">/</span>
                              <span 
                                className={`cursor-pointer hover:text-[#5a33e3] transition-colors ${index === explorePath.length - 1 ? 'text-slate-800 font-black' : ''}`}
                                onClick={() => setExplorePath(explorePath.slice(0, index + 1))}
                              >
                                {title}
                              </span>
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Back button */}
                      {explorePath.length > 0 ? (
                        <button
                          onClick={handleBack}
                          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#5a33e3]/5 text-[#5a33e3] hover:bg-[#5a33e3]/10 font-black rounded-2xl text-xs transition-all border border-[#5a33e3]/10 order-2 sm:order-1"
                        >
                          <ChevronRight size={14} className="transform scale-x-[-1]" />
                          <span>رجوع للخلف</span>
                        </button>
                      ) : (
                        <div className="order-2 sm:order-1 hidden sm:block" />
                      )}
                    </div>

                    <div className="mb-8 text-right">
                      <h2 className="text-xl font-black text-slate-800 mb-2">{currentTitle}</h2>
                      <p className="text-xs text-slate-500 max-w-2xl ml-auto">{currentDesc}</p>
                    </div>
                    
                    {/* GRID DISPLAY */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* LEVEL 0: Top Main Categories */}
                      {explorePath.length === 0 && Object.keys(EXPLORE_CURRICULUM).map(key => {
                        const item = EXPLORE_CURRICULUM[key];
                        return (
                          <div 
                            key={key}
                            onClick={() => setExplorePath([key])}
                            className="group bg-slate-50/50 border border-slate-100 rounded-3xl overflow-hidden cursor-pointer hover:shadow-xs transition-all duration-300 flex flex-col h-full hover:border-[#5a33e3]/30"
                          >
                            <div className="relative aspect-square sm:aspect-video md:aspect-square lg:aspect-video xl:aspect-square overflow-hidden bg-slate-100">
                              <img 
                                src={item.image} 
                                alt={item.title} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                              <span className="absolute bottom-3 right-3 text-[10px] bg-[#5a33e3] text-white font-black px-2.5 py-1 rounded-full shadow-2xs backdrop-blur-xs">
                                تصفح القسم
                              </span>
                            </div>
                            
                            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                              <div className="space-y-1.5 text-right">
                                <h3 className="font-extrabold text-slate-800 text-sm group-hover:text-[#5a33e3] transition-colors">{item.title}</h3>
                                <p className="text-[11px] text-slate-400 leading-relaxed h-14 overflow-hidden text-ellipsis">{item.description}</p>
                              </div>
                              <div className="flex items-center justify-end text-xs font-bold text-[#5a33e3] group-hover:gap-2 transition-all">
                                <span>عرض الفروع</span>
                                <ChevronLeft size={14} className="transform rotate-180 mr-1 group-hover:mr-2 transition-all" />
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* LEVEL 1: Sub-Items or Leaf Subjects */}
                      {explorePath.length === 1 && (() => {
                        const cat = EXPLORE_CURRICULUM[explorePath[0]];
                        
                        // Scenario 1: Category has further nested Sub-Items (e.g., support_lessons has primary, middle, secondary)
                        if (cat?.subItems) {
                          return Object.keys(cat.subItems).map(subKey => {
                            const subItem = cat.subItems[subKey];
                            return (
                              <div 
                                key={subKey}
                                onClick={() => setExplorePath([explorePath[0], subKey])}
                                className="group bg-slate-50/50 border border-slate-100 rounded-3xl overflow-hidden cursor-pointer hover:shadow-xs transition-all duration-300 flex flex-col h-full hover:border-[#5a33e3]/30"
                              >
                                <div className="relative aspect-square sm:aspect-video md:aspect-square lg:aspect-video xl:aspect-square overflow-hidden bg-slate-100">
                                  <img 
                                    src={subItem.image} 
                                    alt={subItem.title} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                                  <span className="absolute bottom-3 right-3 text-[10px] bg-slate-900 text-white font-black px-2.5 py-1 rounded-full shadow-2xs backdrop-blur-xs">
                                    المستوى الدراسي
                                  </span>
                                </div>
                                
                                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                                  <div className="space-y-1.5 text-right">
                                    <h3 className="font-extrabold text-slate-800 text-sm group-hover:text-[#5a33e3] transition-colors">{subItem.title}</h3>
                                    <p className="text-[11px] text-slate-400 leading-relaxed h-14 overflow-hidden text-ellipsis">{subItem.description}</p>
                                  </div>
                                  <div className="flex items-center justify-end text-xs font-bold text-[#5a33e3] group-hover:gap-2 transition-all">
                                    <span>عرض المواد</span>
                                    <ChevronLeft size={14} className="transform rotate-180 mr-1 group-hover:mr-2 transition-all" />
                                  </div>
                                </div>
                              </div>
                            );
                          });
                        }

                        // Scenario 2: Category has direct Subject list (e.g., languages, specialized, self-development)
                        if (cat?.subjects) {
                          return cat.subjects.map((subject: any, sIdx: number) => (
                            <div 
                              key={sIdx}
                              className="group bg-white border border-slate-100 rounded-3xl overflow-hidden hover:shadow-xs transition-all duration-300 flex flex-col h-full hover:border-emerald-500/20"
                            >
                              <div className="relative aspect-square sm:aspect-video md:aspect-square lg:aspect-video xl:aspect-square overflow-hidden bg-slate-100">
                                <img 
                                  src={subject.image} 
                                  alt={subject.name} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                                <span className="absolute bottom-3 right-3 text-[10px] bg-emerald-50 text-emerald-700 font-black px-2.5 py-1 rounded-full border border-emerald-100">
                                  متاح للتسجيل
                                </span>
                              </div>
                              
                              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-1.5 text-right">
                                  <h3 className="font-extrabold text-slate-800 text-sm group-hover:text-[#5a33e3] transition-colors">{subject.name}</h3>
                                  <p className="text-[11px] text-slate-400 leading-relaxed h-14 overflow-hidden text-ellipsis">{subject.desc}</p>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-100 pt-3 flex-row-reverse">
                                  <button 
                                    onClick={() => handleEnrollSubject(subject.name)}
                                    className="px-4 py-2.5 bg-[#5a33e3] hover:bg-indigo-700 text-white font-black rounded-xl text-xs transition-all shadow-3xs"
                                  >
                                    سجل الآن
                                  </button>
                                  <span className="text-[10px] text-slate-400 font-bold">بإشراف مستشار</span>
                                </div>
                              </div>
                            </div>
                          ));
                        }

                        return null;
                      })()}

                      {/* LEVEL 2: Nested Subjects for support lessons (Primary, Middle, Secondary) */}
                      {explorePath.length === 2 && (() => {
                        const grandparent = EXPLORE_CURRICULUM[explorePath[0]];
                        const cat = grandparent?.subItems?.[explorePath[1]];
                        
                        if (cat?.subjects) {
                          return cat.subjects.map((subject: any, sIdx: number) => (
                            <div 
                              key={sIdx}
                              className="group bg-white border border-slate-100 rounded-3xl overflow-hidden hover:shadow-xs transition-all duration-300 flex flex-col h-full hover:border-emerald-500/20"
                            >
                              <div className="relative aspect-square sm:aspect-video md:aspect-square lg:aspect-video xl:aspect-square overflow-hidden bg-slate-100">
                                <img 
                                  src={subject.image} 
                                  alt={subject.name} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                                <span className="absolute bottom-3 right-3 text-[10px] bg-emerald-50 text-emerald-700 font-black px-2.5 py-1 rounded-full border border-emerald-100">
                                  متاح للتسجيل
                                </span>
                              </div>
                              
                              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                <div className="space-y-1.5 text-right">
                                  <h3 className="font-extrabold text-slate-800 text-sm group-hover:text-[#5a33e3] transition-colors">{subject.name}</h3>
                                  <p className="text-[11px] text-slate-400 leading-relaxed h-14 overflow-hidden text-ellipsis">{subject.desc}</p>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-100 pt-3 flex-row-reverse">
                                  <button 
                                    onClick={() => handleEnrollSubject(subject.name)}
                                    className="px-4 py-2.5 bg-[#5a33e3] hover:bg-indigo-700 text-white font-black rounded-xl text-xs transition-all shadow-3xs"
                                  >
                                    سجل الآن
                                  </button>
                                  <span className="text-[10px] text-slate-400 font-bold">بإشراف مستشار</span>
                                </div>
                              </div>
                            </div>
                          ));
                        }

                        return null;
                      })()}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* library tab page layout */}
            {activeTab === 'library' && (() => {
              const staticResources = [
                {
                  id: 'res-1',
                  title: 'دليل المبتدئين الشامل في تحليل تعقيد الوقت (Big O Notation)',
                  courseTitle: 'مقدمة في الخوارزميات والمنطق البرمجي',
                  courseId: 'algos',
                  type: 'pdf',
                  typeName: 'مستند PDF',
                  size: '3.4 MB',
                  description: 'كتيب تفاعلي لتبسيط شرح الـ Big O وقواعد حساب الزمن المستغرق والذاكرة لتنفيذ الكود.'
                },
                {
                  id: 'res-2',
                  title: 'تسجيل الحصة التفاعلية: تفكيك خوارزمية البحث الثنائي (Binary Search)',
                  courseTitle: 'مقدمة في الخوارزميات والمنطق البرمجي',
                  courseId: 'algos',
                  type: 'video',
                  typeName: 'فيديو مسجل',
                  size: '42 دقيقة',
                  description: 'فيديو تطبيقي تفاعلي مسجل يشرح آلية تقسيم مصفوفات البحث للوصول للعناصر بأقصى سرعة.'
                },
                {
                  id: 'res-3',
                  title: 'كود عملي بلغة بايثون: تطبيق وترتيب خوارزمية الفقاعة السريعة',
                  courseTitle: 'مقدمة في الخوارزميات والمنطق البرمجي',
                  courseId: 'algos',
                  type: 'code',
                  typeName: 'أكواد برمجية',
                  size: '120 سطر كود',
                  description: 'قوالب برمجية وشروحات تفصيلية لكود خوارزمية Bubble Sort مع مقارنات لسرعة التنفيذ.'
                },
                {
                  id: 'res-4',
                  title: 'كراسة التدريبات المنزلية التطبيقية وأسئلة الفهم - الوحدة الأولى والثانية',
                  courseTitle: 'مقدمة في الخوارزميات والمنطق البرمجي',
                  courseId: 'algos',
                  type: 'worksheet',
                  typeName: 'ورقة عمل',
                  size: '1.2 MB',
                  description: 'تمارين داعمة وحالات دراسة عملية يقوم الطالب بحلها منفرداً لاكتساب الثقة.'
                },
                {
                  id: 'res-5',
                  title: 'ملخص شامل: تراكيب البيانات الخطية والخرائط الذهنية',
                  courseTitle: 'مقدمة في الخوارزميات والمنطق البرمجي',
                  courseId: 'algos',
                  type: 'pdf',
                  typeName: 'مستند PDF',
                  size: '2.1 MB',
                  description: 'شيت مخلص وسريع يحتوي على خرائط ذهنية توضح الفروق الأساسية بين المصفوفات والقوائم المترابطة.'
                },
                {
                  id: 'res-6',
                  title: 'كتاب المبادئ الثمانية لتصميم واجهات مستخدم متجاوبة وجمالية (UI/UX)',
                  courseTitle: 'بنية وتصميم واجهات المستخدم الجمالية',
                  courseId: 'ui',
                  type: 'pdf',
                  typeName: 'مستند PDF',
                  size: '5.8 MB',
                  description: 'دليل شامل يشرح معايير التباين، المسافات السلبية، واختيار الخطوط والألوان في المواقع.'
                },
                {
                  id: 'res-7',
                  title: 'الفيديو التطبيقي: بناء صفحة بورتفوليو تفاعلية باستخدام CSS Grid & Flexbox',
                  courseTitle: 'بنية وتصميم واجهات المستخدم الجمالية',
                  courseId: 'ui',
                  type: 'video',
                  typeName: 'فيديو مسجل',
                  size: '35 دقيقة',
                  description: 'ورشة عمل خطوة بخطوة لبناء وتنسيق واجهات مستجيبة تعمل بمرونة على الجوال والكمبيوتر.'
                },
                {
                  id: 'res-8',
                  title: 'قالب كود تجريبي: تصميم قائمة جانبية أنيقة مع تأثيرات انتقالية ممتازة',
                  courseTitle: 'بنية وتصميم واجهات المستخدم الجمالية',
                  courseId: 'ui',
                  type: 'code',
                  typeName: 'أكواد برمجية',
                  size: '250 سطر كود',
                  description: 'أكواد HTML/CSS جاهزة ومنسقة بالكامل لإنشاء شريط جانبي متجاوب يتناسب مع الهواتف الذكية.'
                }
              ];

              const libraryResources = [
                ...dbResources.map((res: any) => ({
                  id: res.id,
                  title: res.title,
                  courseTitle: res.courseName || (language === 'fr' ? 'Soutien Scolaire' : 'دروس دعم وتقوية'),
                  courseId: 'all',
                  type: res.type || 'pdf',
                  typeName: res.type === 'video' ? (language === 'fr' ? 'Vidéo enregistrée' : 'فيديو مسجل') : (language === 'fr' ? 'Document PDF' : 'مستند PDF'),
                  size: res.size || '1.8 MB',
                  description: res.description || ''
                })),
                ...staticResources
              ];

              // Filtering logic
              const filteredResources = libraryResources.filter(res => {
                const matchesSearch = res.title.toLowerCase().includes(libSearchQuery.toLowerCase()) || 
                                      res.description.toLowerCase().includes(libSearchQuery.toLowerCase());
                const matchesType = libSelectedType === 'all' || res.type === libSelectedType;
                const matchesCourse = libSelectedCourse === 'all' || res.courseId === libSelectedCourse;
                return matchesSearch && matchesType && matchesCourse;
              });

              const totalCompleted = libraryResources.filter(r => libCompletedResourceIds.includes(r.id)).length;
              const percentCompleted = Math.round((totalCompleted / libraryResources.length) * 100);

              const toggleResourceComplete = (id: string, title: string) => {
                if (libCompletedResourceIds.includes(id)) {
                  setLibCompletedResourceIds(prev => prev.filter(item => item !== id));
                  showToast(`تم إلغاء تحديد "${title}" كمقروء`, 'info');
                } else {
                  setLibCompletedResourceIds(prev => [...prev, id]);
                  showToast(`أحسنت! تم إكمال ودراسة "${title}"`, 'success');
                }
              };

              return (
                <div className="space-y-6 text-right" id="digital-library-section">
                  {/* Premium Library Intro Card */}
                  <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl -z-10 pointer-events-none" />
                    
                    <div className="flex flex-col md:flex-row-reverse justify-between items-start md:items-center gap-6">
                      <div className="flex items-center gap-4 flex-row-reverse">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#5a33e3] shrink-0">
                          <Library size={24} />
                        </div>
                        <div className="space-y-1">
                          <h2 className="text-lg font-extrabold text-slate-800">المكتبة والمصادر الرقمية</h2>
                          <p className="text-xs text-slate-500">مستندات دراسية، تسجيلات الفيديو والأكواد الخاصة بالكورسات المسجلة لـ {selectedChild.name}.</p>
                        </div>
                      </div>

                      {/* Reading Progress Gauge */}
                      <div className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl flex items-center gap-3 flex-row-reverse shrink-0 w-full md:w-auto">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 font-bold">نسبة إنجاز الموارد</div>
                          <div className="text-xs font-black text-slate-700">{totalCompleted} من {libraryResources.length} مصادر مدروسة</div>
                        </div>
                        <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="22" cy="22" r="18" stroke="#f1f5f9" strokeWidth="3" fill="transparent" />
                            <circle cx="22" cy="22" r="18" stroke="#5a33e3" strokeWidth="3" fill="transparent"
                              strokeDasharray={`${2 * Math.PI * 18}`}
                              strokeDashoffset={`${2 * Math.PI * 18 * (1 - percentCompleted / 100)}`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute text-[9px] font-black font-mono text-[#5a33e3]">{percentCompleted}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Search, Filter & Controls Bar */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Search Field */}
                    <div className="lg:col-span-5 relative">
                      <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        value={libSearchQuery}
                        onChange={(e) => setLibSearchQuery(e.target.value)}
                        placeholder="ابحث باسم المورد الدراسي أو الشرح..." 
                        className="w-full pl-4 pr-11 py-3 bg-white border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-hidden focus:border-[#5a33e3] transition-all shadow-3xs text-right"
                      />
                    </div>

                    {/* Course Filter Dropdown */}
                    <div className="lg:col-span-4 relative">
                      <select
                        value={libSelectedCourse}
                        onChange={(e) => setLibSelectedCourse(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 focus:outline-hidden focus:border-[#5a33e3] transition-all shadow-3xs appearance-none text-right pr-4 pl-10"
                      >
                        <option value="all">جميع الكورسات المسجلة</option>
                        <option value="algos">مقدمة في الخوارزميات والمنطق البرمجي</option>
                        <option value="ui">بنية وتصميم واجهات المستخدم الجمالية</option>
                      </select>
                      <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>

                    {/* Quick Stats Pill */}
                    <div className="lg:col-span-3 bg-slate-100 border border-slate-200/50 rounded-2xl px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-600">
                      <span className="font-mono text-xs font-extrabold text-[#5a33e3]">{filteredResources.length}</span>
                      <span>عدد المصادر المطابقة</span>
                    </div>
                  </div>

                  {/* Resource Type Filter Pills */}
                  <div className="flex flex-wrap gap-2 justify-start flex-row-reverse" id="library-filter-pills">
                    {[
                      { id: 'all', name: 'الكل' },
                      { id: 'pdf', name: 'ملفات كتب ومستندات' },
                      { id: 'video', name: 'تسجيلات الحصص والورش' },
                      { id: 'code', name: 'أكواد برمجية وقوالب' },
                      { id: 'worksheet', name: 'أوراق عمل وتمارين' }
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        onClick={() => setLibSelectedType(pill.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold tracking-tight transition-all duration-150 ${
                          libSelectedType === pill.id
                            ? 'bg-[#5a33e3] text-white shadow-3xs'
                            : 'bg-white border border-slate-100 text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {pill.name}
                      </button>
                    ))}
                  </div>

                  {/* Grid of Resource Cards */}
                  {filteredResources.length === 0 ? (
                    <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                        <Search size={28} />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-slate-800 text-sm">لم يتم العثور على أي موارد</h3>
                        <p className="text-xs text-slate-400">جرب البحث بكلمات مختلفة أو تغيير تصفية نوع الملفات.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {filteredResources.map((res) => {
                        const isCompleted = libCompletedResourceIds.includes(res.id);
                        
                        // Icon mapping
                        const renderIcon = () => {
                          switch (res.type) {
                            case 'pdf':
                              return <FileText className="text-red-500" size={20} />;
                            case 'video':
                              return <Play className="text-emerald-500" size={20} fill="currentColor" />;
                            case 'code':
                              return <Code className="text-indigo-500" size={20} />;
                            case 'worksheet':
                              return <Sparkles className="text-amber-500" size={20} />;
                            default:
                              return <FileText className="text-slate-500" size={20} />;
                          }
                        };

                        return (
                          <div 
                            key={res.id} 
                            className={`bg-white border transition-all duration-300 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:shadow-xs text-right relative ${
                              isCompleted ? 'border-emerald-500/25 bg-emerald-50/5' : 'border-slate-100'
                            }`}
                          >
                            <div className="space-y-3">
                              {/* Top Bar inside card */}
                              <div className="flex justify-between items-start gap-3">
                                {/* Type and Size pill */}
                                <span className="text-[10px] bg-slate-50 border border-slate-100 text-slate-500 font-bold px-2.5 py-1 rounded-lg">
                                  {res.typeName} • {res.size}
                                </span>

                                {/* Icon for Resource */}
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  res.type === 'pdf' ? 'bg-red-50' : 
                                  res.type === 'video' ? 'bg-emerald-50' : 
                                  res.type === 'code' ? 'bg-indigo-50' : 'bg-amber-50'
                                }`}>
                                  {renderIcon()}
                                </div>
                              </div>

                              {/* Title and description */}
                              <div className="space-y-1">
                                <h3 className="font-extrabold text-slate-800 text-xs text-right leading-relaxed hover:text-[#5a33e3] transition-colors">
                                  {res.title}
                                </h3>
                                <p className="text-[10px] text-[#5a33e3] font-bold">
                                  كورس: {res.courseTitle}
                                </p>
                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed pt-1">
                                  {res.description}
                                </p>
                              </div>
                            </div>

                            {/* Actions bar */}
                            <div className="flex items-center gap-3 pt-3 border-t border-slate-50 justify-between">
                              {/* Toggle Completion checkpoint button */}
                              <button 
                                onClick={() => toggleResourceComplete(res.id, res.title)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-bold transition-all ${
                                  isCompleted 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 border border-transparent'
                                }`}
                              >
                                {isCompleted && <CheckCircle size={11} className="text-emerald-600" />}
                                <span>{isCompleted ? 'تم استيعاب المورد' : 'تحديد كمقروء'}</span>
                              </button>

                              {/* Action Download/Link Button */}
                              <button 
                                onClick={() => {
                                  if (res.type === 'video') {
                                    showToast(`جاري تشغيل عرض الفيديو: "${res.title}"...`, 'success');
                                  } else {
                                    showToast(`بدء تحميل المستند: "${res.title}"...`, 'success');
                                  }
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black rounded-xl transition-all shadow-3xs"
                              >
                                {res.type === 'video' ? (
                                  <>
                                    <ExternalLink size={10} />
                                    <span>مشاهدة المورد</span>
                                  </>
                                ) : (
                                  <>
                                    <Download size={10} />
                                    <span>تحميل المورد</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* learn tab page layout */}
            {activeTab === 'learn' && (
              <div className="space-y-6 text-right">
                {selectedCourseForDetail ? (
                  /* Course Detail Page Sub-view */
                  <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-3xs space-y-6 animate-fadeIn">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                      <div>
                        <button
                          onClick={() => setSelectedCourseForDetail(null)}
                          className="text-xs font-bold text-[#24B1B1] hover:underline flex items-center gap-1.5 cursor-pointer mb-2"
                        >
                          <ChevronLeft size={14} className={dir === 'rtl' ? 'transform rotate-180' : ''} />
                          <span>{language === 'fr' ? 'Retour aux cours' : 'العودة لقائمة الكورسات'}</span>
                        </button>
                        <h2 className="text-xl font-extrabold text-slate-800">
                          {language === 'fr' ? selectedCourseForDetail.title_fr || selectedCourseForDetail.title : selectedCourseForDetail.title}
                        </h2>
                      </div>
                    </div>

                    {/* Course Details Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Course Description & Teacher Info */}
                      <div className="lg:col-span-8 space-y-6 text-right">
                        {/* Description */}
                        <div className="space-y-3">
                          <h3 className="font-extrabold text-slate-800 text-sm">
                            {language === 'fr' ? 'Description du cours' : 'وصف الكورس والأهداف الأكاديمية'}
                          </h3>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {language === 'fr' 
                              ? selectedCourseForDetail.description_fr || selectedCourseForDetail.description 
                              : selectedCourseForDetail.description}
                          </p>
                        </div>

                        {/* Teacher Block */}
                        <div className="p-5 bg-slate-50 border border-slate-100/60 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-right">
                          <div className="w-14 h-14 bg-gradient-to-tr from-[#24B1B1] to-[#007979] text-white font-extrabold text-lg rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
                            {(selectedCourseForDetail.teacherName || 'T')[0]}
                          </div>
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-[#24B1B1] font-black uppercase tracking-wider">
                              {language === 'fr' ? 'Enseignant responsable' : 'الأستاذ المشرف على المادة'}
                            </div>
                            <h4 className="font-extrabold text-slate-800 text-xs">
                              {selectedCourseForDetail.teacherName || (language === 'fr' ? 'Prof. Sarah Jenkins' : 'أ.د. برنارد كار')}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                              {language === 'fr'
                                ? 'Expert hautement qualifié en ingénierie logicielle avec plus de 12 ans de pratique industrielle et académique.'
                                : 'أستاذ محاضر وخبير في البرمجة وهندسة النظم التقنية، حاصل على دكتوراه في علوم الحاسوب وموجه للمبدعين الصغار.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Documents Uploaded by Teacher */}
                      <div className="lg:col-span-4 space-y-4">
                        <h3 className="font-extrabold text-slate-800 text-sm text-start lg:text-right">
                          {language === 'fr' ? 'Documents du professeur' : 'المستندات والملفات المرفوعة'}
                        </h3>
                        
                        {(() => {
                          const courseDocs = dbResources.filter(res => 
                            res.courseId === selectedCourseForDetail.id || 
                            res.courseName === selectedCourseForDetail.title ||
                            res.course?.id === selectedCourseForDetail.id
                          );

                          const formatDate = (dateStr?: string) => {
                            if (!dateStr) return '';
                            return new Date(dateStr).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            });
                          };

                          const lessonsList = courseDocs.filter(res => res.type === 'lesson' || res.title.includes('[Support de Cours]'));
                          const getLessonChildren = (lessonId: string) => {
                            return courseDocs.filter(res => res.lessonId === lessonId);
                          };
                          const independentResources = courseDocs.filter(res => {
                            const isLesson = res.type === 'lesson' || res.title.includes('[Support de Cours]');
                            if (isLesson) return false;
                            if (!res.lessonId) return true;
                            return !lessonsList.some(l => l.id === res.lessonId);
                          });

                          if (courseDocs.length === 0) {
                            return (
                              <div className="p-6 bg-slate-50/50 border border-dashed border-slate-200/60 rounded-2xl text-center space-y-2">
                                <FileText className="text-slate-300 mx-auto" size={32} />
                                <p className="text-[10px] text-slate-400 font-bold">
                                  {language === 'fr' 
                                    ? 'Aucun document disponible pour le moment.' 
                                    : 'لم يقم الأستاذ برفع أي ملفات أو مستندات حتى الآن.'}
                                </p>
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-5 text-start">
                              {/* 1. Loop over each Lesson */}
                              {lessonsList.map((lesson) => {
                                const children = getLessonChildren(lesson.id);
                                return (
                                  <div key={lesson.id} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-2xs hover:shadow-xs transition-all text-start">
                                    {/* Lesson Title Banner */}
                                    <div className="p-4 bg-slate-50/85 border-b border-slate-100 flex items-center justify-between gap-3">
                                      <div className="min-w-0 space-y-1">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="px-2 py-0.5 bg-[#24B1B1]/10 text-[#24B1B1] text-[8px] font-black uppercase rounded-lg font-mono tracking-wider">
                                            {language === 'fr' ? 'Leçon / Support' : 'درس / محاضرة'}
                                          </span>
                                          <span className="text-[9px] text-slate-400 font-bold font-mono">
                                            {formatDate(lesson.uploadedAt)}
                                          </span>
                                        </div>
                                        <h4 className="text-xs font-black text-slate-800 leading-tight">
                                          {lesson.title}
                                        </h4>
                                      </div>

                                      <button
                                        onClick={() => {
                                          showToast(language === 'fr' ? 'Ouverture du support...' : 'جاري فتح ملف الدرس...', 'success');
                                          if (lesson.url) window.open(lesson.url, '_blank');
                                        }}
                                        className="p-2 bg-slate-100 hover:bg-[#24B1B1]/10 hover:text-[#24B1B1] text-slate-500 rounded-xl transition-all cursor-pointer shrink-0"
                                        title={language === 'fr' ? 'Ouvrir' : 'فتح'}
                                      >
                                        <Download size={13} />
                                      </button>
                                    </div>

                                    {/* Sub-activities */}
                                    <div className="p-4 bg-white space-y-2.5">
                                      <h5 className="text-[9px] font-black text-[#24B1B1] uppercase tracking-wider">
                                        {language === 'fr' ? "Activités d'évaluation & Vidéos" : 'الواجبات والاختبارات التابعة للحصة'} ({children.length})
                                      </h5>

                                      {children.length === 0 ? (
                                        <p className="text-[10px] font-bold text-slate-400 italic py-1">
                                          {language === 'fr' ? 'Aucune activité pour le moment.' : 'لا يوجد اختبارات أو واجبات تابعة لهذا الدرس بعد.'}
                                        </p>
                                      ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                          {children.map((doc) => {
                                            const isQuiz = doc.type === 'quiz';
                                            const isHomework = doc.type === 'homework';
                                            const isVideo = doc.type === 'video';
                                            return (
                                              <div key={doc.id} className="p-3 bg-slate-50/40 border border-slate-100 rounded-2xl flex items-center justify-between gap-3 hover:border-slate-200 transition-all text-start">
                                                <div className="min-w-0 flex-1 space-y-1">
                                                  <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-sm font-mono tracking-wider ${
                                                      isQuiz ? 'bg-red-50 text-red-600 border border-red-100' : isHomework ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                                                    }`}>
                                                      {isQuiz ? (language === 'fr' ? 'Quiz' : 'اختبار') : isHomework ? (language === 'fr' ? 'Devoir' : 'واجب') : (language === 'fr' ? 'Vidéo' : 'فيديو')}
                                                    </span>
                                                    <span className="text-[9px] text-slate-400 font-bold font-mono">
                                                      {formatDate(doc.uploadedAt)}
                                                    </span>
                                                  </div>
                                                  <h5 className="font-extrabold text-slate-700 text-[10px] truncate" title={doc.title}>{doc.title}</h5>
                                                </div>
                                                <button
                                                  onClick={() => {
                                                    if (isQuiz) {
                                                      handleStartQuiz(doc.id);
                                                    } else {
                                                      showToast(language === 'fr' ? 'Ouverture...' : 'جاري الفتح...', 'success');
                                                      if (doc.url) window.open(doc.url, '_blank');
                                                    }
                                                  }}
                                                  className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                                                    isQuiz 
                                                      ? 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white' 
                                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#24B1B1]'
                                                  }`}
                                                >
                                                  {isQuiz ? <Play size={11} fill="currentColor" /> : <Download size={12} />}
                                                </button>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* 2. Loop over independent items */}
                              {independentResources.length > 0 && (
                                <div className="space-y-3 pt-2 text-start">
                                  <h4 className="font-black text-slate-450 text-[10px] uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                                    <Sparkles size={11} className="text-[#24B1B1]" />
                                    <span>{language === 'fr' ? 'Fichiers & Activités Générales' : 'مستندات وتحديثات عامة مستقلة'}</span>
                                  </h4>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {independentResources.map((doc) => {
                                      const isQuiz = doc.type === 'quiz';
                                      const isHomework = doc.type === 'homework';
                                      const isVideo = doc.type === 'video';
                                      return (
                                        <div key={doc.id} className="p-3 bg-white border border-slate-100 rounded-2xl flex items-center justify-between gap-3 hover:shadow-xs transition-all text-start">
                                          <div className="min-w-0 flex-1 space-y-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-sm font-mono tracking-wider ${
                                                isQuiz ? 'bg-red-50 text-red-600 border border-red-100' : isHomework ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                                              }`}>
                                                {isQuiz ? (language === 'fr' ? 'Quiz' : 'اختبار') : isHomework ? (language === 'fr' ? 'Devoir' : 'واجب') : (language === 'fr' ? 'Vidéo' : 'فيديو')}
                                              </span>
                                              <span className="text-[9px] text-slate-400 font-bold font-mono">
                                                {formatDate(doc.uploadedAt)}
                                              </span>
                                            </div>
                                            <h5 className="font-extrabold text-slate-800 text-[11px] truncate" title={doc.title}>{doc.title}</h5>
                                          </div>
                                          <button
                                            onClick={() => {
                                              if (isQuiz) {
                                                handleStartQuiz(doc.id);
                                              } else {
                                                showToast(language === 'fr' ? 'Ouverture...' : 'جاري الفتح...', 'success');
                                                if (doc.url) window.open(doc.url, '_blank');
                                              }
                                            }}
                                            className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                                              isQuiz 
                                                ? 'bg-red-50 text-red-500 hover:bg-red-500 hover:text-white' 
                                                : 'bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-[#24B1B1]'
                                            }`}
                                          >
                                            {isQuiz ? <Play size={11} fill="currentColor" /> : <Download size={12} />}
                                          </button>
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
                    </div>
                  </div>
                ) : (
                  /* Active Enrolled Courses List */
                  <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs">
                    <h2 className="text-lg font-extrabold text-[#111827] mb-2">
                      {language === 'fr' ? 'Mes cours actifs' : 'كورساتي الفعالة'}
                    </h2>
                    <p className="text-xs text-slate-500 mb-6">
                      {language === 'fr'
                        ? 'Accédez à vos cours actifs, supports d\'apprentissage et classes virtuelles.'
                        : 'تصفح مساراتك التعليمية المفعلة بنجاح، ملفات الدروس، والحصص البرمجية الجارية.'}
                    </p>

                    {(() => {
                      const activeEnrollments = studentEnrollments.filter(e => e.status === 'active');

                      if (activeEnrollments.length === 0) {
                        return (
                          <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center space-y-4 flex flex-col items-center justify-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto border border-slate-200">
                              <BookOpen size={28} />
                            </div>
                            <div className="space-y-1">
                              <h3 className="font-extrabold text-slate-800 text-sm">
                                {language === 'fr' ? 'Aucun cours actif' : 'لا توجد كورسات مفعلة حالياً'}
                              </h3>
                              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                                {language === 'fr'
                                  ? 'Activez vos cours en soumettant le reçu CCP dans l\'onglet "Factures et Paiements".'
                                  : 'لتفعيل كورس، يرجى تقديم إثبات الدفع والتحويل البريدي في تبويب "المدفوعات والفواتير" لتقوم الإدارة بتفعيله فوراً.'}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setInsightsOrPayments('payments');
                                if (onViewChange) onViewChange('payments');
                              }}
                              className="px-5 py-2 bg-[#24B1B1] text-white text-xs font-bold rounded-xl hover:bg-[#007979] transition-all cursor-pointer"
                            >
                              {language === 'fr' ? 'Accéder aux paiements' : 'التوجه لتبويب الدفع'}
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {activeEnrollments.map((enr) => {
                            const cTitle = language === 'fr'
                              ? (enr.course?.title_fr || enr.courseName || 'Cours de soutien')
                              : (enr.course?.title || enr.courseName || 'كورس دعم برمجي');

                            const cTeacher = enr.course?.teacherName || (language === 'fr' ? 'Prof. Sarah Jenkins' : 'أ.د. برنارد كار');
                            const cProgress = 50; // default initial progress

                            return (
                              <div
                                key={enr.id}
                                onClick={() => setSelectedCourseForDetail(enr.course || enr)}
                                className="bg-slate-50 hover:bg-slate-100/60 border border-slate-100 hover:border-[#24B1B1]/30 rounded-2xl p-5 space-y-4 text-right cursor-pointer transition-all hover:shadow-4xs group"
                              >
                                <div className="flex justify-between items-start gap-4">
                                  <div className="space-y-1">
                                    <h3 className="font-extrabold text-slate-800 text-xs leading-tight text-right group-hover:text-[#24B1B1] transition-colors">{cTitle}</h3>
                                    <p className="text-[10px] text-slate-400 font-semibold text-right">{cTeacher}</p>
                                  </div>
                                  <span className="text-xs font-black text-[#24B1B1]">{cProgress}%</span>
                                </div>
                                
                                {/* Custom Progress bar */}
                                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-[#24B1B1] h-full rounded-full" style={{ width: `${cProgress}%` }} />
                                </div>

                                <div className="text-[10px] bg-white border border-slate-100 rounded-xl p-3 flex justify-between items-center text-slate-500 text-right">
                                  <div className="p-1 text-[#24B1B1] group-hover:translate-x-[-2px] transition-transform">
                                    <ChevronRight size={14} className={dir === 'rtl' ? 'transform rotate-180' : ''} />
                                  </div>
                                  <span>
                                    {language === 'fr' ? 'Accéder aux documents' : 'اضغط للاطلاع على مستندات المعلم'}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {/* assessments tab page layout */}
            {activeTab === 'assessments' && (
              <div className="space-y-6 text-right">
                <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs">
                  <h2 className="text-lg font-extrabold text-slate-800 mb-2">التقييمات الأكاديمية</h2>
                  <p className="text-xs text-slate-500 mb-6">تفقد الواجبات المقدمة، درجات التقييم، وتواريخ الاختبارات الأكاديمية القادمة.</p>
                  
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shadow-4xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider font-sans text-[10px] bg-slate-100/50">
                            <th className="p-4 text-right">وحدة التقييم</th>
                            <th className="p-4 text-right">تاريخ الاستحقاق</th>
                            <th className="p-4 text-right">حالة التسليم</th>
                            <th className="p-4 text-right">الدرجة والتقييم</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {[
                            { name: 'اختبار تحسين الخوارزميات', due: '٢٤ سبتمبر ٢٠٢٥', status: 'Graded', grade: '٩٦/١٠٠ (امتياز)' },
                            { name: 'واجب التنسيق الدلالي للمواقع', due: '٢٨ سبتمبر ٢٠٢٥', status: 'Submitted', grade: 'قيد المراجعة' },
                            { name: 'تحدي تصميم واجهات العرض المرنة', due: '٠٥ أكتوبر ٢٠٢٥', status: 'Not Submitted', grade: '--' }
                          ].map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 font-bold text-slate-800 text-right">{item.name}</td>
                              <td className="p-4 text-slate-400 font-semibold text-right">{item.due}</td>
                              <td className="p-4 text-right">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                  item.status === 'Graded' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                  item.status === 'Submitted' ? 'bg-[#24B1B1]/10 text-[#24B1B1] border border-[#24B1B1]/20' : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {item.status === 'Graded' ? 'تم التقييم' : item.status === 'Submitted' ? 'تم التسليم' : 'لم يتم التسليم'}
                                </span>
                              </td>
                              <td className="p-4 font-mono font-bold text-slate-600 text-right">{item.grade}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* nanoskills tab page layout */}
            {activeTab === 'nanoskills' && (
              <div className="space-y-6">
                <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs">
                  <h2 className="text-lg font-extrabold text-slate-800 mb-2">My Nano Skills Badges</h2>
                  <p className="text-xs text-slate-500 mb-6">Earn micro-credentials on specialized next-gen logic paths.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      { title: 'Variable Architecture', desc: 'Structuring immutable database queries', points: '120 pts', level: 'Level 2' },
                      { title: 'Algorithm Recursion', desc: 'Traversing cyclic stack execution trees', points: '180 pts', level: 'Level 4' },
                      { title: 'CSS Layout Grid', desc: 'Designing responsive aesthetic structures', points: '80 pts', level: 'Level 1' }
                    ].map((sk, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 text-center space-y-3">
                        <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-2xl mx-auto flex items-center justify-center text-[#5a33e3]">
                          <Zap size={20} />
                        </div>
                        <h3 className="font-extrabold text-slate-800 text-xs leading-none">{sk.title}</h3>
                        <p className="text-[10px] text-slate-400 font-medium leading-relaxed">{sk.desc}</p>
                        <div className="flex items-center justify-between border-t border-slate-200/50 pt-2 text-[10px] font-black">
                          <span className="text-amber-600">{sk.points}</span>
                          <span className="text-[#5a33e3]">{sk.level}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* certificates tab page layout */}
            {activeTab === 'certificates' && (
              <div className="space-y-6 text-right">
                <div className="p-6 bg-white rounded-3xl border border-slate-100 shadow-3xs">
                  <h2 className="text-lg font-extrabold text-slate-800 mb-2">الشهادات المكتسبة</h2>
                  <p className="text-xs text-slate-500 mb-6">وثّق إنجازاتك الأكاديمية من الجيل القادم بشهادات قابلة للتحميل والتحقق.</p>
                  
                  <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-4">
                    <Award size={48} className="text-[#5a33e3]" />
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-slate-800 text-sm">لا توجد شهادات مكتسبة بعد</h3>
                      <p className="text-xs text-slate-400">يتم إصدار الشهادات تلقائياً بمجرد إكمال ١٠٠٪ من منهج الدورة التدريبية المسجلة.</p>
                    </div>
                    <button 
                      onClick={() => handleChildSelect('Yassine')}
                      className="px-5 py-2 bg-[#5a33e3] hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                    >
                      التحقق من شهادات ياسين
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* rewards tab page layout */}
          </>
        )}

        {/* Render PAYMENTS Tab */}
        {activeTab === 'payments' && (
          <div className="space-y-6 text-start">
            {payingEnrollment ? (
              /* Proof of Payment Upload Screen */
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-3xs space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <button
                      onClick={() => {
                        setPayingEnrollment(null);
                        setProofFile(null);
                        setProofSuccess(false);
                      }}
                      className="text-xs font-bold text-[#24B1B1] hover:underline flex items-center gap-1.5 cursor-pointer mb-2"
                    >
                      <ChevronLeft size={14} className={dir === 'rtl' ? 'transform rotate-180' : ''} />
                      <span>{language === 'fr' ? 'Retour aux factures' : 'العودة لقائمة الفواتير'}</span>
                    </button>
                    <h2 className="text-lg font-extrabold text-slate-800">
                      {language === 'fr' ? 'Preuve de paiement' : 'إرسال إثبات الدفع'}
                    </h2>
                  </div>
                </div>

                {proofSuccess ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl text-center space-y-4 animate-fadeIn">
                    <CheckCircle className="text-emerald-500 mx-auto" size={48} />
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-slate-800 text-sm">
                        {language === 'fr' ? 'Preuve envoyée !' : 'تم إرسال إثبات الدفع'}
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        {language === 'fr' 
                          ? 'Votre reçu est en cours de validation par notre équipe financière. Vous recevrez une notification dès que le cours sera activé.' 
                          : 'لقد تم إرسال إيصال الدفع لخلية التدقيق المالي بنجاح. سنعلمك بإشعار فوري بمجرد مطابقة الدفع وتفعيل الكورس.'}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setPayingEnrollment(null);
                        setProofFile(null);
                        setProofSuccess(false);
                      }}
                      className="px-5 py-2 bg-[#24B1B1] text-white text-xs font-bold rounded-xl hover:bg-[#007979] transition-all cursor-pointer"
                    >
                      {language === 'fr' ? 'Fermer' : 'إغلاق'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* CCP info */}
                    <div className="md:col-span-7 space-y-6 text-right">
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4 text-right">
                        <h4 className="font-extrabold text-slate-800 text-xs">
                          {language === 'fr' ? 'Instructions CCP Algérie' : 'معلومات الحساب البريدي الجاري CCP'}
                        </h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {language === 'fr'
                            ? 'Veuillez effectuer le virement du montant requis vers notre compte postal :'
                            : 'يرجى تحويل مبلغ الاشتراك البريدي إلى الحساب الرسمي التالي للأكاديمية عبر مكاتب بريد الجزائر أو تطبيق Baridimob :'}
                        </p>

                        <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2 font-mono text-xs">
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-slate-400 font-sans">{language === 'fr' ? 'Titulaire :' : 'اسم صاحب الحساب :'}</span>
                            <span className="font-extrabold text-slate-800 font-sans text-right">EDRAK ACADEMY SARL</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-slate-400 font-sans">{language === 'fr' ? 'Numéro CCP :' : 'رقم الحساب الجاري :'}</span>
                            <span className="font-extrabold text-slate-800 text-sm">0022341293</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 font-sans">{language === 'fr' ? 'Clé :' : 'المفتاح (Clé) :'}</span>
                            <span className="font-extrabold text-slate-800 text-sm">45</span>
                          </div>
                        </div>

                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-[11px] text-amber-800 leading-relaxed">
                          <strong>💡 {language === 'fr' ? 'Remarque :' : 'تنبيه هام :'}</strong>{' '}
                          {language === 'fr'
                            ? 'Veuillez écrire lisiblement le nom de l\'étudiant sur le reçu postal pour accélérer la validation par l\'administration.'
                            : 'يرجى كتابة الاسم الكامل للطالب بوضوح تام بخط اليد على إيصال الدفع الورقي لتسريع عملية التدقيق والتحقق من طرف الإدارة.'}
                        </div>
                      </div>
                    </div>

                    {/* Uploader Form */}
                    <div className="md:col-span-5 text-right">
                      <form onSubmit={handleProofSubmit} className="space-y-4">
                        <div
                          onDragOver={(e) => { e.preventDefault(); setIsDraggingProof(true); }}
                          onDragLeave={() => setIsDraggingProof(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingProof(false);
                            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                              setProofFile(e.dataTransfer.files[0]);
                            }
                          }}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 relative min-h-[180px] ${
                            isDraggingProof 
                              ? 'border-[#24B1B1] bg-[#24B1B1]/5' 
                              : proofFile 
                                ? 'border-emerald-300 bg-emerald-50/10' 
                                : 'border-slate-200 hover:border-[#24B1B1] hover:bg-slate-50/50'
                          }`}
                        >
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setProofFile(e.target.files[0]);
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />

                          {proofFile ? (
                            <>
                              <div className="p-3 bg-emerald-50 text-emerald-500 rounded-full border border-emerald-100">
                                <FileText size={24} />
                              </div>
                              <div className="space-y-1 max-w-[200px]">
                                <p className="text-xs font-black text-slate-800 truncate">{proofFile.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono">{(proofFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                              </div>
                              <span className="text-[10px] font-bold text-[#24B1B1] underline hover:text-[#007979]">
                                {language === 'fr' ? 'Changer de fichier' : 'تغيير الملف'}
                              </span>
                            </>
                          ) : (
                            <>
                              <div className="p-3 bg-slate-50 text-slate-400 rounded-full border border-slate-100">
                                <FileText size={24} />
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-black text-slate-700">
                                  {language === 'fr' ? 'Sélectionner le reçu' : 'اختر صورة أو ملف إيصال الدفع'}
                                </p>
                                <p className="text-[9px] text-slate-400 font-bold">
                                  PNG, JPG, JPEG, PDF (Max. 10MB)
                                </p>
                              </div>
                            </>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={!proofFile || proofSubmitting}
                          className="w-full py-3 bg-[#007979] hover:bg-[#24B1B1] disabled:opacity-50 text-white font-extrabold text-xs rounded-2xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {proofSubmitting ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>{language === 'fr' ? 'Confirmer le paiement' : 'تأكيد وإرسال إثبات الدفع'}</span>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Payments List Screen */
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-3xs space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-4">
                  <div className="text-start">
                    <h2 className="text-lg font-extrabold text-slate-800">
                      {language === 'fr' ? 'Factures et Paiements' : 'المدفوعات والفواتير'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      {language === 'fr' 
                        ? 'Consultez l\'historique des transactions, les reçus et les frais en attente.' 
                        : 'مراجعة سجل المعاملات، كشوف الحساب، وتفاصيل الرسوم المعلقة.'}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => showToast(language === 'fr' ? 'Exportation du PDF en cours...' : 'جاري تصدير سجل الفواتير كملف PDF...', 'success')}
                    className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 self-stretch sm:self-auto text-center cursor-pointer"
                  >
                    {language === 'fr' ? 'Télécharger l\'extrait' : 'تحميل كشف الحساب'}
                  </button>
                </div>

                {loadingEnrollments ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-[#24B1B1] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-xs text-slate-400 font-bold">
                      {language === 'fr' ? 'Chargement de vos factures...' : 'جاري تحميل تفاصيل الدفع وفواتير الاشتراك...'}
                    </p>
                  </div>
                ) : studentEnrollments.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="p-4 bg-slate-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
                      <FileText size={28} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-slate-800 text-sm">
                        {language === 'fr' ? 'Aucune facture' : 'لا توجد فواتير اشتراك'}
                      </h3>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        {language === 'fr'
                          ? "Vous n'avez pas de demandes d'inscription en attente ou de cours nécessitant un paiement."
                          : 'لم يتم تسجيل الطالب في أي كورس دراسي يتطلب الدفع حالياً. توجه لصفحة الاستكشاف لتسجيله في أحد المسارات البرمجية.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Notification of necessary payment */}
                    {(() => {
                      const unpaidEnrollments = studentEnrollments.filter(e => e.status === 'pending_payment');
                      if (unpaidEnrollments.length === 0) return null;
                      return (
                        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fadeIn">
                          <div className="flex items-center gap-3 w-full md:w-auto text-start">
                            <div className="p-2.5 bg-rose-100 text-rose-600 rounded-xl">
                              <AlertTriangle size={18} />
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-rose-800">
                                {language === 'fr' ? 'Paiement requis pour vos cours' : 'مطلوب سداد الرسوم للمواد المتبقية'}
                              </h4>
                              <p className="text-[10px] text-rose-600 font-semibold mt-0.5">
                                {language === 'fr'
                                  ? `Vous avez ${unpaidEnrollments.length} cours en attente de paiement. Veuillez envoyer le reçu pour activer votre accès.`
                                  : `لديك عدد ${unpaidEnrollments.length} مواد دراسية مسجلة بانتظار تأكيد الدفع. يرجى إرسال إيصال التحويل لتفعيل الكورسات.`}
                              </p>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => {
                              setPayingEnrollment(unpaidEnrollments[0]);
                              setProofSuccess(false);
                              setProofFile(null);
                            }}
                            className="w-full md:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap"
                          >
                            {language === 'fr' ? 'Payer maintenant' : 'سدد الرسوم الآن'}
                          </button>
                        </div>
                      );
                    })()}

                    {/* Enrolled Courses / Invoices list sorted with unpaid on top */}
                    <div className="space-y-3">
                      <h3 className="font-extrabold text-slate-700 text-xs flex items-center gap-2 border-b border-slate-50 pb-2">
                        <FileText size={14} className="text-[#24B1B1]" />
                        <span>{language === 'fr' ? 'Frais de formation et Cours' : 'رسوم المواد والكورسات المسجلة'}</span>
                      </h3>

                      <div className="space-y-3.5">
                        {studentEnrollments
                          .slice()
                          .sort((a, b) => {
                            const aPending = a.status === 'pending_payment';
                            const bPending = b.status === 'pending_payment';
                            if (aPending && !bPending) return -1;
                            if (!aPending && bPending) return 1;
                            return 0;
                          })
                          .map((enroll) => {
                            const isPaid = enroll.status === 'active';
                            const isPendingPayment = enroll.status === 'pending_payment';
                            const isPendingAdmin = enroll.status === 'pending_admin';
                            const isRejected = enroll.status === 'rejected';

                            const cTitle = language === 'fr' 
                              ? (enroll.course?.title_fr || enroll.courseName || 'Cours de soutien') 
                              : (enroll.course?.title || enroll.courseName || 'كورس الدعم');

                            const cPrice = enroll.course?.price || enroll.price || 4500;

                            return (
                              <div key={enroll.id} className="bg-slate-50/50 border border-slate-100/60 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-4xs transition-all text-start">
                                <div className="space-y-1 text-start w-full sm:w-auto">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] text-[#24B1B1] font-bold bg-[#24B1B1]/10 px-2 py-0.5 rounded-md font-mono">
                                      {enroll.id.toUpperCase()}
                                    </span>
                                    <h4 className="font-extrabold text-slate-800 text-xs leading-none text-start">{cTitle}</h4>
                                  </div>
                                  <p className="text-[10px] text-slate-400 font-semibold">
                                    {language === 'fr' ? "Date d'inscription: " : 'تاريخ التسجيل: '} 
                                    {new Date(enroll.enrolledAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}
                                  </p>
                                </div>

                                <div className="flex items-center gap-4 self-stretch sm:self-auto justify-between sm:justify-end border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 w-full sm:w-auto">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                                    isPaid 
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/50' 
                                      : isPendingPayment
                                        ? 'bg-rose-50 text-rose-700 border border-rose-100/50'
                                        : isPendingAdmin
                                          ? 'bg-amber-50 text-amber-700 border border-amber-100/50'
                                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                                  }`}>
                                    {isPaid 
                                      ? (language === 'fr' ? 'Payé' : 'تم الدفع') 
                                      : isPendingPayment
                                        ? (language === 'fr' ? 'Non Payé / Preuve Attendue' : 'غير مدفوع / بانتظار الإثبات')
                                        : isPendingAdmin
                                          ? (language === 'fr' ? 'En attente d\'approbation admin' : 'بانتظار موافقة الإدارة')
                                          : (language === 'fr' ? 'Rejeté' : 'مرفوض')}
                                  </span>
                                  
                                  <span className="text-xs font-black text-slate-700 font-mono">{cPrice} DA</span>

                                  {isPendingPayment && (
                                    <button
                                      onClick={() => {
                                        setPayingEnrollment(enroll);
                                        setProofSuccess(false);
                                        setProofFile(null);
                                      }}
                                      className="px-3.5 py-1.5 bg-[#007979] hover:bg-[#24B1B1] text-white text-[10px] font-black rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
                                    >
                                      {language === 'fr' ? 'Preuve de paiement' : 'إرفاق كشف الدفع'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>

                    {/* History of transactions (Online or Admin inserted) */}
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <h3 className="font-extrabold text-slate-700 text-xs flex items-center gap-2 border-b border-slate-50 pb-2">
                        <CreditCard size={14} className="text-[#24B1B1]" />
                        <span>{language === 'fr' ? 'Historique des transactions' : 'سجل المدفوعات والوصولات المعتمدة'}</span>
                      </h3>
                      
                      {studentPayments.length === 0 ? (
                        <div className="p-5 text-center bg-slate-50/50 border border-dashed border-slate-200/60 rounded-2xl">
                          <p className="text-[10px] text-slate-400 font-semibold italic">
                            {language === 'fr' ? 'Aucune transaction enregistrée.' : 'لا توجد معاملات مالية مسجلة بعد لهذا الحساب.'}
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3">
                          {studentPayments.map((pay: any) => {
                            const isApproved = pay.status === 'approved';
                            const isPending = pay.status === 'pending';
                            const isRejected = pay.status === 'rejected';
                            
                            return (
                              <div key={pay.id} className="p-3.5 bg-white border border-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:shadow-4xs transition-all text-start">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 font-mono text-[9px] rounded font-bold">
                                      {pay.id}
                                    </span>
                                    <h5 className="font-black text-slate-800 text-[11px] leading-none">
                                      {pay.courseName}
                                    </h5>
                                    <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase rounded-lg ${
                                      isApproved 
                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100/50' 
                                        : isPending
                                          ? 'bg-amber-50 text-amber-600 border border-amber-100/50'
                                          : 'bg-rose-50 text-rose-600 border border-rose-100/50'
                                    }`}>
                                      {isApproved 
                                        ? (language === 'fr' ? 'Approuvé' : 'مقبول / مؤكد') 
                                        : isPending
                                          ? (language === 'fr' ? 'Vérification en cours' : 'قيد التدقيق')
                                          : (language === 'fr' ? 'Rejeté' : 'مرفوض')}
                                    </span>
                                  </div>
                                  <div className="text-[9px] text-slate-400 font-semibold space-y-0.5">
                                    <div>
                                      {language === 'fr' ? 'Date : ' : 'التاريخ: '}
                                      <span className="font-mono">{new Date(pay.submittedAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}</span>
                                    </div>
                                    <div>
                                      {language === 'fr' ? 'Méthode : ' : 'طريقة الدفع: '}
                                      <span className="text-slate-500 font-bold">
                                        {pay.method || (pay.file ? (language === 'fr' ? 'En ligne (Virement CCP)' : 'دفع إلكتروني (CCP)') : (language === 'fr' ? 'Espèces / Manuel (Par Admin)' : 'نقدي / يدوي (عن طريق الإدارة)'))}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-end border-t sm:border-t-0 border-slate-50 pt-2 sm:pt-0">
                                  <span className="text-xs font-black text-[#24B1B1] font-mono">
                                    {pay.amount || 4500} DA
                                  </span>
                                  {pay.file && (
                                    <a
                                      href={pay.file}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-[#24B1B1] rounded-lg transition-all flex items-center justify-center cursor-pointer"
                                      title={language === 'fr' ? 'Voir le reçu' : 'عرض إيصال الدفع'}
                                    >
                                      <Eye size={12} />
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ----------------- RIGHT COLUMN PANEL ----------------- */}
      <aside className="w-full lg:w-[320px] bg-white border-t lg:border-t-0 lg:border-s border-slate-100 p-6 md:p-8 flex flex-col gap-6 shrink-0 z-10 relative">
        
        {/* 1. TURQUOISE HELLO GREETING CARD */}
        <div className="bg-[#dffffb] p-5 rounded-[24px] relative overflow-hidden transition-all shadow-4xs text-right">
          
          {/* Subtle turquoise bubble backdrop */}
          <div className="absolute -top-6 -left-6 w-20 h-20 bg-[#24B1B1]/10 rounded-full" />
          
          {/* Settings cog top right */}
          <button 
            onClick={() => showToast('عرض لوحة إعدادات الحساب.', 'info')}
            className="absolute top-4 left-4 p-2 bg-[#24B1B1]/10 hover:bg-[#24B1B1]/20 rounded-full transition-all text-[#007979]/70"
            aria-label="Configuration Settings"
          >
            <Settings size={16} />
          </button>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-[#007979]/75 block uppercase tracking-wider">مرحباً</span>
            <h4 className="text-2xl font-black text-[#007979] tracking-tight leading-none">يوسف</h4>
            
            <p className="text-xs font-bold text-[#007979]/80 pt-2 flex items-center justify-end gap-1.5 leading-none">
              <span>{greeting}</span>
            </p>
          </div>
        </div>

        {/* 2. CHILDS SCHEDULE BLOCK */}
        <div className="space-y-4">
          
          {/* Dynamic selector dropdown */}
          <div className="relative text-right">
            <button 
              onClick={() => setShowChildScheduleDropdown(!showChildScheduleDropdown)}
              className="w-full flex flex-row-reverse items-center justify-between text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-100 p-3 rounded-2xl hover:bg-slate-100/50 transition-all"
            >
              <div className="flex flex-row-reverse items-center gap-2">
                <CalendarIcon size={14} className="text-slate-400" />
                <span>جدول {selectedChild.name} ليوم ٢٨ سبتمبر</span>
              </div>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {showChildScheduleDropdown && (
              <div className="absolute top-12 left-0 w-full bg-white border border-slate-100 rounded-2xl shadow-xl z-50 p-1.5 text-xs text-right">
                {Object.keys(childrenDatabase).map((key) => (
                  <button 
                    key={key}
                    onClick={() => {
                      setSelectedChildKey(key);
                      setShowChildScheduleDropdown(false);
                      showToast(`عرض الجدول المباشر لـ ${key}`, 'info');
                    }}
                    className="w-full text-right px-3 py-2 rounded-xl hover:bg-slate-50 font-bold text-slate-700"
                  >
                    جدول {key}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Horizontal days scrollbar matching the mockup */}
          <div className="grid grid-cols-7 gap-1">
            {[
              { day: 'ن', num: 29 },
              { day: 'ث', num: 30 },
              { day: 'ر', num: 1 },
              { day: 'خ', num: 2 },
              { day: 'ج', num: 3 },
              { day: 'س', num: 4 },
              { day: 'ح', num: 5 }
            ].map((dayItem, dIdx) => {
              const isSelected = selectedCalendarDay === dayItem.num;
              return (
                <button
                  key={dIdx}
                  onClick={() => {
                    setSelectedCalendarDay(dayItem.num);
                    showToast(`جدول التاريخ المختار: ${dayItem.num} سبتمبر`, 'info');
                  }}
                  className={`flex flex-col items-center py-2.5 rounded-2xl transition-all ${
                    isSelected 
                      ? 'bg-[#ef4444] text-white shadow-sm font-extrabold' 
                      : 'hover:bg-slate-50 text-slate-400'
                  }`}
                >
                  <span className={`text-[9px] uppercase font-bold tracking-widest opacity-80`}>{dayItem.day}</span>
                  <span className="text-xs font-black mt-1 leading-none">{String(dayItem.num).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>

          {/* Empty schedule state matching screenshot boy vector illustration */}
          <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-2xl flex flex-col items-center text-center space-y-4">
            
            {/* Detailed Circular flame vector illustration matching the uploaded image */}
            <div className="w-24 h-24 rounded-full bg-amber-50/70 border-4 border-white shadow-2xs flex items-center justify-center overflow-hidden relative">
              <svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-18 h-18">
                {/* Tiny red spark/droplet on the left */}
                <path d="M145 220C140 180 155 150 158 145C161 150 168 175 162 195C158 208 152 215 145 220Z" fill="#FF4522" />
                
                {/* Outer Red Flame */}
                <path d="M256 450C340 450 400 390 400 310C400 230 365 190 350 150C330 200 290 230 290 140C290 60 245 40 245 40C245 40 215 130 185 155C155 180 120 220 120 310C120 390 172 450 256 450Z" fill="#FF4522" />
                
                {/* Middle Orange Flame */}
                <path d="M256 450C315 450 355 405 355 335C355 265 330 235 315 190C302 230 270 255 270 180C270 120 240 110 240 110C240 110 218 175 198 195C178 215 150 250 150 335C150 405 197 450 256 450Z" fill="#FF842B" />
                
                {/* Inner Yellow Flame */}
                <path d="M256 450C295 450 320 420 320 365C320 310 305 290 295 250C286 280 262 300 262 240C262 200 242 190 242 190C242 190 226 235 212 250C198 265 180 290 180 365C180 420 217 450 256 450Z" fill="#FFD854" />
                
                {/* Core Light-Yellow Flame */}
                <path d="M256 450C278 450 292 433 292 400C292 367 283 355 278 330C273 348 259 360 259 320C259 295 248 288 248 288C248 288 238 315 230 325C222 335 212 350 212 400C212 433 234 450 256 450Z" fill="#FFFFD0" />
              </svg>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-black text-slate-700">
                ليس لديك أي حصص مجدولة اليوم.
              </p>
            </div>

            {/* Dashed outer action scheduler button */}
            <button 
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                setScheduleSelectedDate(today);
                setShowScheduleSelectorModal(true);
              }}
              className="w-full py-3.5 border border-dashed border-slate-200 hover:border-[#5a33e3] bg-white text-[11px] font-black rounded-2xl flex items-center justify-center gap-2 transition-all hover:bg-[#5a33e3]/5 text-slate-500 hover:text-[#5a33e3]"
            >
              <CalendarIcon size={12} />
              <span>خيارات الجدولة الإضافية</span>
            </button>
          </div>
        </div>



      </aside>

      {/* ----------------- DIALOG MODALS ----------------- */}
      
      {/* Enrollment Submission Modal */}
      {showEnrollmentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative space-y-5 text-center font-sans animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100">
              <CheckCircle size={32} />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-slate-800">
                {language === 'fr' ? 'Demande envoyée' : 'تم إرسال طلبك بنجاح'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed px-2">
                {language === 'fr' 
                  ? 'Votre compte ou inscription est en cours de révision. Un conseiller académique vous contactera très bientôt.' 
                  : 'حسابك وطلب تسجيلك قيد المراجعة والتدقيق حالياً، وسيتواصل معك مستشارنا الأكاديمي قريباً لإكمال التفعيل.'}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              {onViewChange && (
                <button
                  onClick={() => {
                    setShowEnrollmentModal(false);
                    onViewChange('chat');
                  }}
                  className="w-full py-3 bg-[#5a33e3] hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <MessageSquare size={16} />
                  <span>{language === 'fr' ? "💬 Chat avec l'admin" : '💬 تواصل مع الإدارة'}</span>
                </button>
              )}
              
              <a
                href="tel:+213555123456"
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 border border-slate-100 transition-all cursor-pointer"
              >
                <Phone size={15} className="text-[#4DA8DA]" />
                <span dir="ltr">{language === 'fr' ? '📞 Appelez-nous: +213 555 12 34 56' : '📞 اتصل بنا: +213 555 12 34 56'}</span>
              </a>

              <a
                href="mailto:info@edrak.dz"
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 border border-slate-100 transition-all cursor-pointer"
              >
                <Globe size={15} className="text-[#4DA8DA]" />
                <span>{language === 'fr' ? '📧 Email: info@edrak.dz' : '📧 البريد الإلكتروني: info@edrak.dz'}</span>
              </a>
            </div>

            <button
              onClick={() => setShowEnrollmentModal(false)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold rounded-2xl transition-all cursor-pointer"
            >
              {language === 'fr' ? 'Fermer' : 'إغلاق'}
            </button>
          </div>
        </div>
      )}
      
      {/* Read More Insight advice */}
      {showReadMoreModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative space-y-4 text-right">
            <h3 className="text-lg font-extrabold text-slate-800 flex flex-row-reverse items-center gap-2 justify-end">
              <HelpCircle className="text-[#5a33e3]" />
              <span>توجيهات مخصصة من المستشار الأكاديمي</span>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed text-right">
              بناءً على مستوى التفاعل الحالي لـ {selectedChild.name} البالغ {selectedChild.engagement}٪، نوصي بوضع روتين دراسي منتظم. حضور حصتين برمجة على الأقل أسبوعياً يزيد من معدلات الاستيعاب بنسبة تصل إلى ٤٥٪.
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">هدف التحدي الأسبوعي</span>
              <p className="text-xs font-black text-slate-700">إكمال وحدة برمجية واحدة وحضور الحصة المباشرة ليوم الجمعة.</p>
            </div>
            <div className="flex gap-3 justify-end pt-2 flex-row-reverse">
              <button 
                onClick={() => {
                  setShowReadMoreModal(false);
                  setShowTalkExpertModal(true);
                }}
                className="px-5 py-2.5 bg-[#5a33e3] hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow-xs"
              >
                التحدث إلى المستشار
              </button>
              <button 
                onClick={() => setShowReadMoreModal(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-2xl"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Talk to Expert schedule popup */}
      {showTalkExpertModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative space-y-4 text-right">
            <h3 className="text-lg font-extrabold text-slate-800 flex flex-row-reverse items-center gap-2 justify-end">
              <Phone className="text-[#5a33e3]" />
              <span>التواصل مع مستشار أكاديمي</span>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed text-right">
              مستشارونا التربويون المحترفون مستعدون لمساعدتك في تصميم برنامج تعليمي مخصص لـ {selectedChild.name} لزيادة استيعاب المعرفة التقنية إلى أقصى حد.
            </p>
            <div className="space-y-3">
              <div className="flex flex-row-reverse gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 items-center justify-between">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=80" 
                  alt="" 
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-lime-400"
                />
                <div className="text-right flex-1 pr-3">
                  <h4 className="text-xs font-black text-slate-800">الأستاذة الجزائرية</h4>
                  <p className="text-[10px] text-slate-400 font-semibold">متاحة للاستشارة عبر الخط الساخن المباشر</p>
                </div>
              </div>
              <input 
                type="text" 
                placeholder="رقم الهاتف المفضل للاتصال بك" 
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#5a33e3] text-right"
              />
            </div>
            <div className="flex gap-3 justify-end pt-2 flex-row-reverse">
              <button 
                onClick={() => {
                  setShowTalkExpertModal(false);
                  showToast('تم تسجيل طلب إعادة الاتصال بنجاح! سيتصل بك المستشار قريباً.', 'success');
                }}
                className="px-5 py-2.5 bg-[#5a33e3] hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow-xs"
              >
                طلب إعادة الاتصال
              </button>
              <button 
                onClick={() => setShowTalkExpertModal(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-2xl"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Date & Time Scheduling Selector Modal with Suggestions */}
      {showScheduleSelectorModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-slate-100 shadow-2xl relative space-y-5 text-start" dir={dir}>
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                <CalendarIcon className="text-[#5a33e3]" size={18} />
                <span>{t('sched_title')}</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowScheduleSelectorModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-50 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              let suggestionLabel = '';
              if (scheduleSuggestion === 'morning') suggestionLabel = language === 'fr' ? 'Matin (09:00 - 12:00)' : 'صباحاً (09:00 - 12:00)';
              else if (scheduleSuggestion === 'afternoon') suggestionLabel = language === 'fr' ? 'Après-midi (13:00 - 16:00)' : 'بعد الظهر (13:00 - 16:00)';
              else if (scheduleSuggestion === 'evening') suggestionLabel = language === 'fr' ? 'Soir (17:00 - 20:00)' : 'مساءً (17:00 - 20:00)';
              else suggestionLabel = language === 'fr' ? 'Personnalisé / Flexible' : 'مخصص / مرن';

              const phoneLabel = schedulePhoneNumber.trim() ? ` [Phone: ${schedulePhoneNumber}]` : '';
              const note = scheduleCustomText.trim() ? ` (Note: ${scheduleCustomText})` : '';
              const compositeCourseName = `Scheduling Request: Course ${scheduleSelectedSubject} on ${scheduleSelectedDate}${phoneLabel} [${suggestionLabel}]${note}`;

              try {
                const res = await fetch('/api/course-requests', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    studentName: selectedChild ? selectedChild.name : user.name,
                    studentEmail: schedulePhoneNumber.trim() ? `${user.email} | ${schedulePhoneNumber}` : user.email,
                    courseName: compositeCourseName
                  })
                });
                if (res.ok) {
                  showToast(t('sched_success'), 'success');
                  setShowScheduleSelectorModal(false);
                  setScheduleCustomText('');
                  setSchedulePhoneNumber('');
                } else {
                  showToast(t('sched_failed'), 'error');
                }
              } catch (err) {
                console.error(err);
                showToast(language === 'fr' ? 'Erreur de connexion.' : 'خطأ في الاتصال بالخادم.', 'error');
              }
            }} className="space-y-4">
              
              {/* Subject Selection */}
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1.5 text-start">
                  {t('sched_subject')}
                </label>
                <select
                  value={scheduleSelectedSubject}
                  onChange={(e) => setScheduleSelectedSubject(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#5a33e3] font-semibold text-slate-700 text-start cursor-pointer"
                  required
                >
                  <option value="Math">{language === 'fr' ? 'Mathématiques' : 'الرياضيات'}</option>
                  <option value="Arabic Language">{language === 'fr' ? 'Langue Arabe' : 'اللغة العربية'}</option>
                  <option value="English">{language === 'fr' ? 'Langue Anglaise' : 'اللغة الإنجليزية'}</option>
                  <option value="Physics">{language === 'fr' ? 'Physique' : 'الفيزياء'}</option>
                  <option value="Science">{language === 'fr' ? 'Sciences' : 'العلوم'}</option>
                  <option value="Programming & Algorithms">{language === 'fr' ? 'Programmation & Algorithmes' : 'البرمجة والخوارزميات'}</option>
                  <option value="Pharmacy Assistant">{language === 'fr' ? 'Assistant en Pharmacie' : 'مساعد صيدلي'}</option>
                  <option value="First Aid">{language === 'fr' ? 'Premiers Secours' : 'الإسعافات الأولية'}</option>
                  <option value="Self Development">{language === 'fr' ? 'Développement Personnel' : 'التنمية الذاتية وتنظيم الوقت'}</option>
                </select>
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1.5 text-start">
                  {t('sched_date')}
                </label>
                <input
                  type="date"
                  value={scheduleSelectedDate}
                  onChange={(e) => setScheduleSelectedDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#5a33e3] font-semibold text-slate-700 text-start cursor-pointer font-sans"
                  required
                />
              </div>

              {/* Phone Number Selection */}
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1.5 text-start">
                  {t('sched_phone')}
                </label>
                <input
                  type="tel"
                  value={schedulePhoneNumber}
                  onChange={(e) => setSchedulePhoneNumber(e.target.value)}
                  placeholder={language === 'fr' ? 'ex: 0555123456' : 'مثال: 0555123456'}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#5a33e3] font-semibold text-slate-700 text-start font-sans"
                  required
                />
              </div>

              {/* Suggestions Chips Selection */}
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 text-start">
                  {t('sched_slots')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleSuggestion('morning')}
                    className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                      scheduleSuggestion === 'morning'
                        ? 'border-[#5a33e3] bg-[#5a33e3]/5 text-[#5a33e3] shadow-3xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    🌅 {t('sched_morning')}
                    <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">09:00 - 12:00</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScheduleSuggestion('afternoon')}
                    className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                      scheduleSuggestion === 'afternoon'
                        ? 'border-[#5a33e3] bg-[#5a33e3]/5 text-[#5a33e3] shadow-3xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    ☀️ {t('sched_afternoon')}
                    <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">13:00 - 16:00</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScheduleSuggestion('evening')}
                    className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                      scheduleSuggestion === 'evening'
                        ? 'border-[#5a33e3] bg-[#5a33e3]/5 text-[#5a33e3] shadow-3xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    🌇 {t('sched_evening')}
                    <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">17:00 - 20:00</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScheduleSuggestion('custom')}
                    className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
                      scheduleSuggestion === 'custom'
                        ? 'border-[#5a33e3] bg-[#5a33e3]/5 text-[#5a33e3] shadow-3xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    ✏️ {t('sched_custom')}
                    <span className="block text-[10px] text-slate-400 font-semibold mt-0.5">
                      {language === 'fr' ? 'Détails ci-dessous' : 'المزيد من التفاصيل بالأسفل'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Text Area for custom timing suggestions */}
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1.5 text-start">
                  {t('sched_custom_label')}
                </label>
                <textarea
                  value={scheduleCustomText}
                  onChange={(e) => setScheduleCustomText(e.target.value)}
                  placeholder={t('sched_custom_placeholder')}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#5a33e3] text-start h-18 resize-none text-slate-700"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button"
                  onClick={() => setShowScheduleSelectorModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-2xl transition-colors"
                >
                  {t('sched_cancel')}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-[#5a33e3] hover:bg-[#4323cc] text-white text-xs font-bold rounded-2xl shadow-xs transition-colors"
                >
                  {t('sched_submit')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Interactive Quiz Player Modal */}
      {showQuizModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[32px] max-w-2xl w-full p-6 space-y-4 shadow-xl border border-slate-100 max-h-[85vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="text-start">
                <h4 className="text-xs font-black text-[#24B1B1] uppercase tracking-wider">
                  {language === 'fr' ? "Quiz interactif d'évaluation" : 'اختبار تقييمي تفاعلي'}
                </h4>
                <h3 className="text-sm font-black text-slate-800 mt-0.5">
                  {activeQuiz ? activeQuiz.title : (language === 'fr' ? 'Chargement...' : 'جاري التحميل...')}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowQuizModal(false);
                  setActiveQuiz(null);
                  setActiveQuizResult(null);
                }}
                className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body */}
            {activeQuizLoading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-4 border-[#24B1B1] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-slate-400 font-bold">
                  {language === 'fr' ? 'Chargement des questions...' : 'جاري تحميل أسئلة الاختبار...'}
                </p>
              </div>
            ) : activeQuizResult ? (
              /* Score & Feedback Area */
              <div className="space-y-4 py-2 text-start">
                <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl text-center space-y-2">
                  <span className="text-[32px]">🎉</span>
                  <h3 className="font-black text-emerald-800 text-sm">
                    {activeQuizResult.alreadySubmitted 
                      ? (language === 'fr' ? 'Quiz déjà complété' : 'لقد أجبت على هذا الاختبار سابقاً')
                      : (language === 'fr' ? 'Félicitations ! Quiz terminé' : 'تهانينا! تم إكمال الاختبار')}
                  </h3>
                  <div className="text-2xl font-black text-emerald-950">
                    {activeQuizResult.score} / {activeQuizResult.totalQuestions}
                  </div>
                  <p className="text-[11px] font-bold text-emerald-700/80">
                    {language === 'fr' 
                      ? `Taux de réussite : ${Math.round((activeQuizResult.score / activeQuizResult.totalQuestions) * 100)}%`
                      : `نسبة الإجابات الصحيحة: ${Math.round((activeQuizResult.score / activeQuizResult.totalQuestions) * 100)}%`}
                  </p>
                </div>

                {/* Detail questions breakdown */}
                {activeQuizResult.details && activeQuizResult.details.length > 0 && (
                  <div className="space-y-3.5 pt-2">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1">
                      {language === 'fr' ? 'Détail des réponses :' : 'تفاصيل إجاباتك بالتفصيل:'}
                    </h4>
                    <div className="space-y-3">
                      {activeQuizResult.details.map((item: any, idx: number) => (
                        <div key={idx} className="p-4 bg-slate-50/50 rounded-xl border border-slate-150 space-y-2">
                          <div className="flex items-start justify-between gap-3 text-start">
                            <span className="text-xs font-bold text-slate-800">
                              {idx + 1}. {item.questionText}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 font-mono ${
                              item.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {item.isCorrect ? (language === 'fr' ? 'Correct' : 'صحيح') : (language === 'fr' ? 'Incorrect' : 'خاطئ')}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                            {item.options.map((opt: string, optIdx: number) => {
                              const isStudentPick = item.studentAnswerIndex === optIdx;
                              const isCorrect = item.correctOptionIndex === optIdx;
                              return (
                                <div 
                                  key={optIdx} 
                                  className={`px-3 py-2 rounded-lg border flex items-center justify-between font-bold ${
                                    isCorrect 
                                      ? 'border-emerald-500 bg-emerald-50/30 text-emerald-800' 
                                      : isStudentPick 
                                        ? 'border-red-400 bg-red-50/30 text-red-800' 
                                        : 'border-slate-200 bg-white text-slate-500'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {isCorrect && <span className="text-emerald-600 text-[10px] font-black">✓ Correct</span>}
                                  {!isCorrect && isStudentPick && <span className="text-red-500 text-[10px] font-black">✗ Faux</span>}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      setShowQuizModal(false);
                      setActiveQuiz(null);
                      setActiveQuizResult(null);
                    }}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl cursor-pointer"
                  >
                    {language === 'fr' ? 'Fermer' : 'إغلاق النافذة'}
                  </button>
                </div>
              </div>
            ) : activeQuiz ? (
              /* Active Test Playing */
              <div className="space-y-4 py-2 text-start">
                <div className="space-y-5 max-h-[50vh] overflow-y-auto pr-1">
                  {activeQuiz.questions.map((q: any, qIdx: number) => (
                    <div key={qIdx} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-150 space-y-3">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                        <span className="text-[11px] font-black text-[#24B1B1] uppercase tracking-wider">
                          {language === 'fr' ? `Question ${qIdx + 1} sur ${activeQuiz.questions.length}` : `السؤال ${qIdx + 1} من أصل ${activeQuiz.questions.length}`}
                        </span>
                      </div>

                      <h4 className="text-xs font-extrabold text-slate-800 leading-relaxed text-start">
                        {q.questionText}
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt: string, optIdx: number) => {
                          const isSelected = activeQuizAnswers[qIdx] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                const updated = [...activeQuizAnswers];
                                updated[qIdx] = optIdx;
                                setActiveQuizAnswers(updated);
                              }}
                              className={`w-full p-3 rounded-xl border text-start text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                                isSelected 
                                  ? 'border-[#24B1B1] bg-[#24B1B1]/5 text-slate-900 shadow-3xs' 
                                  : 'border-slate-200 bg-white hover:border-[#24B1B1]/50 text-slate-600'
                              }`}
                            >
                              <span>{opt}</span>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected 
                                  ? 'border-[#24B1B1] bg-[#24B1B1] text-white' 
                                  : 'border-slate-300'
                              }`}>
                                {isSelected && <span className="text-[8px] font-black">✓</span>}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Submitter Action */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuizModal(false);
                      setActiveQuiz(null);
                    }}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                  >
                    {language === 'fr' ? 'Annuler' : 'إلغاء'}
                  </button>
                  <button
                    onClick={handleSubmitQuizAnswers}
                    disabled={activeQuizSubmitting}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                  >
                    {activeQuizSubmitting && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    <span>{language === 'fr' ? 'Soumettre mes réponses' : 'تقديم وتصحيح إجاباتي'}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </motion.div>
        </div>
      )}

    </div>
  );
}
