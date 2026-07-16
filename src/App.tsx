import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

import { User } from './types';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import StudentDashboard from './components/StudentDashboard';
import CourseDetail from './components/CourseDetail';
import SessionsList from './components/SessionsList';
import ChatPage from './components/ChatPage';
import Certificate from './components/Certificate';
import TeacherDashboard from './components/TeacherDashboard';
import AdminPanel from './components/AdminPanel';
import PaymentPage from './components/PaymentPage';
import { useLanguage } from './context/LanguageContext';
import { 
  connectSocket, 
  disconnectSocket, 
  onMessage, 
  onNotification, 
  onEnrollmentApproved, 
  onPaymentApproved, 
  onConflict 
} from './services/socket';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('login');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pendingPaymentEnrollmentId, setPendingPaymentEnrollmentId] = useState<string | null>(null);
  const [paymentBannerDismissed, setPaymentBannerDismissed] = useState<boolean>(false);
  const { t, language, dir } = useLanguage();

  useEffect(() => {
    if (pendingPaymentEnrollmentId) {
      setPaymentBannerDismissed(false);
    }
  }, [pendingPaymentEnrollmentId]);

  const checkPendingPayments = async (userId: string) => {
    try {
      const token = localStorage.getItem('academy_token');
      if (!token) return;
      const res = await fetch('/api/enrollments/all_mine', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const enrollments = await res.json();
        const pendingPay = enrollments.find((e: any) => e.status === 'pending_payment');
        if (pendingPay) {
          setPendingPaymentEnrollmentId(pendingPay.id);
        } else {
          setPendingPaymentEnrollmentId(null);
        }
      }
    } catch (err) {
      console.error('Error checking pending payments:', err);
    }
  };

  // Connect to Sockets & Handle Events
  useEffect(() => {
    if (currentUser) {
      const token = localStorage.getItem('academy_token') || `token-${currentUser.id}`;
      connectSocket(token, currentUser.id);

      const unmsg = onMessage((data) => {
        showToast(
          language === 'fr' 
            ? `Nouveau message de ${data.senderName || 'Administration'}` 
            : `رسالة جديدة من ${data.senderName || 'الإدارة'}`, 
          'info'
        );
        window.dispatchEvent(new CustomEvent('academy_new_message', { detail: data }));
      });

      const unnotif = onNotification((data) => {
        showToast(data.message, 'info');
        window.dispatchEvent(new CustomEvent('academy_new_notification', { detail: data }));
      });

      const unapproved = onEnrollmentApproved((data) => {
        showToast(
          language === 'fr' 
            ? 'Votre inscription a été acceptée ! Veuillez finaliser le paiement.' 
            : 'تمت الموافقة على طلب تسجيلك! يرجى إتمام عملية الدفع لتفعيل الكورس.', 
          'success'
        );
        checkPendingPayments(currentUser.id);
        window.dispatchEvent(new Event('academy_enrollment_approved'));
      });

      const unpay = onPaymentApproved((data) => {
        showToast(
          language === 'fr' 
            ? 'Votre paiement a été validé ! Le cours est actif.' 
            : 'تمت الموافقة على إثبات الدفع بنجاح! تم تفعيل كورس الدعم بالكامل الآن.', 
          'success'
        );
        setPendingPaymentEnrollmentId(null);
        setCurrentView('explore');
        window.dispatchEvent(new Event('academy_payment_approved'));
      });

      const unconflict = onConflict((data) => {
        if (currentUser.role === 'admin') {
          showToast(
            language === 'fr' 
              ? `Alerte conflit détectée: ${data.count} chevauchement(s)` 
              : `تنبيه تعارض مواعيد: تم رصد ${data.count} تعارض في حصص الطلاب!`, 
            'error'
          );
          window.dispatchEvent(new CustomEvent('academy_conflict_alert', { detail: data }));
        }
      });

      // Run pending payments check for students
      if (currentUser.role === 'student') {
        checkPendingPayments(currentUser.id);
      }

      return () => {
        unmsg();
        unnotif();
        unapproved();
        unpay();
        unconflict();
        disconnectSocket();
      };
    }
  }, [currentUser, language]);

  // Load persistent user state on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('academy_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        setCurrentUser(parsed);
        // Redirect to appropriate starting view based on role
        if (parsed.role === 'admin') {
          setCurrentView('admin-panel');
        } else if (parsed.role === 'teacher') {
          setCurrentView('teacher-dashboard');
        } else {
          setCurrentView('explore');
        }
      } catch (err) {
        console.error('Failed to parse persistent session data:', err);
      }
    }
  }, []);

  // Global Toast Handler
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newToast: Toast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    // Self-destruct toast after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('academy_user', JSON.stringify(user));
    
    if (user.role === 'admin') {
      setCurrentView('admin-panel');
    } else if (user.role === 'teacher') {
      setCurrentView('teacher-dashboard');
    } else {
      setCurrentView('explore');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedCourseId(null);
    setCurrentView('login');
    localStorage.removeItem('academy_user');
    showToast(t('logout_success'), 'info');
  };

  const handleViewCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setCurrentView('course-detail');
  };

  const handleViewCertificate = (courseId: string) => {
    setSelectedCourseId(courseId);
    setCurrentView('certificate');
  };

  const handleViewChange = (viewId: string) => {
    setSelectedCourseId(null);
    setCurrentView(viewId);
  };

  // Main View Switcher
  const renderView = () => {
    if (!currentUser) {
      return <Login onLoginSuccess={handleLoginSuccess} showToast={showToast} />;
    }

    switch (currentView) {
      // Student Views
      case 'dashboard':
      case 'explore':
      case 'learn':
      case 'library':
      case 'nanoskills':
      case 'certificates':
      case 'payments':
        return (
          <StudentDashboard 
            user={currentUser} 
            activeTab={currentView}
            onViewCourse={handleViewCourse}
            onViewSessions={() => setCurrentView('sessions')}
            showToast={showToast}
          />
        );
      case 'course-detail':
        return selectedCourseId ? (
          <CourseDetail 
            courseId={selectedCourseId} 
            user={currentUser}
            onBack={() => {
              if (currentUser.role === 'teacher') {
                setCurrentView('teacher-dashboard');
              } else {
                setCurrentView('explore');
              }
              setSelectedCourseId(null);
            }}
            onViewCertificate={handleViewCertificate}
            showToast={showToast}
          />
        ) : null;
      case 'sessions':
        return (
          <SessionsList 
            user={currentUser}
            onBack={() => setCurrentView('explore')}
            showToast={showToast}
          />
        );
      case 'certificate':
        return selectedCourseId ? (
          <Certificate 
            courseId={selectedCourseId}
            user={currentUser}
            onBack={() => setCurrentView('course-detail')}
            showToast={showToast}
          />
        ) : null;

      // Teacher Views
      case 'teacher-dashboard':
        return (
          <TeacherDashboard 
            user={currentUser}
            showToast={showToast}
            onSelectView={setCurrentView}
          />
        );

      // Admin Views
      case 'admin-panel':
        return (
          <AdminPanel 
            user={currentUser}
            showToast={showToast}
          />
        );

      // Chat View (Shared by all active roles)
      case 'chat':
        return (
          <ChatPage 
            user={currentUser}
            showToast={showToast}
          />
        );

      case 'payment':
        return pendingPaymentEnrollmentId ? (
          <PaymentPage 
            enrollmentId={pendingPaymentEnrollmentId}
            onSuccess={() => {
              showToast(language === 'fr' ? 'Preuve soumise !' : 'تم إرسال الإيصال !', 'success');
              checkPendingPayments(currentUser.id);
            }}
            showToast={showToast}
            onLogout={handleLogout}
          />
        ) : (
          <div className="p-8 text-center text-slate-500 font-bold">
            {language === 'fr' ? 'Aucun paiement en attente.' : 'لا توجد دفعات معلقة حالياً.'}
          </div>
        );

      default:
        return <div className="p-8 text-center text-text-muted">View under construction...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm flex flex-col font-sans text-text-primary antialiased">
      
      {/* If logged in, wrap view in standard sidebar layouts */}
      {currentUser ? (
        <div className="flex-1 flex flex-col md:flex-row relative">
          
          {/* Sidebar drawer */}
          <Sidebar 
            user={currentUser}
            currentView={currentView}
            onViewChange={handleViewChange}
            onLogout={handleLogout}
            pendingPaymentEnrollmentId={pendingPaymentEnrollmentId}
          />

          {/* Main workspace frame */}
          <main className={`flex-1 flex flex-col min-w-0 ${currentUser.role === 'student' ? 'bg-[#f4f6fc]' : 'bg-white'} md:rounded-l-[24px] shadow-[-10px_0_30px_rgba(0,0,0,0.05)] overflow-x-hidden relative`}>
            {currentUser.role === 'student' && pendingPaymentEnrollmentId && currentView !== 'payments' && !paymentBannerDismissed && (
              <div className="bg-[#24B1B1] text-white px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-bold font-sans shadow-xs z-30 animate-fadeIn relative shrink-0 gap-3 border-b border-[#1b8a8a]">
                <div className="flex items-center gap-2.5">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[9px] uppercase font-mono animate-pulse tracking-wide shrink-0">Action Required</span>
                  <span className="text-white/95 leading-relaxed text-[11px] font-extrabold">
                    {language === 'fr' 
                      ? 'Veuillez finaliser le paiement pour activer votre cours et commencer à étudier.' 
                      : 'يرجى إتمام عملية الدفع وتزويدنا بوصل التحويل CCP لتفعيل كورس الدعم الخاص بك.'}
                  </span>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end shrink-0">
                  <button
                    onClick={() => handleViewChange('payments')}
                    className="bg-white text-[#24B1B1] hover:bg-slate-50 px-4 py-2 rounded-xl text-[10px] font-black transition-all cursor-pointer shadow-3xs"
                  >
                    {language === 'fr' ? 'Payer maintenant' : 'إرسال إثبات الدفع'}
                  </button>
                  <button
                    onClick={() => setPaymentBannerDismissed(true)}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer text-white/80 hover:text-white shrink-0"
                    title={language === 'fr' ? 'Masquer' : 'إخفاء'}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            )}
            {renderView()}
          </main>
        </div>
      ) : (
        /* If logged out, show centered login frame */
        <div className="flex-1">
          {renderView()}
        </div>
      )}

      {/* Floating Global Toast Notification Area */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className="pointer-events-auto w-full bg-white rounded-xl shadow-lg border border-slate-100 p-4 flex items-start gap-3.5 relative overflow-hidden"
              id={`toast-item-${toast.id}`}
            >
              {/* Type Accent indicators */}
              {toast.type === 'success' && <CheckCircle className="text-primary shrink-0" size={18} />}
              {toast.type === 'error' && <AlertCircle className="text-red-500 shrink-0" size={18} />}
              {toast.type === 'info' && <Info className="text-secondary shrink-0" size={18} />}

              <div className="flex-1 pr-4">
                <p className="text-xs text-text-primary leading-normal font-sans font-medium">
                  {toast.message}
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 absolute top-3.5 right-3.5 transition-colors"
                aria-label="Close notification"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
