-- Supabase Reference Schema for Private Online Academy
-- Note: Column names match the exact camelCase/snake_case naming of the application codebase.
-- Run this in your Supabase SQL Editor if you need to align your schema.

-- 1. ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE BUCKETS (Run in Supabase Storage or create manually)
-- - 'payment-receipts'
-- - 'homework-submissions'
-- - 'course-resources'
-- - 'avatars'
-- - 'certificates'

-- 3. TABLES DEFINITIONS

-- Users Profile Table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
    phone TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Courses Table
CREATE TABLE IF NOT EXISTS public.courses (
    id TEXT PRIMARY KEY,
    title_ar TEXT,
    title_fr TEXT,
    section_type TEXT,
    sub_section TEXT,
    subject TEXT,
    description_ar TEXT,
    description_fr TEXT,
    thumbnail TEXT,
    price NUMERIC NOT NULL DEFAULT 0,
    duration_weeks INT NOT NULL DEFAULT 4,
    "teacherId" UUID REFERENCES public.users(id) ON DELETE SET NULL,
    "teacherName" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Groups Table
CREATE TABLE IF NOT EXISTS public.groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    timing TEXT,
    "studentIds" UUID[] DEFAULT '{}',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Resources Table
CREATE TABLE IF NOT EXISTS public.resources (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('video', 'pdf', 'audio', 'lesson', 'quiz', 'homework')),
    url TEXT NOT NULL,
    "order" INT NOT NULL DEFAULT 1,
    "uploadedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "lessonId" TEXT
);

-- Live Sessions Table
CREATE TABLE IF NOT EXISTS public.sessions (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    "courseTitle" TEXT,
    title TEXT NOT NULL,
    "scheduledAt" TIMESTAMPTZ NOT NULL,
    duration INT NOT NULL DEFAULT 60,
    "meetLink" TEXT,
    "teacherId" UUID REFERENCES public.users(id) ON DELETE SET NULL,
    "groupId" TEXT REFERENCES public.groups(id) ON DELETE SET NULL,
    "groupName" TEXT
);

-- Enrollments Table
CREATE TABLE IF NOT EXISTS public.enrollments (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    "userId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('active', 'pending_admin', 'pending_payment', 'rejected')),
    progress INT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    "completedResources" TEXT[] DEFAULT '{}',
    "enrolledAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("courseId", "userId")
);

-- Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id TEXT PRIMARY KEY,
    "enrollmentId" TEXT REFERENCES public.enrollments(id) ON DELETE CASCADE,
    "studentName" TEXT,
    "studentPhone" TEXT,
    "courseName" TEXT,
    file TEXT,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    amount NUMERIC DEFAULT 0,
    method TEXT
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS public.attendance (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    "userId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    attended INT NOT NULL DEFAULT 0,
    total INT NOT NULL DEFAULT 0,
    month TEXT NOT NULL,
    UNIQUE("courseId", "userId", month)
);

-- Homework Table
CREATE TABLE IF NOT EXISTS public.homework (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    "dueDate" TIMESTAMPTZ NOT NULL,
    file TEXT
);

-- Homework Submissions Table
CREATE TABLE IF NOT EXISTS public.homework_submissions (
    id TEXT PRIMARY KEY,
    "homeworkId" TEXT REFERENCES public.homework(id) ON DELETE CASCADE,
    "studentId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    "studentName" TEXT,
    file TEXT NOT NULL,
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    grade TEXT,
    feedback TEXT,
    UNIQUE("homeworkId", "studentId")
);

-- Quizzes Table
CREATE TABLE IF NOT EXISTS public.quizzes (
    id TEXT PRIMARY KEY,
    "courseId" TEXT REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    "dueDate" TIMESTAMPTZ NOT NULL,
    questions JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Quiz Submissions Table
CREATE TABLE IF NOT EXISTS public.quiz_submissions (
    id TEXT PRIMARY KEY,
    "quizId" TEXT REFERENCES public.quizzes(id) ON DELETE CASCADE,
    "studentId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    score INT NOT NULL,
    "totalQuestions" INT NOT NULL,
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("quizId", "studentId")
);

-- Chats / Conversations Table
CREATE TABLE IF NOT EXISTS public.chats (
    id TEXT PRIMARY KEY,
    participants UUID[] NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Chat Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
    id TEXT PRIMARY KEY,
    "chatId" TEXT REFERENCES public.chats(id) ON DELETE CASCADE,
    "senderId" UUID REFERENCES public.users(id) ON DELETE SET NULL,
    "senderName" TEXT,
    text TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Announcements Table
CREATE TABLE IF NOT EXISTS public.announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    target_role TEXT NOT NULL DEFAULT 'all',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Course Requests Table
CREATE TABLE IF NOT EXISTS public.course_requests (
    id TEXT PRIMARY KEY,
    "studentName" TEXT NOT NULL,
    "studentEmail" TEXT NOT NULL,
    "courseName" TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'accepted', 'declined')),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY,
    "userId" UUID REFERENCES public.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'general',
    read BOOLEAN NOT NULL DEFAULT FALSE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) or add your own RLS rules as needed.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- (Custom policies would go here, but for safety, Admin key will bypass anyway)
