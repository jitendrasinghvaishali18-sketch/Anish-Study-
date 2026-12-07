import { ArrowRight, BookOpen, CheckCircle2, FileText, GraduationCap, Search, Upload, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  AppView,
  CATEGORY_LABELS,
  Course,
  CourseCategory,
  Lesson,
  Note,
  Quiz,
  SiteSettings,
} from '../types/study';

interface HomePageProps {
  settings: SiteSettings;
  courses: Course[];
  lessons: Lesson[];
  notes: Note[];
  quizzes: Quiz[];
  initialCategoryFilter?: CourseCategory | 'all';
  onSelectCourse: (courseId: string, tab?: 'lessons' | 'notes' | 'quizzes') => void;
  onNavigate: (view: AppView) => void;
}

const ITI_TRADE_DIRECTORY = [
  { name: 'Electrician', code: 'NCVT-ELEC', focus: 'AC/DC Machines, Domestic Wiring & CBT' },
  { name: 'Fitter', code: 'NCVT-FIT', focus: 'Precision Measurement, Bench Work & Lathe' },
  { name: 'Welder', code: 'NCVT-WELD', focus: 'Arc, Gas, TIG/MIG Welding & Safety' },
  { name: 'COPA', code: 'NCVT-COPA', focus: 'MS Office, Tally, HTML, JS & Networking' },
  { name: 'Electronics Mechanic', code: 'NCVT-ELMX', focus: 'Semiconductors, PCB, Digital Logic' },
  { name: 'Mechanic Motor Vehicle', code: 'NCVT-MMV', focus: 'IC Engines, Transmission & Auto Electricals' },
  { name: 'Turner', code: 'NCVT-TURN', focus: 'Center Lathe, Thread Cutting & Taper Turning' },
  { name: 'Machinist', code: 'NCVT-MACH', focus: 'Milling, Shaping, Grinding & CNC Basics' },
  { name: 'Refrigeration & AC', code: 'NCVT-RAC', focus: 'Vapor Compression Cycle, Charging & Repair' },
  { name: 'Draughtsman Civil & Mech', code: 'NCVT-DRG', focus: 'AutoCAD, Isometric & Orthographic Views' },
  { name: 'Plumber', code: 'NCVT-PLMB', focus: 'Pipe Fittings, Sanitary Systems & Welding' },
  { name: 'Wireman', code: 'NCVT-WIRE', focus: 'Industrial Wiring, Conduit & Protection' },
];

export function HomePage({
  settings,
  courses,
  lessons,
  notes,
  quizzes,
  initialCategoryFilter = 'all',
  onSelectCourse,
  onNavigate,
}: HomePageProps) {
  const { user, isAdmin } = useAuth();
  const [activeCategory, setActiveCategory] = useState<CourseCategory | 'all'>(initialCategoryFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [photoLoadError, setPhotoLoadError] = useState(false);

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.isPublished),
    [courses],
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedCourses.filter((course) => {
      const matchesCat = activeCategory === 'all' || course.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.subjectGroup.toLowerCase().includes(q) ||
        course.tradeOrClassCode.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q)
      );
    });
  }, [publishedCourses, activeCategory, searchQuery]);

  const showOwnerImage = Boolean(settings.ownerPhotoUrl) && !photoLoadError;

  const findItiCourseId = (tradeName: string) => {
    const lower = tradeName.toLowerCase();
    const match = publishedCourses.find(
      (c) =>
        c.category === 'iti-trade' &&
        (c.title.toLowerCase().includes(lower) || c.subjectGroup.toLowerCase().includes(lower)),
    );
    return match?.id || publishedCourses.find((c) => c.category === 'iti-trade')?.id || publishedCourses[0]?.id;
  };

  return (
    <div className="bg-[#F8FAFC] text-slate-900">
      {/* HERO SECTION: Prominent Owner Photo + Heading + Tagline + Hindi Welcome */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Official Owner Profile Photo Column */}
            <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
              <div className="w-full max-w-[320px] sm:max-w-[350px] bg-slate-50 border border-slate-200 rounded-2xl p-3 shadow-sm">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-slate-900 flex items-center justify-center">
                  {showOwnerImage ? (
                    <img
                      src={settings.ownerPhotoUrl}
                      alt={`${settings.ownerName} — Official Profile Photo of ${settings.siteName}`}
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoLoadError(true)}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center text-center px-6 py-8">
                      <div className="w-24 h-24 rounded-full border-2 border-amber-400/60 bg-slate-800/80 flex items-center justify-center text-3xl font-extrabold tracking-tight text-amber-300">
                        AS
                      </div>
                      <p className="mt-5 text-sm font-semibold text-white">
                        {settings.ownerName}
                      </p>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed max-w-[210px]">
                        Official owner photo will appear here once uploaded in Website Settings.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate(isAdmin ? 'admin-panel' : 'admin-login')}
                        className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {isAdmin ? 'Upload Owner Photo' : 'Owner Photo Upload'}
                      </button>
                    </div>
                  )}
                </div>
                <div className="pt-3 px-1 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-950 truncate">{settings.ownerName}</p>
                    <p className="text-xs text-slate-600 truncate">{settings.ownerTitle}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Copy Column */}
            <div className="lg:col-span-7 text-center lg:text-left">
              {settings.announcement && (
                <p className="text-xs sm:text-sm font-medium text-amber-800 mb-3">
                  {settings.announcement}
                </p>
              )}

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-950 leading-[1.08] text-balance">
                {settings.siteName}
              </h1>

              <p className="mt-3 text-lg sm:text-xl font-bold text-amber-700 tracking-tight">
                {settings.tagline}
              </p>

              <div className="mt-5 p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  {settings.welcomeHindi}
                </p>
              </div>

              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {settings.ownerBio}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <a
                  href="#course-catalog"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Explore Courses
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      user ? (isAdmin ? 'admin-panel' : 'student-dashboard') : 'student-signup',
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {user ? (isAdmin ? 'Open Admin Panel' : 'Open Student Dashboard') : 'Join as Student'}
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Academic Track Strip below the Hero Split */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('class-10');
                document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <p className="text-xs font-mono text-slate-500 tabular-nums">01 · SCHOOL BOARDS</p>
              <p className="mt-1 text-base font-bold text-slate-950">Class 9 &amp; 10 NCERT</p>
              <p className="mt-1 text-xs text-slate-600">Maths, Science, SST &amp; Board PYQs</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('class-12');
                document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <p className="text-xs font-mono text-slate-500 tabular-nums">02 · SENIOR SECONDARY</p>
              <p className="mt-1 text-base font-bold text-slate-950">Class 11 &amp; 12 Core</p>
              <p className="mt-1 text-xs text-slate-600">Physics, Chemistry, Maths &amp; Humanities</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('upsc');
                document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <p className="text-xs font-mono text-slate-500 tabular-nums">03 · CIVIL SERVICES</p>
              <p className="mt-1 text-base font-bold text-slate-950">UPSC CSE Prelims &amp; Mains</p>
              <p className="mt-1 text-xs text-slate-600">Polity, History, Economy, CSAT &amp; GS</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('iti-trade');
                document.getElementById('course-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <p className="text-xs font-mono text-slate-500 tabular-nums">04 · NCVT TECHNICAL</p>
              <p className="mt-1 text-base font-bold text-slate-950">ITI All Trades</p>
              <p className="mt-1 text-xs text-slate-600">Electrician, Fitter, Welder, COPA &amp; More</p>
            </button>
          </div>
        </div>
      </section>

      {/* COURSE CATALOG SECTION */}
      <section id="course-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Structured Courses &amp; Study Tracks
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select any class, UPSC module, or ITI trade to read lessons, study notes, and take CBT quizzes.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Class, UPSC, or ITI trade..."
              aria-label="Search courses"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: 'All Tracks' },
              { id: 'class-9', label: 'Class 9' },
              { id: 'class-10', label: 'Class 10' },
              { id: 'class-11', label: 'Class 11' },
              { id: 'class-12', label: 'Class 12' },
              { id: 'upsc', label: 'UPSC CSE' },
              { id: 'iti-trade', label: 'ITI All Trades' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === tab.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No matching courses found</p>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing your search filter or switch to All Tracks.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.map((course) => {
              const lessonCount = lessons.filter((l) => l.courseId === course.id).length;
              const noteCount = notes.filter((n) => n.courseId === course.id).length;
              const quizCount = quizzes.filter((q) => q.courseId === course.id).length;

              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="font-mono text-amber-700">{course.tradeOrClassCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS[course.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.language}</span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold text-slate-950 leading-snug">
                      {course.title}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-slate-500">{course.subjectGroup}</p>

                    <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums mb-4">
                      <span>{lessonCount} Lessons</span>
                      <span>{noteCount} Notes</span>
                      <span>{quizCount} Quizzes</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectCourse(course.id, 'lessons')}
                        className="px-2.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Study
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCourse(course.id, 'notes')}
                        className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCourse(course.id, 'quizzes')}
                        className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Quiz
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ITI ALL TRADES DIRECTORY */}
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-700" />
                ITI All Trades Coverage (NCVT &amp; SCVT)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Trade Theory, Workshop Calculation &amp; Science, Engineering Drawing, and NIMI CBT Exam Prep.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('iti-trades')}
              className="text-sm font-semibold text-amber-700 hover:text-amber-800 whitespace-nowrap"
            >
              Filter ITI Courses →
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {ITI_TRADE_DIRECTORY.map((trade) => {
              const targetCourseId = findItiCourseId(trade.name);
              return (
                <button
                  key={trade.code}
                  type="button"
                  onClick={() => {
                    if (targetCourseId) onSelectCourse(targetCourseId, 'lessons');
                  }}
                  className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-amber-400 transition-colors"
                >
                  <div className="text-xs font-mono text-slate-500">{trade.code}</div>
                  <div className="mt-1 text-sm font-bold text-slate-950">{trade.name}</div>
                  <div className="mt-1 text-xs text-slate-600 leading-relaxed">{trade.focus}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRACTICE QUIZZES PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-amber-700" />
              Interactive Practice Quizzes
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Test your preparation with instant explanations. Sign in as a student to save your score history.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.slice(0, 6).map((quiz) => (
            <div
              key={quiz.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span>{quiz.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{quiz.questions.length} Questions</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{quiz.timeLimitMinutes} min</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-950">{quiz.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectCourse(quiz.courseId, 'quizzes')}
                className="mt-4 w-full px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Start Practice Quiz
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
