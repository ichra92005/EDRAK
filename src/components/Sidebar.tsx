import React, { useState, useEffect } from 'react';
import { 
  Compass,
  BookOpen, 
  FileText, 
  Zap, 
  Award, 
  Crown, 
  Users, 
  MessageSquare,
  LogOut, 
  Menu, 
  X, 
  Settings,
  Globe,
  Clock,
  ChevronDown,
  Shield,
  HelpCircle,
  Sparkles,
  Library,
  Home
} from 'lucide-react';
import { User } from '../types';
// @ts-ignore
import academyLogo from '../assets/images/academy_logo_1782691501507.jpg';
import { useLanguage } from '../context/LanguageContext';

interface SidebarProps {
  user: User;
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  pendingPaymentEnrollmentId?: string | null;
}

export default function Sidebar({ user, currentView, onViewChange, onLogout, pendingPaymentEnrollmentId }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [timezone, setTimezone] = useState<string>('Africa/Algiers');
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const { language, setLanguage, t, dir } = useLanguage();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [showHelpBubble, setShowHelpBubble] = useState(true);

  // Dynamic live clock matching timezone selection
  useEffect(() => {
    const updateTime = () => {
      try {
        const options: Intl.DateTimeFormatOptions = {
          timeStyle: 'short',
          timeZone: timezone === 'Africa/Algiers' ? 'Africa/Algiers' : 'UTC',
          hour12: true
        };
        const formatter = new Intl.DateTimeFormat('en-US', options);
        setCurrentTime(formatter.format(new Date()));
      } catch (e) {
        // Fallback
        const now = new Date();
        setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  const [teacherCourses, setTeacherCourses] = useState<any[]>([]);
  const [coursesExpanded, setCoursesExpanded] = useState(true);

  useEffect(() => {
    if (user.role === 'teacher') {
      const fetchCourses = async () => {
        try {
          const res = await fetch('/api/courses');
          if (res.ok) {
            const data = await res.json();
            const filtered = data.filter((c: any) => c.teacherId === user.id);
            setTeacherCourses(filtered);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchCourses();
    }
  }, [user.id, user.role]);

  const getNavItems = () => {
    switch (user.role) {
      case 'admin':
        return [
          { id: 'admin-panel', label: t('nav_admin'), icon: Settings, color: 'text-purple-600' },
          { id: 'chat', label: t('nav_chat'), icon: MessageSquare, color: 'text-indigo-600' },
        ];
      case 'teacher':
        return [
          { id: 'teacher-dashboard', label: t('nav_teacher'), icon: BookOpen, color: 'text-teal-600' },
          { id: 'chat', label: t('nav_chat'), icon: MessageSquare, color: 'text-indigo-600' },
        ];
      case 'student':
      default:
        if (user.status === 'pending') {
          return [
            { id: 'explore', label: language === 'fr' ? 'Explorer les parcours' : 'استكشاف المسارات البرمجية', icon: Compass, color: 'text-[#4f46e5]' },
          ];
        }
        return [
          { id: 'dashboard', label: t('nav_dashboard'), icon: Home, color: 'text-[#6366f1]' },
          { id: 'explore', label: t('nav_explore'), icon: Compass, color: 'text-[#4f46e5]' },
          { id: 'learn', label: t('nav_learn'), icon: BookOpen, color: 'text-[#ef4444]' },
          { id: 'library', label: t('nav_library'), icon: Library, color: 'text-[#06b6d4]' },
          { id: 'certificates', label: t('nav_certificates'), icon: Award, color: 'text-[#3b82f6]' },
          { 
            id: 'payments', 
            label: t('nav_payments'), 
            icon: FileText, 
            color: 'text-[#10b981]',
            hasBadge: !!pendingPaymentEnrollmentId,
            badgeText: language === 'fr' ? 'Impayé' : 'غير مدفوع'
          },
          { id: 'chat', label: t('nav_chat'), icon: MessageSquare, color: 'text-[#a855f7]' },
        ];
    }
  };

  const navItems = getNavItems();

  const handleNavClick = (viewId: string) => {
    // If the view is placeholder-like, we can route it or show parent hub
    let targetView = viewId;
    if (viewId === 'payments' && pendingPaymentEnrollmentId) {
      targetView = 'payment';
    }
    onViewChange(targetView);
    setIsOpen(false);
  };

  const toggleTimezone = () => {
    setTimezone(prev => prev === 'Africa/Algiers' ? 'UTC' : 'Africa/Algiers');
    setTimezoneOpen(false);
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-100 w-full shadow-xs">
        <div className="flex items-center gap-2">
          {/* Edrak Academy Circular Logo */}
          <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-100 bg-white flex items-center justify-center p-0.5">
            <img 
              src={academyLogo} 
              alt={t('login_title')} 
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-[#007979] text-sm tracking-tight leading-none">{t('login_title')}</span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Edrak Academy</span>
          </div>
        </div>
        <button 
          id="mobile-menu-btn"
          onClick={() => setIsOpen(!isOpen)} 
          className="p-1.5 text-slate-600 hover:bg-slate-50 rounded-md transition-colors"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 start-0 z-50 md:sticky md:z-0
        w-[220px] bg-[#f4f6fc] border-e border-slate-100/50 flex flex-col justify-between
        transform transition-transform duration-300 md:transform-none h-screen shrink-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Top Branding & Navigation Area */}
        <div className="flex flex-col flex-1 min-h-0">
          {/* Logo Section */}
          <div className="hidden md:flex items-center gap-2.5 px-5 py-6">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200/60 bg-white flex items-center justify-center p-0.5 shadow-sm">
              <img 
                src={academyLogo} 
                alt={t('login_title')} 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-[#1A2E2E] text-sm tracking-tight leading-none">{t('login_title')}</span>
              </div>
              <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest mt-1">EDRAK ACADEMY</span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              // Active styling logic
              const isActive = currentView === item.id || 
                               (item.id === 'dashboard' && ['course-detail', 'sessions', 'certificate'].includes(currentView)) ||
                               (item.id === 'teacher-dashboard' && currentView === 'course-detail') ||
                               (item.id === 'payments' && currentView === 'payment');
              return (
                <div key={item.id} className="space-y-1">
                  <button
                    id={`nav-item-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`
                      w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold tracking-tight transition-all duration-150 relative group
                      ${isActive 
                        ? 'bg-white text-slate-800 shadow-[0_4px_12px_rgba(0,0,0,0.03)]' 
                        : 'text-slate-500 hover:bg-white/60 hover:text-slate-800'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={16} className={`${isActive ? item.color : 'text-slate-400 group-hover:text-slate-600'} transition-colors`} />
                      <span>{item.label}</span>
                    </div>
                    
                    {/* Nano Skills [NEW] badge indicator */}
                    {(item as any).hasBadge && (
                      <span className="bg-[#ef4444] text-white text-[8px] font-black px-1.5 py-0.5 rounded-full animate-pulse shadow-xs">
                        {(item as any).badgeText}
                      </span>
                    )}
                  </button>

                  {/* Collapsible courses for teachers */}
                  {item.id === 'teacher-dashboard' && user.role === 'teacher' && teacherCourses.length > 0 && (
                    <div className="pl-3 pr-1 py-1 space-y-1 animate-fadeIn">
                      <div 
                        onClick={(e) => {
                          e.stopPropagation();
                          setCoursesExpanded(!coursesExpanded);
                        }}
                        className="flex items-center justify-between px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 hover:text-slate-600 cursor-pointer select-none"
                      >
                        <span>{language === 'fr' ? 'Mes Classes / Séries' : 'الأقسام والسنوات'}</span>
                        <ChevronDown size={10} className={`transform transition-transform duration-150 ${coursesExpanded ? 'rotate-180' : ''}`} />
                      </div>
                      
                      {coursesExpanded && (
                        <div className="space-y-0.5 border-l border-slate-200/60 ml-2 pl-2">
                          {teacherCourses.map((c) => {
                            const isCourseActive = currentView === 'teacher-dashboard' && localStorage.getItem('academy_active_course') === c.id;
                            const displayTitle = language === 'fr' 
                              ? (c.id === 'course-1' ? '1ère Année (Maths)' : '2ème Année (Français)')
                              : (c.id === 'course-1' ? 'السنة الأولى (رياضيات)' : 'السنة الثانية (فرنسية)');

                            return (
                              <button
                                key={c.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  localStorage.setItem('academy_active_course', c.id);
                                  window.dispatchEvent(new CustomEvent('teacher_select_course', { detail: { courseId: c.id } }));
                                  handleNavClick('teacher-dashboard');
                                }}
                                className={`
                                  w-full text-start px-2 py-1.5 rounded-lg text-[11px] font-bold truncate transition-colors flex items-center justify-between
                                  ${isCourseActive
                                    ? 'bg-[#24B1B1]/10 text-[#24B1B1]'
                                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                                  }
                                `}
                              >
                                <span>{displayTitle}</span>
                                <span className="text-[8px] bg-slate-200/60 px-1.5 py-0.5 rounded text-slate-500 font-mono scale-90">
                                  {c.id === 'course-1' ? '1st' : '2nd'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Panel with Timezone, Language & Help Bubble */}
        <div className="p-4 space-y-4 border-t border-slate-100 bg-[#f4f6fc]">

          {/* Timezone Switcher */}
          <div className="relative">
            <button 
              onClick={() => setTimezoneOpen(!timezoneOpen)}
              className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:bg-white/60 p-2 rounded-xl transition-all"
            >
              <div className="flex items-center gap-2">
                <Clock size={13} className="text-slate-400" />
                <span className="truncate">{currentTime} {timezone === 'Africa/Algiers' ? t('algiers') : t('greenwich')}</span>
              </div>
              <ChevronDown size={11} className="text-slate-400" />
            </button>
            
            {timezoneOpen && (
              <div className="absolute bottom-10 left-0 w-full bg-white border border-slate-100 rounded-xl shadow-lg z-50 p-1.5 text-xs">
                <button 
                  onClick={toggleTimezone}
                  className="w-full text-start px-2 py-1.5 rounded-lg hover:bg-slate-50 font-bold text-slate-700"
                >
                  {t('change_timezone')}
                </button>
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="relative">
            <button 
              onClick={() => setLanguageOpen(!languageOpen)}
              className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:bg-white/60 p-2 rounded-xl transition-all"
            >
              <div className="flex items-center gap-2">
                <Globe size={13} className="text-slate-400" />
                <span>{language === 'ar' ? 'العربية' : 'Français'}</span>
              </div>
              <ChevronDown size={11} className="text-slate-400" />
            </button>
            
            {languageOpen && (
              <div className="absolute bottom-10 left-0 w-full bg-white border border-slate-100 rounded-xl shadow-lg z-50 p-1.5 text-xs">
                {[
                  { code: 'ar' as const, label: 'العربية' },
                  { code: 'fr' as const, label: 'Français' }
                ].map((lang) => (
                  <button 
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setLanguageOpen(false);
                    }}
                    className="w-full text-start px-2 py-1.5 rounded-lg hover:bg-slate-50 font-bold text-slate-700"
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Signout */}
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-all mt-1"
          >
            <LogOut size={13} />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
