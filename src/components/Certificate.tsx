import React, { useState, useEffect } from 'react';
import { Award, Printer, ArrowLeft, ShieldCheck, Calendar, Download } from 'lucide-react';
import { Course, User } from '../types';

interface CertificateProps {
  courseId: string;
  user: User;
  onBack: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function Certificate({ courseId, user, onBack, showToast }: CertificateProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourse() {
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourse();
  }, [courseId]);

  const handlePrint = () => {
    showToast('Preparing your diploma document print layout...', 'info');
    setTimeout(() => {
      window.print();
    }, 500);
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-1 p-6 text-center space-y-4">
        <p className="text-text-muted">Certificate data could not be computed.</p>
        <button onClick={onBack} className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded">
          Back
        </button>
      </div>
    );
  }

  const currentDateString = new Date('2026-06-28').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="flex-1 overflow-y-auto bg-white p-6 space-y-6 flex flex-col items-center">
      
      {/* Control Navigation Header */}
      <div className="w-full max-w-4xl flex items-center justify-between border-b border-primary/10 pb-3">
        <button
          id="certificate-back-btn"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-secondary group transition-colors"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Course Workspace</span>
        </button>

        <button
          id="trigger-print-btn"
          onClick={handlePrint}
          className="px-4 py-2 bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-lg shadow-2xs flex items-center gap-2 transition-all hover:shadow hover:shadow-xs"
        >
          <Printer size={14} />
          <span>Download & Print PDF</span>
        </button>
      </div>

      {/* Certificate Frame wrapper */}
      <div className="w-full max-w-4xl bg-white p-2 border border-primary/10 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden relative">
        
        {/* Certificate Actual Card - Targeted by Print CSS ID */}
        <div 
          id="certificate-print-area" 
          className="bg-stone-50 border-8 border-double border-primary/40 rounded-lg p-10 md:p-16 text-center relative flex flex-col justify-between min-h-[560px]"
        >
          {/* Certificate Corner Borders */}
          <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-primary/50 pointer-events-none" />
          <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-primary/50 pointer-events-none" />
          <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-primary/50 pointer-events-none" />
          <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-primary/50 pointer-events-none" />

          {/* Ribbon Seal Badge */}
          <div className="absolute top-8 right-8 text-primary opacity-90 pointer-events-none">
            <Award size={72} className="stroke-1" />
          </div>

          {/* Heading Logo & Academy Label */}
          <div className="space-y-4">
            <div className="flex justify-center items-center gap-2.5">
              <div className="w-10 h-10 bg-primary rounded-lg text-white flex items-center justify-center font-bold text-lg">
                PA
              </div>
              <div className="text-left leading-none">
                <span className="font-sans font-bold text-primary tracking-tight text-md block">PRIVATE ONLINE ACADEMY</span>
                <span className="text-[9px] text-text-muted font-bold tracking-widest block mt-0.5 uppercase">Institution of Technology & Design</span>
              </div>
            </div>
            
            <div className="pt-2">
              <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest block">
                Certificate of Curriculum Completion
              </span>
              <div className="h-0.5 w-24 bg-primary/35 mx-auto mt-2" />
            </div>
          </div>

          {/* Student Recipient Statement */}
          <div className="py-8 space-y-3">
            <span className="text-xs text-text-muted font-serif italic block">
              This certificate is officially issued to
            </span>
            <h1 className="text-3xl font-extrabold text-primary font-sans tracking-tight">
              {user.name}
            </h1>
            <p className="text-xs text-text-primary max-w-lg mx-auto leading-relaxed">
              who has thoroughly completed and completed the specified syllabus and curriculum, passing all textbook coursework, reviews, and dynamic laboratory exercises for
            </p>
            <h3 className="text-lg font-bold text-primary font-sans tracking-tight pt-2">
              {course.title}
            </h3>
            <p className="text-[11px] text-text-muted">
              Course instructed by: <strong className="text-text-primary">{course.teacherName}</strong>
            </p>
          </div>

          {/* Seal and Signatures row */}
          <div className="grid grid-cols-3 items-end pt-8 gap-4">
            
            {/* Left Sign */}
            <div className="border-t border-primary/20 pt-2 text-center">
              <span className="font-serif italic text-xs text-text-primary block leading-none">Dr. Sarah Jenkins</span>
              <span className="text-[9px] text-text-muted font-bold block mt-1 uppercase tracking-wider">Dean of Academics</span>
            </div>

            {/* Middle Seal */}
            <div className="flex flex-col items-center justify-center text-primary/80">
              <ShieldCheck size={40} className="stroke-1 mb-1" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-primary">Certified Institutional Record</span>
            </div>

            {/* Right Date */}
            <div className="border-t border-primary/20 pt-2 text-center">
              <span className="font-mono text-xs text-text-primary block leading-none">{currentDateString}</span>
              <span className="text-[9px] text-text-muted font-bold block mt-1 uppercase tracking-wider">Date of Issue</span>
            </div>

          </div>

        </div>
      </div>

      {/* Printing Instruction Panel */}
      <div className="w-full max-w-4xl p-4 bg-surface-warm/40 border border-primary/10 rounded-xl flex items-start gap-3 text-xs text-text-primary leading-relaxed shadow-2xs">
        <Award size={18} className="text-primary shrink-0 mt-0.5 animate-pulse-subtle" />
        <div>
          <span className="font-semibold text-primary">Document Verification Details:</span>
          <p className="text-text-muted mt-0.5">
            This transcript constitutes a true and official document of the Private Online Academy. When saving as a PDF via the browser print panel, we recommend enabling "Background Graphics" in your browser print options to capture colors, margins, and borders accurately.
          </p>
        </div>
      </div>

    </div>
  );
}
