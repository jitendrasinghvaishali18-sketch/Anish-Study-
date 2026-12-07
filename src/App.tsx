import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginPage, StudentAuthPage } from './components/AuthPages';
import { CourseViewer } from './components/CourseViewer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { StudentDashboard } from './components/StudentDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  DEFAULT_COURSES,
  DEFAULT_LESSONS,
  DEFAULT_NOTES,
  DEFAULT_QUIZZES,
  DEFAULT_SITE_SETTINGS,
} from './data/defaultCatalog';
import {
  fetchCatalog,
  fetchSiteSettings,
  fetchStudentProgress,
  fetchStudentQuizAttempts,
} from './services/studyService';
import {
  AppView,
  Course,
  CourseCategory,
  Lesson,
  LessonProgress,
  Note,
  Quiz,
  QuizAttempt,
  SiteSettings,
} from './types/study';

function AppShell() {
  const { authReady, user } = useAuth();
  const [view, setView] = useState<AppView>('home');
  const [categoryPreset, setCategoryPreset] = useState<CourseCategory | 'all'>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(DEFAULT_COURSES[0].id);
  const [selectedCourseTab, setSelectedCourseTab] = useState<'lessons' | 'notes' | 'quizzes'>(
    'lessons',
  );

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [lessons, setLessons] = useState<Lesson[]>(DEFAULT_LESSONS);
  const [notes, setNotes] = useState<Note[]>(DEFAULT_NOTES);
  const [quizzes, setQuizzes] = useState<Quiz[]>(DEFAULT_QUIZZES);
  const [isFromCloud, setIsFromCloud] = useState(false);

  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);

  const loadPublicData = useCallback(async () => {
    const [loadedSettings, catalog] = await Promise.all([
      fetchSiteSettings(),
      fetchCatalog(),
    ]);
    setSettings(loadedSettings);
    setCourses(catalog.courses);
    setLessons(catalog.lessons);
    setNotes(catalog.notes);
    setQuizzes(catalog.quizzes);
    setIsFromCloud(catalog.isFromCloud);
  }, []);

  const loadStudentActivity = useCallback(async () => {
    if (!authReady || !user) {
      setLessonProgress([]);
      setQuizAttempts([]);
      return;
    }
    const [prog, attempts] = await Promise.all([
      fetchStudentProgress(user.uid),
      fetchStudentQuizAttempts(user.uid),
    ]);
    setLessonProgress(prog);
    setQuizAttempts(attempts);
  }, [authReady, user]);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    void loadStudentActivity();
  }, [loadStudentActivity]);

  const handleNavigate = (nextView: AppView) => {
    if (nextView === 'courses') {
      setCategoryPreset('all');
      setView('home');
      setTimeout(() => {
        document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    if (nextView === 'iti-trades') {
      setCategoryPreset('iti-trade');
      setView('home');
      setTimeout(() => {
        document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    if (nextView === 'quizzes') {
      const firstQuizCourse = quizzes[0]?.courseId || courses[0]?.id;
      if (firstQuizCourse) {
        setSelectedCourseId(firstQuizCourse);
        setSelectedCourseTab('quizzes');
        setView('course-detail');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCourse = (
    courseId: string,
    tab: 'lessons' | 'notes' | 'quizzes' = 'lessons',
  ) => {
    setSelectedCourseId(courseId);
    setSelectedCourseTab(tab);
    setView('course-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar
        currentView={view}
        siteName={settings.siteName}
        onNavigate={handleNavigate}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomePage
            key={categoryPreset}
            settings={settings}
            courses={courses}
            lessons={lessons}
            notes={notes}
            quizzes={quizzes}
            initialCategoryFilter={categoryPreset}
            onSelectCourse={handleSelectCourse}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'course-detail' && activeCourse && (
          <CourseViewer
            course={activeCourse}
            lessons={lessons.filter((l) => l.courseId === activeCourse.id)}
            notes={notes.filter((n) => n.courseId === activeCourse.id)}
            quizzes={quizzes.filter((q) => q.courseId === activeCourse.id)}
            initialTab={selectedCourseTab}
            lessonProgress={lessonProgress}
            onProgressChanged={() => void loadStudentActivity()}
            onBack={() => handleNavigate('home')}
            onRequireLogin={() => handleNavigate('student-login')}
          />
        )}

        {(view === 'student-login' || view === 'student-signup') && (
          <StudentAuthPage
            mode={view}
            siteName={settings.siteName}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'student-dashboard' && (
          <StudentDashboard
            courses={courses}
            lessonProgress={lessonProgress}
            quizAttempts={quizAttempts}
            onSelectCourse={handleSelectCourse}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'admin-login' && (
          <AdminLoginPage siteName={settings.siteName} onNavigate={handleNavigate} />
        )}

        {view === 'admin-panel' && (
          <AdminPanel
            settings={settings}
            courses={courses}
            lessons={lessons}
            notes={notes}
            quizzes={quizzes}
            isFromCloud={isFromCloud}
            onDataRefresh={loadPublicData}
            onNavigate={handleNavigate}
          />
        )}
      </div>

      {/* Quiet, Functional Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
          <div className="text-center sm:text-left">
            <span className="font-bold text-slate-950">{settings.siteName}</span>
            <span className="mx-2 text-slate-300">|</span>
            <span>{settings.tagline}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('courses')}
              className="hover:text-slate-950"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('iti-trades')}
              className="hover:text-slate-950"
            >
              ITI Trades
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('student-login')}
              className="hover:text-slate-950"
            >
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin-login')}
              className="font-semibold text-slate-800 hover:text-amber-700"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
