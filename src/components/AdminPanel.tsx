import {
  BookOpen,
  CloudUpload,
  FileText,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { compressImageFileToDataUrl, isSafeHttpOrDataImageUrl } from '../lib/validation';
import {
  addAdminAccount,
  adminUpdateUserProfile,
  ensureCourseExistsInCloud,
  fetchAdminAccounts,
  fetchAllStudentsForAdmin,
  removeAdminAccount,
  removeCourse,
  removeLesson,
  removeNote,
  removeQuiz,
  saveSiteSettings,
  seedStarterCatalog,
  upsertCourse,
  upsertLesson,
  upsertNote,
  upsertQuiz,
} from '../services/studyService';
import {
  AdminAccount,
  AppView,
  BOOTSTRAPPED_ADMIN_EMAIL,
  CATEGORY_LABELS,
  Course,
  CourseCategory,
  LanguageOption,
  Lesson,
  Note,
  Quiz,
  QuizQuestion,
  SiteSettings,
  TARGET_TRACK_OPTIONS,
  UserProfile,
} from '../types/study';

interface AdminPanelProps {
  settings: SiteSettings;
  courses: Course[];
  lessons: Lesson[];
  notes: Note[];
  quizzes: Quiz[];
  isFromCloud: boolean;
  onDataRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

type AdminTab =
  | 'overview'
  | 'settings'
  | 'courses'
  | 'lessons'
  | 'notes'
  | 'quizzes'
  | 'students';

export function AdminPanel({
  settings,
  courses,
  lessons,
  notes,
  quizzes,
  isFromCloud,
  onDataRefresh,
  onNavigate,
}: AdminPanelProps) {
  const { user, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Settings form state
  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  // Students & Admins lists
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [adminsList, setAdminsList] = useState<AdminAccount[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  // Course editor state
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState<CourseCategory>('class-10');
  const [courseSubjectGroup, setCourseSubjectGroup] = useState('');
  const [courseCode, setCourseCode] = useState('CLASS-10');
  const [courseLang, setCourseLang] = useState<LanguageOption>('Hindi & English');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseInstructor, setCourseInstructor] = useState('Anish Sir');
  const [coursePublished, setCoursePublished] = useState(true);
  const [courseOrder, setCourseOrder] = useState(1);

  // Lesson editor state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonCourseId, setLessonCourseId] = useState(courses[0]?.id || '');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSubject, setLessonSubject] = useState('');
  const [lessonDuration, setLessonDuration] = useState(30);
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonKeyPointsRaw, setLessonKeyPointsRaw] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonOrder, setLessonOrder] = useState(1);

  // Note editor state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteCourseId, setNoteCourseId] = useState(courses[0]?.id || '');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('');
  const [noteClassOrTrade, setNoteClassOrTrade] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteResourceUrl, setNoteResourceUrl] = useState('');

  // Quiz editor state
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizCourseId, setQuizCourseId] = useState(courses[0]?.id || '');
  const [quizTitle, setQuizTitle] = useState('');
  const [quizSubject, setQuizSubject] = useState('');
  const [quizTimeLimit, setQuizTimeLimit] = useState(10);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    {
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
  ]);

  useEffect(() => {
    if (courses.length > 0) {
      if (!lessonCourseId) setLessonCourseId(courses[0].id);
      if (!noteCourseId) setNoteCourseId(courses[0].id);
      if (!quizCourseId) setQuizCourseId(courses[0].id);
    }
  }, [courses, lessonCourseId, noteCourseId, quizCourseId]);

  const loadUsersAndAdmins = async () => {
    if (!isAdmin) return;
    try {
      const [studs, adms] = await Promise.all([
        fetchAllStudentsForAdmin(),
        fetchAdminAccounts(),
      ]);
      setStudents(studs);
      setAdminsList(adms);
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load user records.',
      });
    }
  };

  useEffect(() => {
    if (isAdmin && (activeTab === 'students' || activeTab === 'overview')) {
      void loadUsersAndAdmins();
    }
  }, [isAdmin, activeTab]);

  // Strict authorization gate
  if (!user || !isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-950 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-white">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="mt-4 text-xl font-bold">Authorized Admin Access Required</h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Ordinary student accounts cannot access the Admin Panel. Please sign in with an authorized administrator account.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => onNavigate('admin-login')}
              className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-bold hover:bg-amber-400"
            >
              Go to Admin Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-2.5 rounded-lg border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ensureParentCourse = async (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    if (found) {
      await ensureCourseExistsInCloud(found);
    }
  };

  const handleSeedCloud = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await seedStarterCatalog(user.uid);
      await onDataRefresh();
      setNotice({
        type: 'ok',
        text: 'All starter Class 9–UPSC and ITI Trade courses, lessons, notes, and quizzes synced to Firestore.',
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Sync failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setBusy(true);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setSiteForm((prev) => ({ ...prev, ownerPhotoUrl: compressed }));
      setNotice({
        type: 'ok',
        text: 'Photo prepared! Click "Save Website Settings" below to publish it on the homepage.',
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Photo upload failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSafeHttpOrDataImageUrl(siteForm.ownerPhotoUrl)) {
      setNotice({ type: 'err', text: 'Owner Photo URL must be a valid HTTPS URL or uploaded image.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await saveSiteSettings(siteForm, user.uid);
      await onDataRefresh();
      setNotice({
        type: 'ok',
        text: 'Website settings and owner profile photo saved and live on the homepage.',
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save settings.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await upsertCourse({
        id: editingCourseId || undefined,
        title: courseTitle,
        category: courseCategory,
        subjectGroup: courseSubjectGroup,
        tradeOrClassCode: courseCode,
        language: courseLang,
        description: courseDesc,
        instructorName: courseInstructor,
        isPublished: coursePublished,
        orderIndex: courseOrder,
      });
      await onDataRefresh();
      setEditingCourseId(null);
      setCourseTitle('');
      setCourseSubjectGroup('');
      setCourseDesc('');
      setNotice({ type: 'ok', text: 'Course saved to Firestore.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save course.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await ensureParentCourse(lessonCourseId);
      const points = lessonKeyPointsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await upsertLesson({
        id: editingLessonId || undefined,
        courseId: lessonCourseId,
        title: lessonTitle,
        subject: lessonSubject,
        durationMinutes: lessonDuration,
        summary: lessonSummary,
        content: lessonContent,
        keyPoints: points,
        videoUrl: lessonVideoUrl,
        orderIndex: lessonOrder,
      });
      await onDataRefresh();
      setEditingLessonId(null);
      setLessonTitle('');
      setLessonSubject('');
      setLessonSummary('');
      setLessonContent('');
      setLessonKeyPointsRaw('');
      setLessonVideoUrl('');
      setNotice({ type: 'ok', text: 'Lesson saved to Firestore.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save lesson.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await ensureParentCourse(noteCourseId);
      await upsertNote({
        id: editingNoteId || undefined,
        courseId: noteCourseId,
        title: noteTitle,
        subject: noteSubject,
        classOrTrade: noteClassOrTrade,
        content: noteContent,
        resourceUrl: noteResourceUrl,
      });
      await onDataRefresh();
      setEditingNoteId(null);
      setNoteTitle('');
      setNoteSubject('');
      setNoteClassOrTrade('');
      setNoteContent('');
      setNoteResourceUrl('');
      setNotice({ type: 'ok', text: 'Study note saved to Firestore.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save note.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedQuestions = quizQuestions.filter(
      (q) => q.question.trim() && q.options.every((o) => o.trim()),
    );
    if (cleanedQuestions.length === 0) {
      setNotice({
        type: 'err',
        text: 'Add at least one complete question with all 4 options.',
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await ensureParentCourse(quizCourseId);
      await upsertQuiz({
        id: editingQuizId || undefined,
        courseId: quizCourseId,
        title: quizTitle,
        subject: quizSubject,
        timeLimitMinutes: quizTimeLimit,
        questions: cleanedQuestions,
      });
      await onDataRefresh();
      setEditingQuizId(null);
      setQuizTitle('');
      setQuizSubject('');
      setQuizQuestions([
        { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' },
      ]);
      setNotice({ type: 'ok', text: 'Quiz saved to Firestore.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save quiz.' });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStudentStatus = async (student: UserProfile) => {
    setBusy(true);
    setNotice(null);
    try {
      const nextStatus = student.status === 'active' ? 'suspended' : 'active';
      await adminUpdateUserProfile(student.uid, {
        status: nextStatus,
        targetTrack: student.targetTrack,
        displayName: student.displayName,
      });
      await loadUsersAndAdmins();
      setNotice({
        type: 'ok',
        text: `Updated ${student.displayName} status to ${nextStatus}.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      await addAdminAccount(newAdminUid.trim(), newAdminEmail.trim(), newAdminName.trim() || 'Admin', user.uid);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      await loadUsersAndAdmins();
      setNotice({ type: 'ok', text: 'Authorized admin added.' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to add admin.' });
    } finally {
      setBusy(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'settings', label: 'Profile Photo & Settings', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'courses', label: 'Courses & ITI Trades', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'lessons', label: 'Lessons', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'notes', label: 'Study Notes', icon: <FileText className="w-4 h-4" /> },
    { id: 'quizzes', label: 'Quizzes', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'students', label: 'Student Accounts', icon: <Users className="w-4 h-4" /> },
  ];

  const isBootstrappedAdmin =
    user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-slate-950 text-slate-200 shrink-0 p-4 lg:p-5 flex flex-col justify-between">
        <div>
          <div className="pb-4 border-b border-slate-800">
            <p className="text-xs font-mono text-amber-400">ADMIN CONSOLE</p>
            <p className="mt-1 text-sm font-bold text-white truncate">{user.email}</p>
          </div>
          <nav className="mt-4 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === item.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block pt-4 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-900"
          >
            View Live Homepage →
          </button>
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('home'))}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-950/50"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl">
        {notice && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-950">Admin Dashboard</h1>
                <p className="text-sm text-slate-600">
                  Manage owner photo, courses, classes, ITI trades, lessons, notes, quizzes, and student accounts.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeedCloud()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
              >
                <CloudUpload className="w-4 h-4" />
                {isFromCloud ? 'Re-sync Starter Catalog' : 'Import Starter Catalog to Firestore'}
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Courses &amp; Trades</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                  {courses.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Lessons</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                  {lessons.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Study Notes</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                  {notes.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Quizzes</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                  {quizzes.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Students</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
                  {students.length}
                </p>
              </div>
            </div>

            {!isFromCloud && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <p className="text-sm font-bold text-amber-950">
                  Cloud Catalog Not Initialized Yet
                </p>
                <p className="mt-1 text-xs sm:text-sm text-amber-900">
                  The website is currently showing the built-in Class 9–UPSC and ITI All Trades starter courses. Click &ldquo;Import Starter Catalog to Firestore&rdquo; above to save them to your live Firestore database so you can edit or expand any item.
                </p>
              </div>
            )}
          </div>
        )}

        {/* PROFILE PHOTO & WEBSITE SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-950">
                Profile Photo &amp; Website Settings
              </h1>
              <p className="text-sm text-slate-600">
                Upload the official website owner photo and customize homepage branding.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-xl p-6">
              {/* Photo Upload Column */}
              <div className="lg:col-span-4 space-y-4">
                <p className="text-xs font-semibold text-slate-700">Official Owner Portrait Preview</p>
                <div className="aspect-[4/5] w-full max-w-[260px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 flex items-center justify-center">
                  {siteForm.ownerPhotoUrl ? (
                    <img
                      src={siteForm.ownerPhotoUrl}
                      alt={siteForm.ownerName}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="text-center p-4 text-slate-300 text-xs">
                      No photo uploaded yet
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Upload Exact Owner Photo (JPG, PNG, WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
                  />
                </div>

                <div>
                  <label htmlFor="owner-photo-url" className="block text-xs font-semibold text-slate-700">
                    Or Paste Photo HTTPS URL
                  </label>
                  <input
                    id="owner-photo-url"
                    type="text"
                    value={siteForm.ownerPhotoUrl}
                    onChange={(e) =>
                      setSiteForm((prev) => ({ ...prev, ownerPhotoUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="mt-1 w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Branding Fields Column */}
              <div className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="site-name" className="block text-xs font-semibold text-slate-700">
                      Website Heading
                    </label>
                    <input
                      id="site-name"
                      type="text"
                      required
                      maxLength={80}
                      value={siteForm.siteName}
                      onChange={(e) =>
                        setSiteForm((prev) => ({ ...prev, siteName: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="site-tagline" className="block text-xs font-semibold text-slate-700">
                      Tagline
                    </label>
                    <input
                      id="site-tagline"
                      type="text"
                      required
                      maxLength={120}
                      value={siteForm.tagline}
                      onChange={(e) =>
                        setSiteForm((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="welcome-hindi" className="block text-xs font-semibold text-slate-700">
                    Hindi Welcome Message
                  </label>
                  <textarea
                    id="welcome-hindi"
                    rows={2}
                    required
                    maxLength={300}
                    value={siteForm.welcomeHindi}
                    onChange={(e) =>
                      setSiteForm((prev) => ({ ...prev, welcomeHindi: e.target.value }))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="owner-name" className="block text-xs font-semibold text-slate-700">
                      Owner Name
                    </label>
                    <input
                      id="owner-name"
                      type="text"
                      required
                      maxLength={80}
                      value={siteForm.ownerName}
                      onChange={(e) =>
                        setSiteForm((prev) => ({ ...prev, ownerName: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="owner-title" className="block text-xs font-semibold text-slate-700">
                      Owner Role / Subtitle
                    </label>
                    <input
                      id="owner-title"
                      type="text"
                      required
                      maxLength={120}
                      value={siteForm.ownerTitle}
                      onChange={(e) =>
                        setSiteForm((prev) => ({ ...prev, ownerTitle: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="owner-bio" className="block text-xs font-semibold text-slate-700">
                    Owner Bio
                  </label>
                  <textarea
                    id="owner-bio"
                    rows={3}
                    maxLength={600}
                    value={siteForm.ownerBio}
                    onChange={(e) =>
                      setSiteForm((prev) => ({ ...prev, ownerBio: e.target.value }))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="site-announcement" className="block text-xs font-semibold text-slate-700">
                    Homepage Announcement Line
                  </label>
                  <input
                    id="site-announcement"
                    type="text"
                    maxLength={200}
                    value={siteForm.announcement}
                    onChange={(e) =>
                      setSiteForm((prev) => ({ ...prev, announcement: e.target.value }))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
                  >
                    {busy ? 'Saving...' : 'Save Website Settings'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* COURSES & ITI TRADES */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-slate-950">
              Manage Courses, Classes &amp; ITI Trades
            </h1>

            <form
              onSubmit={(e) => void handleSaveCourse(e)}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-slate-950">
                {editingCourseId ? 'Edit Course' : 'Add New Course / ITI Trade'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Course Title</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="e.g., Class 10 Science NCERT or ITI Electrician"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value as CourseCategory)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {(Object.keys(CATEGORY_LABELS) as CourseCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject Group</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={courseSubjectGroup}
                    onChange={(e) => setCourseSubjectGroup(e.target.value)}
                    placeholder="Maths, Physics, Trade Theory"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Class / Trade Code</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="ITI-ELEC"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Language</label>
                  <select
                    value={courseLang}
                    onChange={(e) => setCourseLang(e.target.value as LanguageOption)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Hindi & English">Hindi &amp; English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="English">English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Order Index</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={courseOrder}
                    onChange={(e) => setCourseOrder(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Instructor Name</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={courseInstructor}
                    onChange={(e) => setCourseInstructor(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={coursePublished}
                      onChange={(e) => setCoursePublished(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Published on Homepage
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  required
                  maxLength={600}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  {editingCourseId ? 'Update Course' : 'Create Course'}
                </button>
                {editingCourseId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourseId(null);
                      setCourseTitle('');
                      setCourseSubjectGroup('');
                      setCourseDesc('');
                    }}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            {/* Courses Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Code</th>
                      <th className="py-3 px-4 font-semibold">Title</th>
                      <th className="py-3 px-4 font-semibold">Track</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {courses.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono text-xs text-amber-700">{c.tradeOrClassCode}</td>
                        <td className="py-3 px-4 font-semibold text-slate-950">{c.title}</td>
                        <td className="py-3 px-4 text-slate-600">{CATEGORY_LABELS[c.category]}</td>
                        <td className="py-3 px-4 text-xs">
                          {c.isPublished ? 'Published' : 'Draft'}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourseId(c.id);
                              setCourseTitle(c.title);
                              setCourseCategory(c.category);
                              setCourseSubjectGroup(c.subjectGroup);
                              setCourseCode(c.tradeOrClassCode);
                              setCourseLang(c.language);
                              setCourseDesc(c.description);
                              setCourseInstructor(c.instructorName);
                              setCoursePublished(c.isPublished);
                              setCourseOrder(c.orderIndex);
                            }}
                            className="text-xs font-semibold text-slate-700 hover:text-amber-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void removeCourse(c.id).then(onDataRefresh);
                            }}
                            className="text-xs font-semibold text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* LESSONS MANAGER */}
        {activeTab === 'lessons' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-slate-950">Manage Lessons</h1>
            <form
              onSubmit={(e) => void handleSaveLesson(e)}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Course</label>
                  <select
                    value={lessonCourseId}
                    onChange={(e) => setLessonCourseId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.tradeOrClassCode} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Lesson Title</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={lessonSubject}
                    onChange={(e) => setLessonSubject(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Duration (mins)</label>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Order Index</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={lessonOrder}
                    onChange={(e) => setLessonOrder(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Video URL (optional)</label>
                  <input
                    type="url"
                    maxLength={500}
                    value={lessonVideoUrl}
                    onChange={(e) => setLessonVideoUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Summary</label>
                <input
                  type="text"
                  required
                  maxLength={400}
                  value={lessonSummary}
                  onChange={(e) => setLessonSummary(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Lesson Content</label>
                <textarea
                  rows={5}
                  required
                  maxLength={8000}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Key Takeaways (one per line)
                </label>
                <textarea
                  rows={3}
                  value={lessonKeyPointsRaw}
                  onChange={(e) => setLessonKeyPointsRaw(e.target.value)}
                  placeholder="Point 1&#10;Point 2"
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                {editingLessonId ? 'Update Lesson' : 'Create Lesson'}
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {lessons.map((l) => (
                <div key={l.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-950">{l.title}</p>
                    <p className="text-xs text-slate-500">
                      {l.subject} · {l.durationMinutes} mins
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLessonId(l.id);
                        setLessonCourseId(l.courseId);
                        setLessonTitle(l.title);
                        setLessonSubject(l.subject);
                        setLessonDuration(l.durationMinutes);
                        setLessonSummary(l.summary);
                        setLessonContent(l.content);
                        setLessonKeyPointsRaw(l.keyPoints.join('\n'));
                        setLessonVideoUrl(l.videoUrl);
                        setLessonOrder(l.orderIndex);
                      }}
                      className="text-xs font-semibold text-slate-700 hover:text-amber-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void removeLesson(l.id).then(onDataRefresh);
                      }}
                      className="text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOTES MANAGER */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-slate-950">Manage Study Notes</h1>
            <form
              onSubmit={(e) => void handleSaveNote(e)}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Course</label>
                  <select
                    value={noteCourseId}
                    onChange={(e) => setNoteCourseId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.tradeOrClassCode} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Note Title</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={noteSubject}
                    onChange={(e) => setNoteSubject(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Class / Trade Label</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={noteClassOrTrade}
                    onChange={(e) => setNoteClassOrTrade(e.target.value)}
                    placeholder="Class 10 / ITI Fitter"
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">PDF / Resource URL (optional)</label>
                  <input
                    type="url"
                    maxLength={500}
                    value={noteResourceUrl}
                    onChange={(e) => setNoteResourceUrl(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Notes Content</label>
                <textarea
                  rows={5}
                  required
                  maxLength={10000}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                {editingNoteId ? 'Update Note' : 'Save Study Note'}
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {notes.map((n) => (
                <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-950">{n.title}</p>
                    <p className="text-xs text-slate-500">
                      {n.classOrTrade} · {n.subject}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(n.id);
                        setNoteCourseId(n.courseId);
                        setNoteTitle(n.title);
                        setNoteSubject(n.subject);
                        setNoteClassOrTrade(n.classOrTrade);
                        setNoteContent(n.content);
                        setNoteResourceUrl(n.resourceUrl);
                      }}
                      className="text-xs font-semibold text-slate-700 hover:text-amber-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void removeNote(n.id).then(onDataRefresh);
                      }}
                      className="text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUIZZES MANAGER */}
        {activeTab === 'quizzes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-slate-950">Manage Quizzes &amp; MCQs</h1>
            <form
              onSubmit={(e) => void handleSaveQuiz(e)}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Course</label>
                  <select
                    value={quizCourseId}
                    onChange={(e) => setQuizCourseId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.tradeOrClassCode} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Quiz Title</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject &amp; Mins</label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={quizSubject}
                      onChange={(e) => setQuizSubject(e.target.value)}
                      placeholder="Subject"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={quizTimeLimit}
                      onChange={(e) => setQuizTimeLimit(Number(e.target.value))}
                      className="w-20 px-2 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {quizQuestions.map((q, qIdx) => (
                  <div key={qIdx} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold text-slate-700">
                        Question {qIdx + 1}
                      </span>
                      {quizQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizQuestions((prev) => prev.filter((_, idx) => idx !== qIdx))
                          }
                          className="text-xs text-red-600 font-semibold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Enter question statement"
                      value={q.question}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuizQuestions((prev) =>
                          prev.map((item, idx) => (idx === qIdx ? { ...item, question: val } : item)),
                        );
                      }}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <input
                          key={oIdx}
                          type="text"
                          required
                          placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                          value={opt}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuizQuestions((prev) =>
                              prev.map((item, idx) => {
                                if (idx !== qIdx) return item;
                                const nextOpts: [string, string, string, string] = [...item.options] as [
                                  string,
                                  string,
                                  string,
                                  string,
                                ];
                                nextOpts[oIdx] = val;
                                return { ...item, options: nextOpts };
                              }),
                            );
                          }}
                          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={q.correctIndex}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setQuizQuestions((prev) =>
                            prev.map((item, idx) =>
                              idx === qIdx ? { ...item, correctIndex: val } : item,
                            ),
                          );
                        }}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      >
                        <option value={0}>Correct: Option A</option>
                        <option value={1}>Correct: Option B</option>
                        <option value={2}>Correct: Option C</option>
                        <option value={3}>Correct: Option D</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Explanation (shown after submission)"
                        value={q.explanation}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuizQuestions((prev) =>
                            prev.map((item, idx) =>
                              idx === qIdx ? { ...item, explanation: val } : item,
                            ),
                          );
                        }}
                        className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setQuizQuestions((prev) => [
                      ...prev,
                      {
                        question: '',
                        options: ['', '', '', ''],
                        correctIndex: 0,
                        explanation: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Question
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  {editingQuizId ? 'Update Quiz' : 'Save Quiz'}
                </button>
              </div>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {quizzes.map((q) => (
                <div key={q.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-slate-950">{q.title}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {q.subject} · {q.questions.length} Questions · {q.timeLimitMinutes} mins
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuizId(q.id);
                        setQuizCourseId(q.courseId);
                        setQuizTitle(q.title);
                        setQuizSubject(q.subject);
                        setQuizTimeLimit(q.timeLimitMinutes);
                        setQuizQuestions(q.questions);
                      }}
                      className="text-xs font-semibold text-slate-700 hover:text-amber-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void removeQuiz(q.id).then(onDataRefresh);
                      }}
                      className="text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STUDENT ACCOUNTS & ADMIN ACCESS */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-950">Student Accounts</h1>
                <p className="text-sm text-slate-600">
                  Manage registered student profiles, study tracks, and active/suspended access.
                </p>
              </div>
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search student name or email..."
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg w-full sm:w-64"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Student</th>
                      <th className="py-3 px-4 font-semibold">Email</th>
                      <th className="py-3 px-4 font-semibold">Target Track</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students
                      .filter((s) => {
                        const q = studentSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          s.displayName.toLowerCase().includes(q) ||
                          s.email.toLowerCase().includes(q) ||
                          s.targetTrack.toLowerCase().includes(q)
                        );
                      })
                      .map((student) => (
                        <tr key={student.uid} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-semibold text-slate-950">
                            {student.displayName}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{student.email}</td>
                          <td className="py-3 px-4">
                            <select
                              value={student.targetTrack}
                              onChange={(e) => {
                                const nextTrack = e.target.value;
                                void adminUpdateUserProfile(student.uid, {
                                  status: student.status,
                                  targetTrack: nextTrack,
                                  displayName: student.displayName,
                                }).then(loadUsersAndAdmins);
                              }}
                              className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                            >
                              {TARGET_TRACK_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4 text-xs font-semibold">
                            <span
                              className={
                                student.status === 'active' ? 'text-emerald-700' : 'text-red-700'
                              }
                            >
                              {student.status === 'active' ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleStudentStatus(student)}
                              className="text-xs font-semibold text-slate-700 hover:text-amber-700"
                            >
                              {student.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                          No registered student profiles yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {isBootstrappedAdmin && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-950">
                  Authorized Administrator Accounts
                </h2>
                <p className="text-xs text-slate-600">
                  Primary owner <strong>{BOOTSTRAPPED_ADMIN_EMAIL}</strong> always has admin access. You can optionally authorize additional admin UIDs below.
                </p>

                <form onSubmit={(e) => void handleAddAdmin(e)} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Firebase User UID"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Admin Email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Admin Name"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    Authorize Admin
                  </button>
                </form>

                {adminsList.length > 0 && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                    {adminsList.map((adm) => (
                      <div key={adm.uid} className="py-2 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-slate-900">{adm.displayName}</span> ·{' '}
                          <span className="text-slate-600">{adm.email}</span> ·{' '}
                          <span className="font-mono text-slate-400">{adm.uid}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            void removeAdminAccount(adm.uid).then(loadUsersAndAdmins);
                          }}
                          className="text-red-600 font-semibold hover:text-red-700"
                        >
                          Revoke
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
