export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  enrolledCourses: string[];
  createdAt: string;
  status?: string;
  phone?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  title_ar?: string;
  title_fr?: string;
  description_ar?: string;
  description_fr?: string;
  price?: number;
  duration_weeks?: number;
  section_type?: string;
  sub_section?: string;
  subject?: string;
  teacherId: string;
  teacherName: string;
  thumbnail: string;
  schedule?: string;
  createdAt: string;
}

export interface CourseRequest {
  id: string;
  studentName: string;
  studentEmail: string;
  courseName: string;
  createdAt: string;
  status: 'pending' | 'contacted' | 'accepted' | 'declined';
}

export type ResourceType = 'video' | 'pdf' | 'audio' | 'lesson' | 'quiz' | 'homework';

export interface Resource {
  id: string;
  courseId: string;
  title: string;
  type: ResourceType;
  url: string;
  order: number;
  uploadedAt: string;
  lessonId?: string;
  courseName?: string;
  course?: { id: string };
}

export interface LiveSession {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  scheduledAt: string;
  meetLink: string;
  teacherId: string;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
  replies: ForumReply[];
}

export interface Enrollment {
  courseId: string;
  userId: string;
  progress: number; // 0 - 100
  completedResources: string[]; // List of resourceIds
  certificateIssued: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  participants: string[]; // user IDs
  messages: Message[];
}

export interface Stats {
  totalStudents: number;
  totalCourses: number;
  activeSessions: number;
}
