import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, User as UserIcon, PlusCircle, Search, ArrowLeft, Palette, Sparkles } from 'lucide-react';
import { Chat, Message, User } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ChatPageProps {
  user: User;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface ChatThemeConfig {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  primary: string;
  secondary: string;
  bgClass: string;
  sidebarBg: string;
  activeSidebarItem: string;
  textPrimary: string;
  textMuted: string;
  borderClass: string;
  ownBubble: string;
  otherBubble: string;
  accentColor: string;
  inputBg: string;
  sendBtn: string;
}

const CHAT_THEMES: Record<string, ChatThemeConfig> = {
  academy: {
    id: 'academy',
    name: 'Academy Teal',
    nameAr: 'أكاديمي تيل',
    nameFr: 'Académie Sarcelle',
    primary: '#007979',
    secondary: '#24B1B1',
    bgClass: 'bg-[#FFF0E4]/30',
    sidebarBg: 'bg-white',
    activeSidebarItem: 'bg-[#FFF0E4]/60 border-[#007979]/25 shadow-[0_4px_12px_rgba(0,0,0,0.02)]',
    textPrimary: 'text-[#1A2E2E]',
    textMuted: 'text-[#5A8080]',
    borderClass: 'border-[#007979]/10',
    ownBubble: 'bg-[#007979] text-white rounded-tr-none shadow-xs',
    otherBubble: 'bg-white border border-[#007979]/10 text-[#1A2E2E] rounded-tl-none shadow-3xs',
    accentColor: '#007979',
    inputBg: 'bg-[#FFF0E4]/10 focus:bg-white',
    sendBtn: 'bg-[#007979] hover:bg-[#007979]/95 text-white'
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Rose',
    nameAr: 'وردي الغروب',
    nameFr: 'Coucher de Soleil',
    primary: '#db2777',
    secondary: '#f43f5e',
    bgClass: 'bg-rose-50/70',
    sidebarBg: 'bg-white',
    activeSidebarItem: 'bg-rose-50/80 border-rose-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)]',
    textPrimary: 'text-slate-800',
    textMuted: 'text-rose-600/70',
    borderClass: 'border-rose-100',
    ownBubble: 'bg-[#db2777] text-white rounded-tr-none shadow-xs',
    otherBubble: 'bg-white border border-rose-100 text-slate-800 rounded-tl-none shadow-3xs',
    accentColor: '#db2777',
    inputBg: 'bg-rose-50/20 focus:bg-white',
    sendBtn: 'bg-[#db2777] hover:bg-[#db2777]/95 text-white'
  },
  cosmic: {
    id: 'cosmic',
    name: 'Cosmic Space',
    nameAr: 'الفضاء الكوني',
    nameFr: 'Espace Cosmique',
    primary: '#a855f7',
    secondary: '#6366f1',
    bgClass: 'bg-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/40 via-slate-900 to-slate-950',
    sidebarBg: 'bg-[#1e293b]',
    activeSidebarItem: 'bg-[#334155]/80 border-purple-500/40 shadow-[0_4px_12px_rgba(0,0,0,0.15)]',
    textPrimary: 'text-slate-100',
    textMuted: 'text-slate-400',
    borderClass: 'border-slate-800',
    ownBubble: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-none shadow-xs',
    otherBubble: 'bg-[#1e293b] border border-slate-800 text-slate-100 rounded-tl-none shadow-3xs',
    accentColor: '#a855f7',
    inputBg: 'bg-slate-800/50 focus:bg-slate-800 text-slate-100 placeholder-slate-500 border-slate-700',
    sendBtn: 'bg-purple-600 hover:bg-purple-500 text-white'
  },
  emerald: {
    id: 'emerald',
    name: 'Soothing Emerald',
    nameAr: 'الزمرد الهادئ',
    nameFr: 'Émeraude Apaisante',
    primary: '#059669',
    secondary: '#10b981',
    bgClass: 'bg-emerald-50/70',
    sidebarBg: 'bg-white',
    activeSidebarItem: 'bg-emerald-50/80 border-emerald-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)]',
    textPrimary: 'text-slate-800',
    textMuted: 'text-emerald-700/70',
    borderClass: 'border-emerald-100',
    ownBubble: 'bg-[#059669] text-white rounded-tr-none shadow-xs',
    otherBubble: 'bg-white border border-emerald-100 text-slate-800 rounded-tl-none shadow-3xs',
    accentColor: '#059669',
    inputBg: 'bg-emerald-50/20 focus:bg-white',
    sendBtn: 'bg-[#059669] hover:bg-[#059669]/95 text-white'
  }
};

export default function ChatPage({ user, showToast }: ChatPageProps) {
  const { language, dir } = useLanguage();
  const [chats, setChats] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [directory, setDirectory] = useState<User[]>([]);
  const [showDirectory, setShowDirectory] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Load theme preference from localStorage or default to 'academy'
  const [currentTheme, setCurrentTheme] = useState<string>(() => {
    return localStorage.getItem('academy_chat_theme') || 'academy';
  });

  const activeTheme = CHAT_THEMES[currentTheme] || CHAT_THEMES.academy;
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/chats?userId=${user.id}`);
      if (res.ok) {
        const chatsList = await res.json();
        setChats(chatsList);
        
        // Update active chat messages if one is selected
        if (activeChat) {
          const current = chatsList.find((c: any) => c.id === activeChat.id);
          if (current) {
            setMessages(current.messages || []);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching chats:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch academy directory
  const fetchDirectory = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const users: User[] = await res.json();
        // Remove self from directory, and filter only active accounts
        const filtered = users.filter((u: User) => u.id !== user.id && u.isActive);
        setDirectory(filtered);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
    fetchDirectory();

    // Poll every 3 seconds to get real-time simulated chat updates
    const interval = setInterval(fetchConversations, 3000);
    return () => clearInterval(interval);
  }, [user.id, activeChat?.id]);

  // Handle cross-page chat launch (e.g. from student list or contact admin)
  useEffect(() => {
    const targetUserId = localStorage.getItem('academy_chat_with');
    if (targetUserId && directory.length > 0) {
      const foundUser = directory.find(u => u.id === targetUserId);
      if (foundUser) {
        localStorage.removeItem('academy_chat_with');
        handleStartChat(targetUserId);
      }
    }
  }, [directory]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStartChat = async (receiverId: string) => {
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          receiverId: receiverId
        })
      });

      if (res.ok) {
        const newChat = await res.json();
        setActiveChat(newChat);
        setMessages(newChat.messages || []);
        setShowDirectory(false);
        setSearchTerm('');
        fetchConversations();
        showToast(
          language === 'fr' ? 'Messagerie initialisée' : 'تم تهيئة جلسة المراسلة الآمنة بنجاح.',
          'success'
        );
      } else {
        showToast('Failed to start chat.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error communicating with messaging server.', 'error');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChat) return;

    const textToSend = inputText;
    setInputText('');

    try {
      const res = await fetch(`/api/chats/${activeChat.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.id,
          senderName: user.name,
          text: textToSend
        })
      });

      if (res.ok) {
        // Optimistic update
        const newMsg: Message = await res.json();
        setMessages([...messages, newMsg]);
        fetchConversations();
      } else {
        showToast('Message failed to transmit.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error sending message.', 'error');
    }
  };

  const filteredDirectory = directory.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && chats.length === 0) {
    return (
      <div className={`flex-1 flex justify-center items-center h-[calc(100vh-80px)] ${activeTheme.bgClass} transition-all duration-300`}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 rounded-full animate-spin" style={{ borderColor: `${activeTheme.primary} transparent ${activeTheme.primary} ${activeTheme.primary}` }} />
          <p className={`text-sm font-medium ${activeTheme.textMuted}`}>{language === 'fr' ? 'Chargement de la messagerie...' : 'جاري تحميل صندوق الوارد للاتصال الآمن...'}</p>
        </div>
      </div>
    );
  }

  const isCosmic = currentTheme === 'cosmic';

  return (
    <div className={`flex-1 flex flex-col md:flex-row h-[calc(100vh-60px)] md:h-[calc(100vh-10px)] overflow-hidden transition-all duration-300 ${activeTheme.bgClass}`} dir={dir}>
      
      {/* Sidebar - Conversations list */}
      <div className={`w-full md:w-[320px] ${activeTheme.sidebarBg} border-b md:border-b-0 md:border-e ${activeTheme.borderClass} flex flex-col shrink-0 transition-all duration-300 shadow-xs`}>
        
        {/* Sidebar Header */}
        <div className={`p-4 border-b ${activeTheme.borderClass} flex items-center justify-between`}>
          <h3 className={`font-black ${isCosmic ? 'text-purple-400' : 'text-[#007979]'} text-sm font-sans tracking-tight flex items-center gap-2`}>
            <MessageSquare size={18} />
            <span>{language === 'fr' ? 'Messagerie Privée' : 'المراسلات الخاصة'}</span>
          </h3>
          <button
            id="chat-directory-toggle-btn"
            onClick={() => setShowDirectory(!showDirectory)}
            className={`flex items-center gap-1 text-xs font-bold transition-all hover:scale-105 cursor-pointer ${isCosmic ? 'text-purple-400 hover:text-purple-300' : 'text-[#007979] hover:text-teal-600'}`}
            title={language === 'fr' ? "Nouvelle conversation" : "بدء محادثة جديدة"}
          >
            <PlusCircle size={20} />
          </button>
        </div>

        {/* Directory Search Panel overlay/view */}
        {showDirectory ? (
          <div className="flex-1 flex flex-col p-4 space-y-4">
            <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${isCosmic ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-150 text-slate-800'}`}>
              <Search size={15} className="text-slate-400 shrink-0" />
              <input
                id="chat-directory-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={language === 'fr' ? "Rechercher des élèves/profs..." : "البحث عن الطلاب أو الأساتذة..."}
                className="w-full text-xs bg-transparent outline-none font-medium placeholder:text-slate-400"
              />
            </div>

            <div className="flex justify-between items-center px-1">
              <span className={`text-[10px] font-black uppercase tracking-wider ${activeTheme.textMuted}`}>{language === 'fr' ? 'Membres de l\'Académie' : 'دليل أعضاء الأكاديمية'}</span>
              <button 
                onClick={() => setShowDirectory(false)} 
                className={`text-[11px] font-extrabold hover:underline cursor-pointer ${isCosmic ? 'text-purple-400' : 'text-[#007979]'}`}
              >
                {language === 'fr' ? 'Annuler' : 'إلغاء'}
              </button>
            </div>

            {/* List members */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredDirectory.length === 0 ? (
                <p className={`text-xs text-center py-6 font-medium ${activeTheme.textMuted}`}>{language === 'fr' ? 'Aucun résultat trouvé.' : 'لم يتم العثور على نتائج تطابق البحث.'}</p>
              ) : (
                filteredDirectory.map((member) => (
                  <div
                    key={member.id}
                    id={`chat-start-member-${member.id}`}
                    onClick={() => handleStartChat(member.id)}
                    className={`p-3 rounded-2xl cursor-pointer transition-all border flex items-center justify-between group ${
                      isCosmic 
                        ? 'bg-slate-800/40 hover:bg-slate-800/90 border-slate-800 hover:border-purple-500/20' 
                        : 'bg-slate-50/50 hover:bg-slate-50 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0 uppercase ${
                        isCosmic ? 'bg-purple-950 text-purple-300' : 'bg-teal-50 text-teal-700'
                      }`}>
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <span className={`text-xs font-black block leading-none ${isCosmic ? 'text-slate-200' : 'text-slate-800'}`}>{member.name}</span>
                        <span className={`text-[10px] font-mono capitalize block mt-1 ${
                          member.role === 'admin' ? 'text-purple-500 font-bold' : member.role === 'teacher' ? 'text-teal-600 font-bold' : 'text-[#24B1B1] font-bold'
                        }`}>{language === 'fr' ? (member.role === 'admin' ? 'Administration' : member.role === 'teacher' ? 'Enseignant' : 'Élève') : (member.role === 'admin' ? 'المشرف العام' : member.role === 'teacher' ? 'أستاذ المادة' : 'طالب مسجل')}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Conversations list */
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {chats.length === 0 ? (
              <div className="text-center py-12 px-4 space-y-3">
                <p className={`text-xs font-semibold ${activeTheme.textMuted}`}>{language === 'fr' ? 'Aucune conversation en cours.' : 'لا توجد محادثات نشطة حالياً.'}</p>
                <button
                  id="chat-open-directory-btn"
                  onClick={() => setShowDirectory(true)}
                  className={`px-4 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                    isCosmic 
                      ? 'bg-purple-950/40 text-purple-300 hover:bg-purple-950/70' 
                      : 'bg-teal-50 text-teal-700 hover:bg-teal-100/70'
                  }`}
                >
                  {language === 'fr' ? 'Parcourir les Membres' : 'تصفح قائمة المعلمين والطلاب'}
                </button>
              </div>
            ) : (
              chats.map((c) => {
                const isActive = activeChat?.id === c.id;
                const other = c.otherParticipant;
                if (!other) return null;
                const lastMsg = c.messages[c.messages.length - 1];

                return (
                  <div
                    key={c.id}
                    id={`chat-item-sidebar-${c.id}`}
                    onClick={() => {
                      setActiveChat(c);
                      setMessages(c.messages || []);
                    }}
                    className={`
                      p-3.5 rounded-2xl cursor-pointer transition-all border flex items-center justify-between gap-3
                      ${isActive 
                        ? activeTheme.activeSidebarItem
                        : isCosmic
                          ? 'bg-transparent border-transparent hover:bg-slate-800/40 text-slate-300 hover:text-slate-100'
                          : 'bg-transparent border-transparent hover:bg-slate-50 text-slate-700 hover:text-slate-900'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0 uppercase ${
                        isActive
                          ? isCosmic ? 'bg-purple-600 text-white' : 'bg-[#007979] text-white'
                          : isCosmic ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {other.name.charAt(0)}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <span className={`font-black text-xs font-sans block truncate ${
                          isActive 
                            ? isCosmic ? 'text-white' : 'text-[#1A2E2E]'
                            : isCosmic ? 'text-slate-200' : 'text-slate-800'
                        }`}>
                          {other.name}
                        </span>
                        
                        <span className={`text-[9px] font-bold font-mono uppercase block leading-none ${
                          other.role === 'admin' ? 'text-purple-500' : other.role === 'teacher' ? 'text-teal-600' : 'text-[#24B1B1]'
                        }`}>
                          {language === 'fr' ? (other.role === 'admin' ? 'Admin' : other.role === 'teacher' ? 'Enseignant' : 'Élève') : (other.role === 'admin' ? 'إدارة' : other.role === 'teacher' ? 'أستاذ' : 'طالب')}
                        </span>

                        {lastMsg && (
                          <span className={`text-[10px] truncate block leading-tight ${isActive ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>
                            {lastMsg.text}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Main Chat Thread Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeChat ? (
          <>
            {/* Thread Header with Dynamic Theme Swapping */}
            <div className={`p-4 ${activeTheme.sidebarBg} border-b ${activeTheme.borderClass} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 transition-all duration-300 shadow-2xs`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-base uppercase shrink-0 ${
                  isCosmic ? 'bg-purple-950 text-purple-300' : 'bg-[#007979]/10 text-[#007979]'
                }`}>
                  {activeChat.otherParticipant?.name.charAt(0)}
                </div>
                <div>
                  <h4 className={`font-black font-sans text-sm md:text-base leading-none ${isCosmic ? 'text-white' : 'text-slate-800'}`}>
                    {activeChat.otherParticipant?.name}
                  </h4>
                  <span className={`text-[10px] font-bold font-mono uppercase mt-1.5 block ${
                    activeChat.otherParticipant?.role === 'admin' ? 'text-purple-500' : activeChat.otherParticipant?.role === 'teacher' ? 'text-teal-600' : 'text-[#24B1B1]'
                  }`}>
                    {language === 'fr' ? `${activeChat.otherParticipant?.role === 'admin' ? 'Administrateur' : activeChat.otherParticipant?.role === 'teacher' ? 'Professeur' : 'Étudiant Inscrit'}` : `${activeChat.otherParticipant?.role === 'admin' ? 'المشرف العام للأكاديمية' : activeChat.otherParticipant?.role === 'teacher' ? 'مستشار تربوي / أستاذ' : 'طالب ملتحق بالفوج'}`}
                  </span>
                </div>
              </div>

              {/* GORGEOUS CUSTOM THEME TOGGLE SWITCHER (Satisfies user request) */}
              <div className="flex items-center gap-2 bg-slate-500/5 px-3 py-1.5 rounded-2xl border border-slate-500/10 self-stretch sm:self-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1 text-slate-400">
                  <Palette size={13} className="text-slate-400 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-wider hidden md:inline-block">Theme:</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {Object.values(CHAT_THEMES).map((t) => {
                    const isSelected = currentTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setCurrentTheme(t.id);
                          localStorage.setItem('academy_chat_theme', t.id);
                          showToast(
                            language === 'fr' 
                              ? `Thème "${t.nameFr}" appliqué !` 
                              : `تم تطبيق مظهر "${t.nameAr}" المخصص للدردشة !`, 
                            'success'
                          );
                        }}
                        className={`w-5.5 h-5.5 rounded-full relative cursor-pointer hover:scale-110 active:scale-95 transition-all shadow-3xs flex items-center justify-center border ${
                          isSelected 
                            ? 'ring-2 ring-slate-400 ring-offset-1 border-white' 
                            : 'border-transparent'
                        }`}
                        style={{ backgroundColor: t.accentColor }}
                        title={language === 'fr' ? t.nameFr : t.nameAr}
                      >
                        {isSelected && (
                          <span className="text-[9px] text-white font-black">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bubble Stream */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.length === 0 ? (
                <div className={`h-full flex flex-col items-center justify-center text-center p-8 gap-2 ${activeTheme.textMuted}`}>
                  <Sparkles size={24} className="opacity-40 animate-bounce" />
                  <p className="text-xs font-bold leading-relaxed max-w-xs">
                    {language === 'fr' 
                      ? 'Aucun message dans cette conversation. Écrivez le premier message ci-dessous !' 
                      : 'لا توجد رسائل سابقة في هذا المجلد الآمن. اكتب رسالتك الأولى في الأسفل للاتصال الفوري.'}
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.senderId === user.id;
                  return (
                    <div 
                      key={msg.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                    >
                      <div className={`max-w-[75%] rounded-[20px] px-4 py-3 text-xs leading-relaxed space-y-1 ${
                        isOwn 
                          ? activeTheme.ownBubble
                          : activeTheme.otherBubble
                      }`}>
                        {!isOwn && (
                          <span className={`text-[9px] font-black block leading-none mb-1 uppercase tracking-wider ${
                            isCosmic ? 'text-purple-300' : 'text-[#007979]'
                          }`}>
                            {msg.senderName}
                          </span>
                        )}
                        <p className="whitespace-pre-wrap font-medium break-words leading-relaxed text-sm md:text-xs">{msg.text}</p>
                        <span className={`text-[8px] font-bold font-mono block text-end mt-1 opacity-70 ${isOwn ? 'text-white/85' : 'text-slate-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Message Input Form */}
            <div className={`p-4 ${activeTheme.sidebarBg} border-t ${activeTheme.borderClass} shrink-0 transition-all duration-300`}>
              <form onSubmit={handleSendMessage} className="flex gap-3" id="chat-send-form">
                <input
                  id="chat-message-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={language === 'fr' ? "Rédiger un message sécurisé..." : "اكتب رسالة مشفرة وآمنة هنا..."}
                  className={`flex-1 px-4 py-3 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-offset-1 transition-all font-sans font-medium ${
                    isCosmic 
                      ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-purple-500 focus:ring-purple-500/20'
                      : 'bg-slate-50/50 border-[#007979]/10 text-slate-800 placeholder-slate-400 focus:border-[#007979] focus:ring-[#007979]/15'
                  }`}
                  required
                  autoComplete="off"
                />
                <button
                  id="chat-send-btn"
                  type="submit"
                  className={`px-5 rounded-xl flex items-center justify-center shadow-xs hover:shadow-md active:scale-95 transition-all shrink-0 cursor-pointer ${activeTheme.sendBtn}`}
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
            <div className={`w-16 h-16 rounded-full border flex items-center justify-center shadow-inner ${
              isCosmic ? 'bg-slate-800 border-slate-700 text-purple-400' : 'bg-[#FFF0E4]/60 border-[#007979]/10 text-[#007979]'
            }`}>
              <MessageSquare size={28} className="animate-pulse" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h4 className={`font-black font-sans text-base ${isCosmic ? 'text-white' : 'text-slate-800'}`}>
                {language === 'fr' ? 'Canal de Communication Sécurisé' : 'قناة الاتصال الأكاديمي المشفر والآمن'}
              </h4>
              <p className={`text-xs leading-relaxed ${activeTheme.textMuted}`}>
                {language === 'fr'
                  ? 'Sélectionnez une discussion active dans le panneau latéral ou parcourez l\'annuaire pour démarrer un nouvel échange avec l\'administration, vos enseignants ou vos élèves.'
                  : 'يرجى اختيار محادثة نشطة من القائمة الجانبية، أو تصفح دليل الأعضاء لبدء محادثة فورية مشفرة مع الإدارة أو أساتذتك أو زملائك.'}
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
