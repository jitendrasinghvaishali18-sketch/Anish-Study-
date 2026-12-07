import { BookOpen, CheckCircle2, LogOut, MailCheck, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateOwnStudentTrack } from '../services/studyService';
import {
  AppView,
  CATEGORY_LABELS,
  Course,
  LessonProgress,
  QuizAttempt,
  TARGET_TRACK_OPTIONS,
} from '../types/study';

interface StudentDashboardProps {
  courses: Course[];
  lessonProgress: LessonProgress[];
  quizAttempts: QuizAttempt[];
  onSelectCourse: (courseId: string, tab?: 'lessons' | 'notes' | 'quizzes') => void;
  onNavigate: (view: AppView) => void;
}

export function StudentDashboard({
  courses,
  lessonProgress,
  quizAttempts,
  onSelectCourse,
  onNavigate,
}: StudentDashboardProps) {
  const {
    user,
    userProfile,
    isSuspended,
    logout,
    resendVerificationEmail,
    refreshUserState,
  } = useAuth();

  const [displayName, setDisplayName] = useState(
    userProfile?.displayName || user?.displayName || 'Student',
  );
  const [targetTrack, setTargetTrack] = useState(
    userProfile?.targetTrack || TARGET_TRACK_OPTIONS[1],
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Student Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in to access your study dashboard, completed lessons, and quiz scores.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('student-login')}
          className="mt-5 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg"
        >
          Go to Student Login
        </button>
      </div>
    );
  }

  if (isSuspended) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-red-200 rounded-xl p-8 text-center">
          <h1 className="text-xl font-bold text-red-900">Account Suspended</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your student account has been temporarily suspended by an administrator. Please contact the Anish Study team.
          </p>
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('home'))}
            className="mt-6 px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const completedCount = lessonProgress.filter((p) => p.completed).length;
  const avgScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((acc, a) => acc + a.percentage, 0) / quizAttempts.length,
        )
      : 0;

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.emailVerified) return;
    setSavingProfile(true);
    setFeedback(null);
    try {
      await updateOwnStudentTrack(user.uid, targetTrack, displayName);
      await refreshUserState();
      setFeedback('Study preferences updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-amber-700">STUDENT DASHBOARD</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-950">
            Welcome, {userProfile?.displayName || user.displayName || user.email}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user.email} · Target: {userProfile?.targetTrack || targetTrack}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Browse Courses
          </button>
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('home'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Email Verification Gate for Email/Password Signups */}
      {!user.emailVerified && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">Verify your email address</h2>
              <p className="mt-1 text-xs sm:text-sm text-amber-900 leading-relaxed">
                We sent a verification link to <strong>{user.email}</strong>. Click the link in your inbox, then click Refresh Status to unlock saved lesson progress and quiz history.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                void resendVerificationEmail().then(() =>
                  setFeedback('Verification email resent. Please check your inbox.'),
                );
              }}
              className="px-3.5 py-2 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => void refreshUserState()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Status
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs sm:text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Lessons Completed</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Quizzes Submitted</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
            {quizAttempts.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Average Quiz Score</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
            {avgScore}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Available Tracks</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums">
            {courses.filter((c) => c.isPublished).length}
          </p>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Study Preferences */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-950">Profile &amp; Study Goal</h2>
          <form onSubmit={(e) => void handleSavePreferences(e)} className="mt-4 space-y-4">
            <div>
              <label htmlFor="dash-name" className="block text-xs font-semibold text-slate-700">
                Student Name
              </label>
              <input
                id="dash-name"
                type="text"
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div>
              <label htmlFor="dash-track" className="block text-xs font-semibold text-slate-700">
                Primary Class / Exam / ITI Trade
              </label>
              <select
                id="dash-track"
                value={targetTrack}
                onChange={(e) => setTargetTrack(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                {TARGET_TRACK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={!user.emailVerified || savingProfile}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </div>

        {/* Quiz History & Quick Resume */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-950">Recent Quiz Attempts</h2>
            {quizAttempts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">
                You haven’t submitted any quizzes yet. Pick a course below and try a CBT or Board quiz.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Quiz</th>
                      <th className="py-2 px-4 font-semibold text-right">Score</th>
                      <th className="py-2 pl-4 font-semibold text-right">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quizAttempts.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-4 font-medium text-slate-900">{att.quizTitle}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {att.score}/{att.totalQuestions}
                        </td>
                        <td className="py-2.5 pl-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                          {att.percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-950">Quick Resume Courses</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {courses
                .filter((c) => c.isPublished)
                .slice(0, 6)
                .map((course) => {
                  const doneInCourse = lessonProgress.filter(
                    (p) => p.courseId === course.id && p.completed,
                  ).length;
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => onSelectCourse(course.id, 'lessons')}
                      className="text-left p-4 rounded-xl border border-slate-200 hover:border-amber-400 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{CATEGORY_LABELS[course.category]}</span>
                        {doneInCourse > 0 && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold tabular-nums">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {doneInCourse} done
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-bold text-slate-950 line-clamp-1">
                        {course.title}
                      </p>
                      <p className="mt-1 text-xs text-amber-700 font-semibold inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        Continue Learning
                      </p>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
