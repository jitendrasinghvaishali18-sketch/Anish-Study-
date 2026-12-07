import { ArrowLeft, BookOpen, CheckCircle2, Clock, ExternalLink, FileText, HelpCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { saveQuizAttempt, toggleLessonProgress } from '../services/studyService';
import {
  CATEGORY_LABELS,
  Course,
  Lesson,
  LessonProgress,
  Note,
  Quiz,
} from '../types/study';

interface CourseViewerProps {
  course: Course;
  lessons: Lesson[];
  notes: Note[];
  quizzes: Quiz[];
  initialTab?: 'lessons' | 'notes' | 'quizzes';
  lessonProgress: LessonProgress[];
  onProgressChanged: () => void;
  onBack: () => void;
  onRequireLogin: () => void;
}

export function CourseViewer({
  course,
  lessons,
  notes,
  quizzes,
  initialTab = 'lessons',
  lessonProgress,
  onProgressChanged,
  onBack,
  onRequireLogin,
}: CourseViewerProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'lessons' | 'notes' | 'quizzes'>(initialTab);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id || '');
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id || '');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submittedQuizId, setSubmittedQuizId] = useState<string | null>(null);
  const [savingAction, setSavingAction] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (lessons.length > 0 && !lessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(lessons[0].id);
    }
  }, [lessons, selectedLessonId]);

  useEffect(() => {
    if (quizzes.length > 0 && !quizzes.some((q) => q.id === selectedQuizId)) {
      setSelectedQuizId(quizzes[0].id);
    }
  }, [quizzes, selectedQuizId]);

  const activeLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0];
  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  const isLessonDone = (lessonId: string) =>
    lessonProgress.some((p) => p.lessonId === lessonId && p.completed);

  const handleToggleComplete = async (lesson: Lesson) => {
    if (!user) {
      onRequireLogin();
      return;
    }
    if (!user.emailVerified) {
      setStatusMessage('Please verify your email address in the Student Dashboard to save progress.');
      return;
    }
    setSavingAction(true);
    setStatusMessage(null);
    try {
      const nextState = !isLessonDone(lesson.id);
      await toggleLessonProgress(user.uid, lesson.id, course.id, nextState);
      onProgressChanged();
      setStatusMessage(nextState ? 'Lesson marked as completed.' : 'Lesson marked as incomplete.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleQuizSubmit = async (quiz: Quiz) => {
    setSubmittedQuizId(quiz.id);
    const total = quiz.questions.length;
    const correct = quiz.questions.reduce(
      (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
      0,
    );
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    if (user && user.emailVerified) {
      setSavingAction(true);
      try {
        await saveQuizAttempt({
          userId: user.uid,
          quizId: quiz.id,
          courseId: course.id,
          quizTitle: quiz.title,
          score: correct,
          totalQuestions: total,
          percentage: pct,
        });
        onProgressChanged();
        setStatusMessage(`Score saved to your Student Dashboard: ${correct}/${total} (${pct}%).`);
      } finally {
        setSavingAction(false);
      }
    } else if (!user) {
      setStatusMessage(`You scored ${correct}/${total} (${pct}%). Sign in to save your quiz history.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </button>

      {/* Course Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-mono text-amber-700">{course.tradeOrClassCode}</span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_LABELS[course.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{course.language}</span>
          <span aria-hidden="true">·</span>
          <span>Mentor: {course.instructorName}</span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-950">
          {course.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          {course.description}
        </p>

        {/* Tab Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('lessons')}
            className={`px-4 py-2 rounded-md text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'lessons'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Lessons ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 rounded-md text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'notes'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <FileText className="w-4 h-4" />
            Notes ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quizzes')}
            className={`px-4 py-2 rounded-md text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'quizzes'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Quizzes ({quizzes.length})
          </button>
        </div>

        {statusMessage && (
          <div className="mt-4 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs sm:text-sm text-amber-900">
            {statusMessage}
          </div>
        )}
      </div>

      {/* LESSONS TAB */}
      {activeTab === 'lessons' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            {lessons.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
                No lessons added to this course yet.
              </div>
            ) : (
              lessons.map((lesson, idx) => {
                const done = isLessonDone(lesson.id);
                const selected = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      selected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs opacity-80">
                      <span className="font-mono tabular-nums">
                        Lesson {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {lesson.durationMinutes}m
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold leading-snug">{lesson.title}</p>
                    <p className="mt-1 text-xs opacity-75">{lesson.subject}</p>
                    {done && (
                      <p className="mt-2 text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-8">
            {activeLesson ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">
                      {activeLesson.subject} · {activeLesson.durationMinutes} min read
                    </p>
                    <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-950">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => void handleToggleComplete(activeLesson)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      isLessonDone(activeLesson.id)
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isLessonDone(activeLesson.id) ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                <p className="mt-4 text-sm font-medium text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200">
                  {activeLesson.summary}
                </p>

                {activeLesson.videoUrl && (
                  <div className="mt-4">
                    <a
                      href={activeLesson.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800"
                    >
                      Watch Class Video Lecture
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}

                <div className="mt-6 whitespace-pre-line text-sm sm:text-base text-slate-800 leading-relaxed">
                  {activeLesson.content}
                </div>

                {activeLesson.keyPoints.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-slate-200">
                    <h3 className="text-sm font-bold text-slate-950">Key Exam Takeaways</h3>
                    <ul className="mt-3 space-y-2">
                      {activeLesson.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <span className="font-mono text-xs text-amber-700 mt-0.5 tabular-nums">
                            {String(i + 1).padStart(2, '0')}.
                          </span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* NOTES TAB */}
      {activeTab === 'notes' && (
        <div className="mt-6 space-y-4">
          {notes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              No study notes uploaded for this course yet.
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">
                      {note.classOrTrade} · {note.subject}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-950">{note.title}</h3>
                  </div>
                  {note.resourceUrl && (
                    <a
                      href={note.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Open Attachment
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <div className="mt-4 whitespace-pre-line text-sm text-slate-800 leading-relaxed">
                  {note.content}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* QUIZZES TAB */}
      {activeTab === 'quizzes' && (
        <div className="mt-6 space-y-6">
          {quizzes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              No practice quizzes added for this course yet.
            </div>
          ) : (
            <>
              {quizzes.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {quizzes.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setSelectedQuizId(q.id);
                        setAnswers({});
                        setSubmittedQuizId(null);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                        activeQuiz?.id === q.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {q.title}
                    </button>
                  ))}
                </div>
              )}

              {activeQuiz && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {activeQuiz.subject} · {activeQuiz.questions.length} Questions ·{' '}
                        {activeQuiz.timeLimitMinutes} Minutes
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-950">{activeQuiz.title}</h2>
                    </div>
                    {submittedQuizId === activeQuiz.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setAnswers({});
                          setSubmittedQuizId(null);
                        }}
                        className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Retake Quiz
                      </button>
                    )}
                  </div>

                  <div className="mt-6 space-y-6">
                    {activeQuiz.questions.map((q, qIdx) => {
                      const chosen = answers[qIdx];
                      const isSubmitted = submittedQuizId === activeQuiz.id;
                      return (
                        <div key={qIdx} className="pb-6 border-b border-slate-100 last:border-b-0">
                          <p className="text-sm sm:text-base font-semibold text-slate-950">
                            <span className="font-mono text-amber-700 mr-2 tabular-nums">
                              Q{qIdx + 1}.
                            </span>
                            {q.question}
                          </p>
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = chosen === optIdx;
                              const isCorrect = q.correctIndex === optIdx;
                              let btnClass =
                                'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                              if (isSubmitted) {
                                if (isCorrect) {
                                  btnClass =
                                    'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                                } else if (isSelected && !isCorrect) {
                                  btnClass = 'border-red-400 bg-red-50 text-red-900';
                                }
                              } else if (isSelected) {
                                btnClass = 'border-slate-900 bg-slate-900 text-white font-semibold';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={isSubmitted}
                                  onClick={() =>
                                    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                  }
                                  className={`text-left px-4 py-3 rounded-lg border text-sm transition-colors ${btnClass}`}
                                >
                                  <span className="font-mono text-xs mr-2 opacity-75">
                                    {String.fromCharCode(65 + optIdx)}.
                                  </span>
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {isSubmitted && (
                            <p className="mt-2.5 text-xs sm:text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              <span className="font-semibold text-slate-950">Explanation: </span>
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {submittedQuizId !== activeQuiz.id && (
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <p className="text-xs text-slate-500 tabular-nums">
                        Answered {Object.keys(answers).length} of {activeQuiz.questions.length}
                      </p>
                      <button
                        type="button"
                        disabled={savingAction}
                        onClick={() => void handleQuizSubmit(activeQuiz)}
                        className="px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                      >
                        Submit Quiz Answers
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
