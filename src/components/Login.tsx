import React, { useState } from 'react';
import { Lock, Mail, ShieldAlert, Globe } from 'lucide-react';
import { User } from '../types';
// @ts-ignore
import academyLogo from '../assets/images/academy_logo_1782691501507.jpg';
import { useLanguage } from '../context/LanguageContext';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function Login({ onLoginSuccess, showToast }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, language, setLanguage, dir } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t('fill_fields'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Also store token if present
      if (data.token) {
        localStorage.setItem('academy_token', data.token);
      }

      showToast(t('welcome_message', { name: data.user.name }), 'success');
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'An error occurred during sign in.');
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !phone) {
      setError(t('fill_fields'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      if (data.token) {
        localStorage.setItem('academy_token', data.token);
      }

      showToast(language === 'fr' ? 'Compte créé avec succès !' : 'تم إنشاء الحساب بنجاح !', 'success');
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-warm/30 px-4 py-12 relative" dir={dir}>
      
      {/* Top Language Selector Bar */}
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={() => setLanguage('ar')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border flex items-center gap-1.5 ${
            language === 'ar'
              ? 'bg-[#5a33e3] border-[#5a33e3] text-white shadow-2xs'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          العربية
        </button>
        <button
          onClick={() => setLanguage('fr')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border flex items-center gap-1.5 ${
            language === 'fr'
              ? 'bg-[#5a33e3] border-[#5a33e3] text-white shadow-2xs'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Français
        </button>
      </div>

      <div className="w-full max-w-md bg-white rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-primary/10 p-8">
        {/* Header Branding */}
        <div className="flex flex-col items-center mb-8 text-center animate-fadeIn">
          <div className="w-28 h-28 rounded-full overflow-hidden mb-4 shadow-md border-2 border-primary/20 bg-white flex items-center justify-center p-1">
            <img 
              src={academyLogo} 
              alt={t('login_title')} 
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-primary font-sans tracking-tight leading-none">
            {t('login_title')}
          </h1>
          <p className="text-sm font-semibold text-text-muted mt-2 font-sans tracking-wide">
            {t('login_subtitle')}
          </p>
        </div>

        {/* Informational Access Notice */}
        <div className="mb-6 p-3 bg-surface-warm/40 text-xs text-text-primary rounded-lg border border-primary/10 flex items-start gap-2.5 shadow-2xs">
          <ShieldAlert size={16} className="text-primary shrink-0 mt-0.5 animate-pulse-subtle" />
          <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
            <span className="font-semibold text-primary">{t('private_access')}</span>
            <p className="text-text-muted mt-0.5 leading-relaxed">
              {t('login_notice')}
            </p>
          </div>
        </div>

        {/* Toggle between Login and Register */}
        <div className="flex border-b border-primary/10 mb-6 font-sans">
          <button
            type="button"
            onClick={() => { setIsRegistering(false); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-bold transition-all text-center border-b-2 ${
              !isRegistering
                ? 'border-[#5a33e3] text-[#5a33e3]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {language === 'fr' ? 'Connexion' : 'تسجيل الدخول'}
          </button>
          <button
            type="button"
            onClick={() => { setIsRegistering(true); setError(null); }}
            className={`flex-1 pb-2.5 text-xs font-bold transition-all text-center border-b-2 ${
              isRegistering
                ? 'border-[#5a33e3] text-[#5a33e3]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {language === 'fr' ? 'Créer un compte' : 'إنشاء حساب جديد'}
          </button>
        </div>

        {/* Login / Register Form */}
        <form onSubmit={isRegistering ? handleRegisterSubmit : handleSubmit} className="space-y-5" id="auth-form">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-md border border-red-100 font-medium animate-shake text-center">
              {error}
            </div>
          )}

          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5 text-start">
                {language === 'fr' ? 'Nom Complet' : 'الاسم الكامل'}
              </label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={language === 'fr' ? 'ex: Ahmed Ben' : 'مثال: أحمد بن يوسف'}
                className="w-full px-4 py-2.5 border border-primary/10 bg-surface-warm/10 hover:bg-surface-warm/20 focus:bg-white text-text-primary text-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-sans text-start"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5 text-start">
              {t('email_address')}
            </label>
            <div className="relative">
              <span className={`absolute inset-y-0 ${dir === 'rtl' ? 'right-0 pr-3' : 'left-0 pl-3'} flex items-center text-text-muted`}>
                <Mail size={16} />
              </span>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@academy.com"
                className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-primary/10 bg-surface-warm/10 hover:bg-surface-warm/20 focus:bg-white text-text-primary text-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-sans text-start`}
                required
              />
            </div>
          </div>

          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5 text-start">
                {language === 'fr' ? 'Numéro de Téléphone' : 'رقم الهاتف'}
              </label>
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0555123456"
                className="w-full px-4 py-2.5 border border-primary/10 bg-surface-warm/10 hover:bg-surface-warm/20 focus:bg-white text-text-primary text-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-sans text-start"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5 text-start">
              {t('secure_password')}
            </label>
            <div className="relative">
              <span className={`absolute inset-y-0 ${dir === 'rtl' ? 'right-0 pr-3' : 'left-0 pl-3'} flex items-center text-text-muted`}>
                <Lock size={16} />
              </span>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full ${dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-primary/10 bg-surface-warm/10 hover:bg-surface-warm/20 focus:bg-white text-text-primary text-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-sans text-start`}
                required
              />
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3 bg-[#5a33e3] hover:bg-[#4d26cc] text-white font-semibold text-sm rounded-lg shadow-2xs hover:shadow transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isRegistering ? (
              language === 'fr' ? 'Créer mon compte' : 'تأكيد التسجيل وإنشاء الحساب'
            ) : (
              t('sign_in')
            )}
          </button>
        </form>

        {/* Demo Accounts Panel */}
        <div className="mt-8 border-t border-primary/10 pt-6">
          <p className="text-[11px] font-bold text-primary uppercase tracking-widest text-center mb-3">
            Testing / Demo Credentials
          </p>
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="p-2 bg-surface-warm/40 rounded border border-primary/5 flex justify-between items-center hover:bg-surface-warm/60 transition-colors">
              <div className="text-start">
                <span className="font-semibold text-text-primary block">System Admin</span>
                <span className="text-text-muted text-[11px]">admin@academy.com</span>
              </div>
              <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">admin</span>
            </div>
            <div className="p-2 bg-surface-warm/40 rounded border border-primary/5 flex justify-between items-center hover:bg-surface-warm/60 transition-colors">
              <div className="text-start">
                <span className="font-semibold text-text-primary block">Lead Teacher (Sarah)</span>
                <span className="text-text-muted text-[11px]">sarah@academy.com</span>
              </div>
              <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">teacher</span>
            </div>
            <div className="p-2 bg-surface-warm/40 rounded border border-primary/5 flex justify-between items-center hover:bg-surface-warm/60 transition-colors">
              <div className="text-start">
                <span className="font-semibold text-text-primary block">Enrolled Student (Alex)</span>
                <span className="text-text-muted text-[11px]">alex@academy.com</span>
              </div>
              <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded font-mono font-bold">student</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
