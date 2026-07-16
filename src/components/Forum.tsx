import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Reply, User as UserIcon } from 'lucide-react';
import { ForumPost, User } from '../types';

interface ForumProps {
  courseId: string;
  user: User;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function Forum({ courseId, user, showToast }: ForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [replyContents, setReplyContents] = useState<{ [postId: string]: string }>({});
  const [activeReplyBox, setActiveReplyBox] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchForum = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}/forum`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error('Error fetching forum posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForum();
    // Poll every 5 seconds for simulation of real-time discussion thread activity
    const interval = setInterval(fetchForum, 5000);
    return () => clearInterval(interval);
  }, [courseId]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    try {
      const res = await fetch(`/api/courses/${courseId}/forum`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: user.id,
          content: newPostContent
        })
      });

      if (res.ok) {
        setNewPostContent('');
        showToast('Discussion thread posted successfully!', 'success');
        fetchForum();
      } else {
        showToast('Failed to create post.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error communicating with discussion server.', 'error');
    }
  };

  const handleCreateReply = async (postId: string) => {
    const content = replyContents[postId];
    if (!content || !content.trim()) return;

    try {
      const res = await fetch(`/api/courses/${courseId}/forum/${postId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: user.id,
          content: content
        })
      });

      if (res.ok) {
        setReplyContents({ ...replyContents, [postId]: '' });
        setActiveReplyBox(null);
        showToast('Reply submitted!', 'success');
        fetchForum();
      } else {
        showToast('Failed to post reply.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error communicating with discussion server.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="py-8 text-center text-text-muted text-xs font-medium animate-pulse">
        Loading Forum Discussions...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Forum Input Header */}
      <div className="bg-white rounded-xl border border-primary/5 p-4 shadow-[0_4px_12px_rgba(0,0,0,0.03)]">
        <h4 className="text-sm font-bold text-primary font-sans mb-3 flex items-center gap-1.5">
          <MessageSquare size={16} />
          <span>Post in Course Forum</span>
        </h4>
        <form onSubmit={handleCreatePost} className="space-y-3">
          <textarea
            id="forum-new-post-textarea"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Ask a question, share resources, or collaborate with class members..."
            rows={3}
            className="w-full p-3 border border-primary/10 bg-surface-warm/10 focus:bg-white text-text-primary text-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
            required
          />
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-text-muted">
              Posting as <strong className="text-text-primary font-semibold">{user.name}</strong> ({user.role})
            </span>
            <button
              id="forum-post-submit-btn"
              type="submit"
              className="px-4 py-2 bg-primary hover:bg-primary/95 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Send size={12} />
              <span>Submit Post</span>
            </button>
          </div>
        </form>
      </div>

      {/* Discussion Threads */}
      <div className="space-y-4">
        <h4 className="font-bold text-primary text-sm tracking-tight border-b border-primary/10 pb-2">
          Discussion Board ({posts.length} Threads)
        </h4>

        {posts.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-primary/20 bg-white rounded-xl">
            <p className="text-sm text-text-muted font-medium">No discussions yet.</p>
            <p className="text-xs text-text-muted mt-1">Be the first to post a thread or ask a question!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-white border border-primary/5 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.03)] overflow-hidden">
              {/* Post Area */}
              <div className="p-4 border-b border-primary/5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-surface-warm text-primary flex items-center justify-center font-bold text-sm border border-primary/10">
                      {post.authorName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-text-primary font-sans">{post.authorName}</span>
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full ${
                          post.authorRole === 'teacher' ? 'bg-primary/10 text-primary' : 'bg-secondary/15 text-secondary'
                        }`}>
                          {post.authorRole}
                        </span>
                      </div>
                      <span className="text-[10px] text-text-muted font-mono block">
                        {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-text-primary mt-3 whitespace-pre-wrap leading-relaxed">
                  {post.content}
                </p>

                {/* Reply triggers */}
                <div className="mt-4 flex items-center justify-end">
                  <button
                    id={`forum-toggle-reply-btn-${post.id}`}
                    onClick={() => setActiveReplyBox(activeReplyBox === post.id ? null : post.id)}
                    className="text-xs font-bold text-primary hover:text-secondary flex items-center gap-1.5 transition-colors"
                  >
                    <Reply size={13} />
                    <span>Reply to Thread</span>
                  </button>
                </div>
              </div>

              {/* Replies Subcollection */}
              {post.replies && post.replies.length > 0 && (
                <div className="bg-surface-warm/20 p-4 border-b border-primary/5 space-y-4">
                  {post.replies.map((reply) => (
                    <div key={reply.id} className="flex gap-3 items-start ps-4 border-s-2 border-primary/20">
                      <div className="w-7 h-7 rounded-full bg-white text-primary flex items-center justify-center font-bold text-xs border border-primary/10 shrink-0">
                        {reply.authorName.charAt(0)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-text-primary">{reply.authorName}</span>
                          <span className={`text-[8px] uppercase font-bold px-1 py-0.2 rounded-full ${
                            reply.authorRole === 'teacher' ? 'bg-primary/10 text-primary' : 'bg-secondary/15 text-secondary'
                          }`}>
                            {reply.authorRole}
                          </span>
                          <span className="text-[10px] text-text-muted font-mono">
                            {new Date(reply.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-text-primary leading-relaxed whitespace-pre-wrap">
                          {reply.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Dynamic Reply Textarea Box */}
              {activeReplyBox === post.id && (
                <div className="p-3 bg-surface-warm/25 border-t border-primary/10 flex gap-3">
                  <textarea
                    id={`forum-reply-textarea-${post.id}`}
                    value={replyContents[post.id] || ''}
                    onChange={(e) => setReplyContents({ ...replyContents, [post.id]: e.target.value })}
                    placeholder="Write your response..."
                    rows={2}
                    className="flex-1 p-2 border border-primary/10 bg-white text-xs rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                  />
                  <button
                    id={`forum-reply-submit-${post.id}`}
                    onClick={() => handleCreateReply(post.id)}
                    className="px-3 bg-primary hover:bg-primary/95 text-white text-xs font-semibold rounded-lg flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Send size={12} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
