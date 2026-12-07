export type CourseCategory =
  | 'class-9'
  | 'class-10'
  | 'class-11'
  | 'class-12'
  | 'upsc'
  | 'iti-trade';

export type LanguageOption = 'Hindi & English' | 'Hindi' | 'English';

export type AppView =
  | 'home'
  | 'courses'
  | 'iti-trades'
  | 'quizzes'
  | 'course-detail'
  | 'student-login'
  | 'student-signup'
  | 'student-dashboard'
  | 'admin-login'
  | 'admin-panel';

export interface SiteSettings {
  siteName: string;
  tagline: string;
  welcomeHindi: string;
  ownerName: string;
  ownerTitle: string;
  ownerBio: string;
  ownerPhotoUrl: string;
  announcement: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface AdminAccount {
  uid: string;
  email: string;
  displayName: string;
  addedBy: string;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'admin';
  status: 'active' | 'suspended';
  targetTrack: string;
  photoUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  subjectGroup: string;
  tradeOrClassCode: string;
  language: LanguageOption;
  description: string;
  instructorName: string;
  isPublished: boolean;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  subject: string;
  durationMinutes: number;
  summary: string;
  content: string;
  keyPoints: string[];
  videoUrl: string;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Note {
  id: string;
  courseId: string;
  title: string;
  subject: string;
  classOrTrade: string;
  content: string;
  resourceUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  subject: string;
  timeLimitMinutes: number;
  questions: QuizQuestion[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  courseId: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  createdAt?: unknown;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  completedAt?: unknown;
}

export const CATEGORY_LABELS: Record<CourseCategory, string> = {
  'class-9': 'Class 9',
  'class-10': 'Class 10',
  'class-11': 'Class 11',
  'class-12': 'Class 12',
  'upsc': 'UPSC CSE',
  'iti-trade': 'ITI Trade',
};

export const TARGET_TRACK_OPTIONS = [
  'Class 9 (NCERT / State Board)',
  'Class 10 (Board Exam)',
  'Class 11 (Science / Arts / Commerce)',
  'Class 12 (Board + Competitive)',
  'UPSC CSE (Prelims & Mains)',
  'ITI Electrician',
  'ITI Fitter',
  'ITI Welder',
  'ITI COPA',
  'ITI Electronics Mechanic',
  'ITI Mechanic Motor Vehicle (MMV)',
  'ITI Turner & Machinist',
  'ITI Draughtsman & Plumber',
  'ITI Refrigeration & AC',
];

export const BOOTSTRAPPED_ADMIN_EMAIL = 'jitendrasinghvaishali18@gmail.com';
