import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  FileText, 
  PlayCircle, 
  Music, 
  CheckCircle, 
  Circle, 
  Video, 
  Award, 
  ExternalLink, 
  BookOpen, 
  MessageSquare, 
  Calendar, 
  Clock 
} from 'lucide-react';
import { Course, Enrollment, LiveSession, Resource, User } from '../types';
import Forum from './Forum';

interface CourseDetailProps {
  courseId: string;
  user: User;
  onBack: () => void;
  onViewCertificate: (courseId: string) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function CourseDetail({ courseId, user, onBack, onViewCertificate, showToast }: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [activeResource, setActiveResource] = useState<Resource | null>(null);
  const [activeTab, setActiveTab] = useState<'resources' | 'forum' | 'sessions'>('resources');
  const [loading, setLoading] = useState(true);

  const fetchCourseDetails = async () => {
    try {
      const [courseRes, enrollmentsRes] = await Promise.all([
        fetch(`/api/courses/${courseId}`),
        fetch(`/api/enrollments/${user.id}`)
      ]);

      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourse(courseData);
        setResources(courseData.resources || []);
        setSessions(courseData.sessions || []);
      }

      if (enrollmentsRes.ok) {
        const enrollmentsData = await enrollmentsRes.json();
        const activeEnrollment = enrollmentsData.find((e: Enrollment) => e.courseId === courseId);
        if (activeEnrollment) {
          setEnrollment(activeEnrollment);
        } else {
          // Initialize empty enrollment state
          setEnrollment({
            courseId,
            userId: user.id,
            progress: 0,
            completedResources: [],
            certificateIssued: false
          });
        }
      }
    } catch (err) {
      console.error('Error fetching course details:', err);
      showToast('Error loading course contents.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId, user.id]);

  const handleSelectResource = async (resource: Resource) => {
    setActiveResource(resource);

    // If student, mark as complete automatically when opened
    if (user.role === 'student') {
      const alreadyCompleted = enrollment?.completedResources.includes(resource.id);
      
      if (!alreadyCompleted) {
        try {
          const res = await fetch('/api/enrollments/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user.id,
              courseId,
              resourceId: resource.id
            })
          });

          if (res.ok) {
            const updatedEnrollment = await res.json();
            setEnrollment(updatedEnrollment);
            
            showToast(`Resource marked as completed! Progress is now ${updatedEnrollment.progress}%.`, 'success');
            
            // Check if just reached 100% to show celebration toast
            if (updatedEnrollment.progress === 100 && !enrollment?.certificateIssued) {
              showToast('Congratulations! You earned your Certificate of Completion!', 'success');
            }
          }
        } catch (err) {
          console.error('Error marking resource complete:', err);
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-text-muted">Loading Curriculum Details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-1 p-6 text-center space-y-4">
        <p className="text-text-muted">Course details could not be retrieved.</p>
        <button onClick={onBack} className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded">
          Go Back
        </button>
      </div>
    );
  }

  // Check if there is a live session scheduled for today
  const todaySession = sessions.find(s => {
    const sessionDate = new Date(s.scheduledAt);
    return sessionDate.toDateString() === new Date('2026-06-28').toDateString();
  });

  const progress = enrollment ? enrollment.progress : 0;
  const isCompleted = progress === 100;

  return (
    <div className="flex-1 overflow-y-auto bg-white p-6 space-y-6">
      
      {/* Back button and Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-light/40 pb-4">
        <div className="space-y-1">
          <button 
            id="course-back-btn"
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-secondary group transition-colors mb-2"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Dashboard</span>
          </button>
          <h2 className="text-xl font-bold text-primary font-sans tracking-tight">
            {course.title}
          </h2>
          <p className="text-xs text-text-muted">
            Course curriculum assigned by <span className="text-text-primary font-semibold">{course.teacherName}</span>
          </p>
        </div>

        {/* Certificate Claim */}
        {isCompleted && user.role === 'student' && (
          <button
            id="download-certificate-btn"
            onClick={() => onViewCertificate(courseId)}
            className="px-4 py-2.5 bg-gradient-to-r from-primary to-secondary text-white font-bold text-xs rounded-lg shadow flex items-center gap-2 hover:shadow-md transition-all self-start sm:self-auto"
          >
            <Award size={16} className="animate-bounce" />
            <span>Claim & Download Certificate</span>
          </button>
        )}
      </div>

      {/* Progress Card for Student */}
      {user.role === 'student' && (
        <div className="p-4 bg-white border border-primary/5 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:w-2/3 space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-text-muted">Your Curriculum Progress</span>
              <span className="text-primary font-mono">{progress}% Complete</span>
            </div>
            <div className="w-full bg-surface-light rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full transition-all duration-500" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold shrink-0 text-text-muted">
            <CheckCircle size={16} className="text-primary" />
            <span>
              {enrollment?.completedResources.length || 0} of {resources.length} completed
            </span>
          </div>
        </div>
      )}

      {/* Course Description Banner */}
      <div className="p-4 bg-surface-warm/30 border border-primary/5 rounded-xl">
        <p className="text-xs text-text-primary leading-relaxed">{course.description}</p>
      </div>

      {/* Main Core Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Area (60% equivalent) - Resource Player Panel */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Join Today's Live Class Session Banner */}
          {todaySession && (
            <div className="bg-gradient-to-r from-primary/10 to-secondary/15 border border-primary/10 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse-subtle">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Video size={16} className="text-primary animate-bounce" />
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    Interactive Live Session Today
                  </span>
                </div>
                <h4 className="font-bold text-text-primary text-sm font-sans">{todaySession.title}</h4>
                <div className="flex items-center gap-2 text-xs text-text-muted font-mono">
                  <Clock size={12} />
                  <span>Starts at {new Date(todaySession.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              <a 
                id="join-today-meet-btn"
                href={todaySession.meetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-primary hover:bg-primary/95 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
              >
                <ExternalLink size={13} />
                <span>Join Google Meet Room</span>
              </a>
            </div>
          )}

          {/* Player Shell */}
          <div className="bg-white rounded-xl border border-primary/5 overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
            {activeResource ? (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    {activeResource.type === 'video' && <PlayCircle size={20} className="text-primary" />}
                    {activeResource.type === 'audio' && <Music size={20} className="text-primary" />}
                    {activeResource.type === 'pdf' && <FileText size={20} className="text-primary" />}
                    <span className="text-xs font-bold text-primary uppercase tracking-wider font-mono">
                      Active: {activeResource.type} Resource
                    </span>
                  </div>
                  <span className="text-[10px] text-text-muted font-semibold bg-surface-warm px-2 py-0.5 rounded">
                    Resource ID: {activeResource.id}
                  </span>
                </div>

                <h3 className="font-bold text-text-primary text-md font-sans">
                  {activeResource.title}
                </h3>

                {/* Media Players */}
                <div className="bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center p-1 relative">
                  {activeResource.type === 'video' && (
                    <video 
                      key={activeResource.id}
                      src={activeResource.url} 
                      controls 
                      className="w-full aspect-video rounded-md"
                      poster="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                    />
                  )}

                  {activeResource.type === 'audio' && (
                    <div className="w-full bg-surface-warm/20 p-6 flex flex-col items-center justify-center gap-4 py-12">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20 animate-pulse">
                        <Music size={28} />
                      </div>
                      <audio 
                        key={activeResource.id}
                        src={activeResource.url} 
                        controls 
                        className="w-full max-w-md"
                      />
                    </div>
                  )}

                  {activeResource.type === 'pdf' && (
                    <div className="w-full bg-surface-warm/20 p-6 flex flex-col items-center justify-center gap-4 py-12 text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                        <FileText size={28} />
                      </div>
                      <div className="space-y-1">
                        <span className="font-bold text-text-primary text-sm font-sans block">Official E-Book Document PDF</span>
                        <span className="text-[10px] text-text-muted">The resource is available for direct local storage reading</span>
                      </div>
                      <a 
                        id="pdf-download-link"
                        href={activeResource.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-4 py-2 bg-primary hover:bg-primary/95 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <ExternalLink size={13} />
                        <span>Download & View PDF Resource</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2 text-xs text-text-muted leading-relaxed">
                  <CheckCircle size={14} className="text-primary shrink-0 mt-0.5" />
                  <span>
                    Viewing this resource has completed it inside your e-learning curriculum records. Your profile stats are updated automatically.
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-16 h-16 rounded-full bg-surface-warm flex items-center justify-center text-primary border border-primary/10">
                  <BookOpen size={28} />
                </div>
                <h3 className="font-bold text-primary font-sans text-sm">Curriculum Learning Workspace</h3>
                <p className="text-xs text-text-muted max-w-sm leading-relaxed">
                  Select any textbook PDF, podcast audio session, or video masterclass from the resources tab to begin study. Accessing curriculum resources updates your progress dynamically.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Area (40% equivalent) - Sidebar Navigation Tabs */}
        <div className="space-y-4">
          
          {/* Tab Selection */}
          <div className="bg-white border border-primary/5 rounded-xl p-1 shadow-2xs flex">
            <button
              id="tab-btn-resources"
              onClick={() => setActiveTab('resources')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'resources' 
                  ? 'bg-primary text-white font-bold' 
                  : 'text-text-muted hover:text-primary hover:bg-slate-50'
              }`}
            >
              <BookOpen size={14} />
              <span>Resources ({resources.length})</span>
            </button>
            <button
              id="tab-btn-forum"
              onClick={() => setActiveTab('forum')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'forum' 
                  ? 'bg-primary text-white font-bold' 
                  : 'text-text-muted hover:text-primary hover:bg-slate-50'
              }`}
            >
              <MessageSquare size={14} />
              <span>Course Forum</span>
            </button>
            <button
              id="tab-btn-sessions"
              onClick={() => setActiveTab('sessions')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'sessions' 
                  ? 'bg-primary text-white font-bold' 
                  : 'text-text-muted hover:text-primary hover:bg-slate-50'
              }`}
            >
              <Calendar size={14} />
              <span>Live Classes ({sessions.length})</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="space-y-3">
            
            {/* Resources Tab */}
            {activeTab === 'resources' && (
              <div className="space-y-3">
                {resources.length === 0 ? (
                  <div className="p-6 bg-white border border-primary/5 rounded-xl text-center py-8">
                    <p className="text-xs text-text-muted font-medium">No resources uploaded for this course yet.</p>
                  </div>
                ) : (
                  resources.map((resource) => {
                    const isCompleted = enrollment?.completedResources.includes(resource.id);
                    const isActive = activeResource?.id === resource.id;

                    return (
                      <div
                        key={resource.id}
                        id={`resource-item-${resource.id}`}
                        onClick={() => handleSelectResource(resource)}
                        className={`
                          p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 shadow-[0_4px_12px_rgba(0,0,0,0.015)]
                          ${isActive 
                            ? 'bg-primary/5 border-primary shadow-xs' 
                            : 'bg-white border-primary/5 hover:border-primary/40'
                          }
                        `}
                      >
                        <div className="flex gap-2.5 items-center min-w-0">
                          {/* Left type indicator icon */}
                          <div className={`p-2 rounded-lg shrink-0 ${
                            isCompleted ? 'bg-primary/10 text-primary' : 'bg-surface-warm text-text-muted'
                          }`}>
                            {resource.type === 'video' && <PlayCircle size={16} />}
                            {resource.type === 'audio' && <Music size={16} />}
                            {resource.type === 'pdf' && <FileText size={16} />}
                          </div>

                          <div className="space-y-0.5 min-w-0">
                            <span className="font-bold text-text-primary text-xs font-sans block truncate" title={resource.title}>
                              {resource.title}
                            </span>
                            <span className="text-[10px] text-text-muted capitalize font-mono block">
                              Resource Type: {resource.type}
                            </span>
                          </div>
                        </div>

                        {/* Complete Checkbox Indicator */}
                        <div className="shrink-0">
                          {isCompleted ? (
                            <CheckCircle size={18} className="text-primary" />
                          ) : (
                            <Circle size={18} className="text-slate-300 hover:text-primary transition-colors" />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Forum Tab */}
            {activeTab === 'forum' && (
              <Forum courseId={courseId} user={user} showToast={showToast} />
            )}

            {/* Sessions Tab */}
            {activeTab === 'sessions' && (
              <div className="space-y-3">
                {sessions.length === 0 ? (
                  <div className="p-6 bg-white border border-primary/5 rounded-xl text-center py-8">
                    <p className="text-xs text-text-muted font-medium">No live sessions scheduled yet.</p>
                  </div>
                ) : (
                  sessions.map((session) => {
                    const sessionDate = new Date(session.scheduledAt);
                    const isToday = sessionDate.toDateString() === new Date('2026-06-28').toDateString();

                    return (
                      <div 
                        key={session.id}
                        className="p-3 bg-white border border-primary/5 rounded-xl space-y-2 shadow-[0_4px_12px_rgba(0,0,0,0.015)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-text-primary text-xs font-sans leading-snug">
                            {session.title}
                          </h5>
                          {isToday && (
                            <span className="bg-primary/10 text-primary text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                              Today
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-text-muted">
                          <span className="flex items-center gap-1">
                            <Calendar size={10} />
                            {sessionDate.toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {sessionDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <a 
                          id={`session-meet-link-${session.id}`}
                          href={session.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-1.5 bg-primary hover:bg-primary/95 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ExternalLink size={10} />
                          <span>Launch Google Meet Room</span>
                        </a>
                      </div>
                    );
                  })
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
