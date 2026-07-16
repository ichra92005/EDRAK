import React, { useState, useEffect } from 'react';
import { Video, Calendar, Clock, ExternalLink, GraduationCap, ArrowLeft } from 'lucide-react';
import { LiveSession, Course, User } from '../types';

interface SessionsListProps {
  user: User;
  onBack: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function SessionsList({ user, onBack, showToast }: SessionsListProps) {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await fetch('/api/courses');
        if (res.ok) {
          const courses: Course[] = await res.json();
          // Filter enrolled courses
          const enrolled = courses.filter(c => user.enrolledCourses?.includes(c.id));

          // Fetch detail of each to get sessions list
          const detailsPromises = enrolled.map(c => fetch(`/api/courses/${c.id}`).then(r => r.json()));
          const detailedCourses = await Promise.all(detailsPromises);

          const allSessions: LiveSession[] = [];
          detailedCourses.forEach(c => {
            if (c.sessions) {
              allSessions.push(...c.sessions);
            }
          });

          // Sort chronologically
          allSessions.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
          setSessions(allSessions);
        }
      } catch (err) {
        console.error('Error fetching sessions:', err);
        showToast('Error retrieving live calendars.', 'error');
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [user.id]);

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center h-[calc(100vh-80px)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-text-muted">Loading Live Calendars...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-white p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-primary/10 pb-4">
        <div className="space-y-1">
          <button 
            id="sessions-back-btn"
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-secondary group transition-colors mb-1"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Go Back</span>
          </button>
          <h2 className="text-xl font-bold text-primary font-sans tracking-tight flex items-center gap-2">
            <Video className="text-primary" size={22} />
            <span>Live Academy Sessions</span>
          </h2>
          <p className="text-xs text-text-muted">
            Attend your scheduled classes, portfolio reviews, and interactive seminars.
          </p>
        </div>
      </div>

      {/* Main Sessions Table/Grid */}
      <div className="bg-white rounded-xl border border-primary/5 overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
        <div className="p-4 bg-surface-warm/45 border-b border-primary/10 flex items-center justify-between">
          <span className="font-bold text-primary text-xs font-sans uppercase tracking-wider">
            Scheduled Interactive Rooms
          </span>
          <span className="text-[11px] text-text-muted font-bold">
            {sessions.length} Live Sessions Found
          </span>
        </div>

        {sessions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3 py-16">
            <div className="p-4 bg-surface-warm rounded-full text-primary border border-primary/10">
              <Video size={32} />
            </div>
            <h4 className="font-bold text-primary text-sm font-sans">No Upcoming Live Sessions</h4>
            <p className="text-xs text-text-muted max-w-sm leading-relaxed">
              There are no classroom sessions scheduled in your enrolled curricula. Teachers will post links here when scheduling seminars.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-primary/5">
            {sessions.map((session) => {
              const sessionDate = new Date(session.scheduledAt);
              const isToday = sessionDate.toDateString() === new Date('2026-06-28').toDateString();

              return (
                <div 
                  key={session.id}
                  id={`session-row-${session.id}`}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-warm/10 transition-colors"
                >
                  {/* Left Side: Course & Title */}
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-primary font-sans">
                        {session.courseTitle}
                      </span>
                      {isToday && (
                        <span className="bg-primary/10 text-primary text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          Live Today
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-text-primary text-sm font-sans">
                      {session.title}
                    </h4>
                    
                    {/* Time Details */}
                    <div className="flex items-center gap-4 text-xs font-mono text-text-muted flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {sessionDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {sessionDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Right Side: CTA Button */}
                  <div className="shrink-0 self-end md:self-auto">
                    <a 
                      id={`session-meet-join-${session.id}`}
                      href={session.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-2xs hover:shadow transition-all"
                    >
                      <ExternalLink size={13} />
                      <span>Join via Google Meet</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rules Banner */}
      <div className="p-4 bg-surface-warm/40 border border-surface-light rounded-xl flex items-start gap-3 text-xs text-text-primary leading-relaxed">
        <GraduationCap size={18} className="text-primary shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-primary">Live Classroom Ethics:</span>
          <p className="text-text-muted mt-0.5">
            Attendance is automatically tracked upon launching Google Meet rooms. Ensure you use your formal academy account to register inside the meeting, remain attentive, and follow instructions assigned by the teacher.
          </p>
        </div>
      </div>

    </div>
  );
}
