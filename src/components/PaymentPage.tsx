import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileText, CreditCard, ExternalLink, Phone, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface PaymentPageProps {
  enrollmentId: string;
  onSuccess: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onLogout: () => void;
}

interface EnrollmentInfo {
  id: string;
  courseId: string;
  courseTitleAr: string;
  courseTitleFr: string;
  price: number;
  status: string;
}

export default function PaymentPage({ enrollmentId, onSuccess, showToast, onLogout }: PaymentPageProps) {
  const { language, dir } = useLanguage();
  const [enrollment, setEnrollment] = useState<EnrollmentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch enrollment details on mount
  useEffect(() => {
    const fetchEnrollment = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('academy_token');
        const res = await fetch(`/api/enrollments/all_mine`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error('Failed to fetch enrollments');
        const data = await res.json();
        const found = data.find((e: any) => e.id === enrollmentId);
        if (found) {
          setEnrollment({
            id: found.id,
            courseId: found.courseId,
            courseTitleAr: found.courseTitleAr || found.courseName || 'كورس الدعم المخصص',
            courseTitleFr: found.courseTitleFr || found.courseName || 'Cours de soutien scolaire',
            price: found.price || 4500, // default school premium price
            status: found.status
          });
          if (found.status === 'active') {
            setHasSubmitted(true);
          }
        } else {
          setError('Enrollment not found');
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An error occurred while fetching details');
      } finally {
        setLoading(false);
      }
    };

    if (enrollmentId) {
      fetchEnrollment();
    }
  }, [enrollmentId]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      showToast(
        language === 'fr' 
          ? 'La taille du fichier ne doit pas dépasser 10 Mo' 
          : 'حجم الملف يجب ألا يتجاوز 10 ميغابايت', 
        'error'
      );
      return;
    }
    setSelectedFile(file);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError(language === 'fr' ? 'Veuillez sélectionner un fichier de preuve' : 'يرجى اختيار ملف إثبات الدفع أولاً');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Base64 encode file
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const token = localStorage.getItem('academy_token');
        
        const response = await fetch('/api/payments/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            enrollment_id: enrollmentId,
            fileData: base64data,
            fileName: selectedFile.name
          })
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Failed to submit payment');
        }

        setHasSubmitted(true);
        showToast(
          language === 'fr' 
            ? 'Preuve de paiement soumise avec succès !' 
            : 'تم إرسال إثبات الدفع بنجاح !', 
          'success'
        );
        onSuccess();
      };
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during payment proof upload');
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F2FF] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-[#4DA8DA] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">
            {language === 'fr' ? 'Chargement des détails de paiement...' : 'جاري تحميل تفاصيل الدفع...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F2FF] py-12 px-4 sm:px-6 lg:px-8 font-sans" dir={dir}>
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header card with locked status info */}
        <div className="bg-white rounded-3xl border border-blue-100 p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-400 to-[#4DA8DA] opacity-15 rounded-bl-full" />
          
          <div className="space-y-2 text-start relative z-10">
            <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
              {language === 'fr' ? 'Paiement En Attente' : 'في انتظار تأكيد الدفع'}
            </span>
            <h1 className="text-2xl font-extrabold text-slate-800">
              {language === 'fr' ? 'Finalisez votre inscription' : 'أكمل عملية الدفع والتفعيل'}
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              {language === 'fr' 
                ? 'Pour activer votre accès complet au tableau de bord Edrak Academy, veuillez régler vos frais pédagogiques par virement ou CCP.' 
                : 'لتفعيل حسابك بشكل كامل والدخول إلى لوحة التحكم للدروس المباشرة والتمارين، يرجى إتمام عملية الدفع ورفع صورة الإيصال.'}
            </p>
          </div>

          <button
            onClick={onLogout}
            className="px-5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-2xl text-xs font-black transition-all relative z-10 shrink-0 border border-rose-100 self-start md:self-center cursor-pointer"
          >
            {language === 'fr' ? 'Se déconnecter' : 'تسجيل الخروج'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Left Column: Instructions and Course Info */}
          <div className="md:col-span-7 space-y-6">
            
            {/* Course Price detail */}
            {enrollment && (
              <div className="bg-white rounded-3xl p-6 border border-blue-100/50 shadow-xs text-start space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {language === 'fr' ? 'Détails du Programme' : 'تفاصيل الدورة التدريبية'}
                </h3>
                <div className="flex justify-between items-center bg-[#F0F2FF]/60 p-4 rounded-2xl border border-blue-50">
                  <div>
                    <h4 className="text-sm font-black text-slate-800">
                      {language === 'ar' ? enrollment.courseTitleAr : enrollment.courseTitleFr}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-bold font-mono">ID: {enrollment.id}</span>
                  </div>
                  <div className="text-end">
                    <span className="text-lg font-black text-[#4DA8DA]">{enrollment.price} DA</span>
                    <span className="text-[9px] text-slate-400 block font-bold">
                      {language === 'fr' ? 'Frais de formation' : 'تكلفة الكورس الدراسي'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* CCP Payment details */}
            <div className="bg-white rounded-3xl p-6 border border-blue-100/50 shadow-xs text-start space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <CreditCard size={15} className="text-[#4DA8DA]" />
                <span>{language === 'fr' ? 'Instructions CCP Algérie' : 'معلومات الحساب البريدي الجاري CCP'}</span>
              </h3>
              
              <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                <p>
                  {language === 'fr' 
                    ? 'Effectuez le paiement de la somme requise sur notre compte CCP officiel :' 
                    : 'يرجى تحويل مبلغ الاشتراك البريدي إلى الحساب الرسمي التالي للأكاديمية عبر مكاتب بريد الجزائر أو تطبيق Baridimob :'}
                </p>

                <div className="bg-[#F0F2FF]/40 p-4 rounded-2xl border border-blue-50 space-y-2.5 font-mono">
                  <div className="flex justify-between items-center border-b border-blue-100/30 pb-2">
                    <span className="text-slate-400 font-sans">{language === 'fr' ? 'Titulaire :' : 'اسم صاحب الحساب :'}</span>
                    <span className="font-extrabold text-slate-800 font-sans text-right">EDRAK ACADEMY SARL</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-blue-100/30 pb-2">
                    <span className="text-slate-400 font-sans">{language === 'fr' ? 'Numéro CCP :' : 'رقم الحساب الجاري :'}</span>
                    <span className="font-extrabold text-slate-800 text-lg">0022341293</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-sans">{language === 'fr' ? 'Clé :' : 'المفتاح (Clé) :'}</span>
                    <span className="font-extrabold text-slate-800 text-lg">45</span>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-[11px] text-amber-800 leading-relaxed">
                  <strong>💡 {language === 'fr' ? 'Remarque :' : 'تنبيه هام :'}</strong>{' '}
                  {language === 'fr'
                    ? 'Veuillez écrire lisiblement le nom de l\'étudiant sur le reçu postal pour accélérer la validation manuelle par l\'administration.'
                    : 'يرجى كتابة الاسم الكامل للطالب بوضوح تام بخط اليد على إيصال الدفع الورقي لتسريع عملية التدقيق والتحقق من طرف الإدارة.'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Uploader */}
          <div className="md:col-span-5">
            <div className="bg-white rounded-3xl p-6 border border-blue-100/50 shadow-xs h-full flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-start">
                  {language === 'fr' ? 'Téléverser le reçu' : 'إرفاق إثبات الدفع'}
                </h3>

                {hasSubmitted ? (
                  /* Submission confirmation success UI */
                  <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl text-center space-y-3.5 animate-fadeIn">
                    <CheckCircle className="text-emerald-500 mx-auto" size={40} />
                    <div>
                      <h4 className="text-sm font-black text-slate-800">
                        {language === 'fr' ? 'Preuve envoyée !' : 'تم إرسال إثبات الدفع'}
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                        {language === 'fr' 
                          ? 'Votre reçu est en cours de validation par notre équipe financière. Vous recevrez une notification dès que le cours sera activé.' 
                          : 'لقد تم إرسال إيصال الدفع لخلية التدقيق المالي بنجاح. سنعلمك بإشعار فوري بمجرد مطابقة الدفع وتفعيل الكورس.'}
                      </p>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-emerald-100/50 text-[11px] text-emerald-800 font-bold flex items-center justify-center gap-1.5">
                      <ShieldCheck size={14} />
                      <span>{language === 'fr' ? 'En attente de validation' : 'قيد المراجعة والتدقيق'}</span>
                    </div>

                    <div className="pt-2 border-t border-emerald-100/40 text-xs text-slate-500 flex flex-col gap-2">
                      <p>{language === 'fr' ? 'Besoin d\'assistance ?' : 'هل تحتاج لمساعدة فورية ؟'}</p>
                      <a 
                        href="tel:+213555123456"
                        className="flex items-center justify-center gap-1.5 text-xs text-[#4DA8DA] font-bold hover:underline"
                      >
                        <Phone size={12} />
                        <span>+213 555 12 34 56</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  /* Form to Upload proof */
                  <form onSubmit={handleSubmit} className="space-y-4 text-start">
                    {error && (
                      <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-100 font-bold flex items-center gap-2">
                        <AlertCircle size={15} className="shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Drag and drop zone */}
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 relative min-h-[180px] ${
                        isDragging 
                          ? 'border-[#4DA8DA] bg-cyan-50/20' 
                          : selectedFile 
                            ? 'border-emerald-300 bg-emerald-50/10' 
                            : 'border-slate-200 hover:border-[#4DA8DA] hover:bg-slate-50/50'
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        id="proof-file-input"
                      />
                      
                      {selectedFile ? (
                        <>
                          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-full border border-emerald-100">
                            <FileText size={26} />
                          </div>
                          <div className="space-y-1 max-w-xs">
                            <p className="text-xs font-black text-slate-800 truncate px-2">{selectedFile.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 hover:text-red-500 underline transition-colors" onClick={(e) => { e.preventDefault(); setSelectedFile(null); }}>
                            {language === 'fr' ? 'Changer de fichier' : 'إلغاء وتغيير الملف'}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="p-3 bg-[#F0F2FF] text-[#4DA8DA] rounded-full border border-blue-50">
                            <UploadCloud size={26} />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-black text-slate-700">
                              {language === 'fr' ? 'Glissez-déposez le reçu ici' : 'اسحب وأفلت إيصال الدفع هنا'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-bold">
                              {language === 'fr' ? 'ou cliquez pour parcourir vos fichiers' : 'أو انقر لتصفح الملفات من جهازك'}
                            </p>
                          </div>
                          <p className="text-[9px] text-slate-400 font-bold">
                            PNG, JPG, JPEG, PDF (Max. 10MB)
                          </p>
                        </>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={!selectedFile || submitting}
                      className="w-full py-3 bg-[#007979] hover:bg-[#24B1B1] disabled:opacity-50 text-white font-extrabold text-xs rounded-2xl shadow-sm hover:shadow transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <ShieldCheck size={15} />
                          <span>{language === 'fr' ? 'Envoyer la preuve de paiement' : 'تأكيد وإرسال إثبات الدفع'}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

              </div>

              {/* Extra helpline security assurances */}
              <div className="border-t border-slate-100 pt-4 flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
                <span>
                  {language === 'fr' 
                    ? 'Paiement sécurisé crypté de bout en bout' 
                    : 'عملية تفعيل آمنة ومشفرة بالكامل'}
                </span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
