import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_COURSES,
  DEFAULT_LESSONS,
  DEFAULT_NOTES,
  DEFAULT_QUIZZES,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { LIMITS, sanitizeText, slugifyId } from '../lib/validation';
import {
  AdminAccount,
  Course,
  Lesson,
  LessonProgress,
  Note,
  Quiz,
  QuizAttempt,
  SiteSettings,
  UserProfile,
} from '../types/study';

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }
    const data = snap.data() as Partial<SiteSettings>;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettings(
  settings: Omit<SiteSettings, 'updatedAt' | 'updatedBy'>,
  adminUid: string,
): Promise<void> {
  const path = 'siteSettings/main';
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      siteName: sanitizeText(settings.siteName || 'Anish Study', LIMITS.siteName.max),
      tagline: sanitizeText(settings.tagline || 'Class 9 to UPSC | ITI All Trades', LIMITS.tagline.max),
      welcomeHindi: sanitizeText(settings.welcomeHindi, LIMITS.welcomeHindi.max),
      ownerName: sanitizeText(settings.ownerName || 'Anish Kumar', LIMITS.ownerName.max),
      ownerTitle: sanitizeText(settings.ownerTitle || 'Founder & Lead Mentor', LIMITS.ownerTitle.max),
      ownerBio: sanitizeText(settings.ownerBio || '', LIMITS.ownerBio.max),
      ownerPhotoUrl: (settings.ownerPhotoUrl || '').slice(0, LIMITS.ownerPhotoUrl.max),
      announcement: sanitizeText(settings.announcement || '', LIMITS.announcement.max),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid.slice(0, 128),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CatalogData {
  courses: Course[];
  lessons: Lesson[];
  notes: Note[];
  quizzes: Quiz[];
  isFromCloud: boolean;
}

export async function fetchCatalog(): Promise<CatalogData> {
  try {
    const [coursesSnap, lessonsSnap, notesSnap, quizzesSnap] = await Promise.all([
      getDocs(query(collection(db, 'courses'), orderBy('orderIndex', 'asc'), limit(100))),
      getDocs(query(collection(db, 'lessons'), orderBy('orderIndex', 'asc'), limit(100))),
      getDocs(query(collection(db, 'notes'), limit(100))),
      getDocs(query(collection(db, 'quizzes'), limit(100))),
    ]);

    if (coursesSnap.empty) {
      return {
        courses: DEFAULT_COURSES,
        lessons: DEFAULT_LESSONS,
        notes: DEFAULT_NOTES,
        quizzes: DEFAULT_QUIZZES,
        isFromCloud: false,
      };
    }

    const courses = coursesSnap.docs.map((d) => ({
      ...(d.data() as Omit<Course, 'id'>),
      id: d.id,
    }));
    const lessons = lessonsSnap.docs.map((d) => ({
      ...(d.data() as Omit<Lesson, 'id'>),
      id: d.id,
    }));
    const notes = notesSnap.docs.map((d) => ({
      ...(d.data() as Omit<Note, 'id'>),
      id: d.id,
    }));
    const quizzes = quizzesSnap.docs.map((d) => ({
      ...(d.data() as Omit<Quiz, 'id'>),
      id: d.id,
    }));

    return {
      courses,
      lessons,
      notes,
      quizzes,
      isFromCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function seedStarterCatalog(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const c of DEFAULT_COURSES) {
      batch.set(doc(db, 'courses', c.id), {
        title: c.title,
        category: c.category,
        subjectGroup: c.subjectGroup,
        tradeOrClassCode: c.tradeOrClassCode,
        language: c.language,
        description: c.description,
        instructorName: c.instructorName,
        isPublished: c.isPublished,
        orderIndex: c.orderIndex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const l of DEFAULT_LESSONS) {
      batch.set(doc(db, 'lessons', l.id), {
        courseId: l.courseId,
        title: l.title,
        subject: l.subject,
        durationMinutes: l.durationMinutes,
        summary: l.summary,
        content: l.content,
        keyPoints: l.keyPoints,
        videoUrl: l.videoUrl,
        orderIndex: l.orderIndex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const n of DEFAULT_NOTES) {
      batch.set(doc(db, 'notes', n.id), {
        courseId: n.courseId,
        title: n.title,
        subject: n.subject,
        classOrTrade: n.classOrTrade,
        content: n.content,
        resourceUrl: n.resourceUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const q of DEFAULT_QUIZZES) {
      batch.set(doc(db, 'quizzes', q.id), {
        courseId: q.courseId,
        title: q.title,
        subject: q.subject,
        timeLimitMinutes: q.timeLimitMinutes,
        questions: q.questions,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'siteSettings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
        updatedBy: adminUid.slice(0, 128),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'courses');
  }
}

export async function ensureCourseExistsInCloud(course: Course): Promise<void> {
  const path = `courses/${course.id}`;
  try {
    const ref = doc(db, 'courses', course.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        title: sanitizeText(course.title, LIMITS.courseTitle.max),
        category: course.category,
        subjectGroup: sanitizeText(course.subjectGroup, LIMITS.subjectGroup.max),
        tradeOrClassCode: sanitizeText(course.tradeOrClassCode, LIMITS.tradeOrClassCode.max),
        language: course.language,
        description: sanitizeText(course.description, LIMITS.courseDesc.max),
        instructorName: sanitizeText(course.instructorName, LIMITS.ownerName.max),
        isPublished: course.isPublished,
        orderIndex: course.orderIndex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertCourse(course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<string> {
  const id = course.id || slugifyId('course', course.title);
  const path = `courses/${id}`;
  try {
    const ref = doc(db, 'courses', id);
    const existingSnap = await getDoc(ref);
    const payload = {
      title: sanitizeText(course.title, LIMITS.courseTitle.max),
      category: course.category,
      subjectGroup: sanitizeText(course.subjectGroup, LIMITS.subjectGroup.max),
      tradeOrClassCode: sanitizeText(course.tradeOrClassCode, LIMITS.tradeOrClassCode.max),
      language: course.language,
      description: sanitizeText(course.description, LIMITS.courseDesc.max),
      instructorName: sanitizeText(course.instructorName || 'Anish Sir', LIMITS.ownerName.max),
      isPublished: Boolean(course.isPublished),
      orderIndex: Math.max(0, Math.min(10000, Number(course.orderIndex) || 1)),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCourse(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertLesson(
  lesson: Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = lesson.id || slugifyId('lesson', lesson.title);
  const path = `lessons/${id}`;
  try {
    const ref = doc(db, 'lessons', id);
    const existingSnap = await getDoc(ref);
    const cleanedPoints = lesson.keyPoints
      .map((p) => sanitizeText(p, LIMITS.keyPoint.max))
      .filter(Boolean)
      .slice(0, LIMITS.keyPoint.maxCount);

    const payload = {
      courseId: lesson.courseId,
      title: sanitizeText(lesson.title, LIMITS.lessonTitle.max),
      subject: sanitizeText(lesson.subject, LIMITS.subjectGroup.max),
      durationMinutes: Math.max(1, Math.min(600, Number(lesson.durationMinutes) || 25)),
      summary: sanitizeText(lesson.summary, LIMITS.lessonSummary.max),
      content: sanitizeText(lesson.content, LIMITS.lessonContent.max),
      keyPoints: cleanedPoints,
      videoUrl: sanitizeText(lesson.videoUrl || '', LIMITS.resourceUrl.max),
      orderIndex: Math.max(0, Math.min(10000, Number(lesson.orderIndex) || 1)),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeLesson(lessonId: string): Promise<void> {
  const path = `lessons/${lessonId}`;
  try {
    await deleteDoc(doc(db, 'lessons', lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertNote(
  note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = note.id || slugifyId('note', note.title);
  const path = `notes/${id}`;
  try {
    const ref = doc(db, 'notes', id);
    const existingSnap = await getDoc(ref);
    const payload = {
      courseId: note.courseId,
      title: sanitizeText(note.title, LIMITS.noteTitle.max),
      subject: sanitizeText(note.subject, LIMITS.subjectGroup.max),
      classOrTrade: sanitizeText(note.classOrTrade, 60),
      content: sanitizeText(note.content, LIMITS.noteContent.max),
      resourceUrl: sanitizeText(note.resourceUrl || '', LIMITS.resourceUrl.max),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeNote(noteId: string): Promise<void> {
  const path = `notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertQuiz(
  quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<string> {
  const id = quiz.id || slugifyId('quiz', quiz.title);
  const path = `quizzes/${id}`;
  try {
    const ref = doc(db, 'quizzes', id);
    const existingSnap = await getDoc(ref);
    const payload = {
      courseId: quiz.courseId,
      title: sanitizeText(quiz.title, LIMITS.quizTitle.max),
      subject: sanitizeText(quiz.subject, LIMITS.subjectGroup.max),
      timeLimitMinutes: Math.max(1, Math.min(180, Number(quiz.timeLimitMinutes) || 10)),
      questions: quiz.questions.slice(0, LIMITS.maxQuestions),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeQuiz(quizId: string): Promise<void> {
  const path = `quizzes/${quizId}`;
  try {
    await deleteDoc(doc(db, 'quizzes', quizId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStudentProgress(uid: string): Promise<LessonProgress[]> {
  const path = 'lessonProgress';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<LessonProgress, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleLessonProgress(
  uid: string,
  lessonId: string,
  courseId: string,
  completed: boolean,
): Promise<void> {
  const docId = `${uid}_${lessonId}`.slice(0, 128);
  const path = `lessonProgress/${docId}`;
  try {
    const ref = doc(db, 'lessonProgress', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        completed,
        completedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        lessonId,
        courseId,
        completed,
        completedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchStudentQuizAttempts(uid: string): Promise<QuizAttempt[]> {
  const path = 'quizAttempts';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<QuizAttempt, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveQuizAttempt(
  attempt: Omit<QuizAttempt, 'id' | 'createdAt'>,
): Promise<void> {
  const id = slugifyId('att', attempt.quizId);
  const path = `quizAttempts/${id}`;
  try {
    await setDoc(doc(db, 'quizAttempts', id), {
      userId: attempt.userId,
      quizId: attempt.quizId,
      courseId: attempt.courseId,
      quizTitle: sanitizeText(attempt.quizTitle, LIMITS.quizTitle.max),
      score: Math.max(0, Math.min(30, attempt.score)),
      totalQuestions: Math.max(1, Math.min(30, attempt.totalQuestions)),
      percentage: Math.max(0, Math.min(100, Math.round(attempt.percentage))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllStudentsForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateUserProfile(
  uid: string,
  updates: Pick<UserProfile, 'status' | 'targetTrack' | 'displayName'>,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status: updates.status,
      targetTrack: sanitizeText(updates.targetTrack, LIMITS.targetTrack.max),
      displayName: sanitizeText(updates.displayName, LIMITS.displayName.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOwnStudentTrack(uid: string, targetTrack: string, displayName: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      targetTrack: sanitizeText(targetTrack, LIMITS.targetTrack.max),
      displayName: sanitizeText(displayName, LIMITS.displayName.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAdminAccounts(): Promise<AdminAccount[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => d.data() as AdminAccount);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminAccount(
  adminUidToAdd: string,
  email: string,
  displayName: string,
  addedByUid: string,
): Promise<void> {
  const path = `admins/${adminUidToAdd}`;
  try {
    await setDoc(doc(db, 'admins', adminUidToAdd), {
      uid: adminUidToAdd,
      email: sanitizeText(email, LIMITS.email.max),
      displayName: sanitizeText(displayName, LIMITS.displayName.max),
      addedBy: addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminAccount(adminUidToRemove: string): Promise<void> {
  const path = `admins/${adminUidToRemove}`;
  try {
    await deleteDoc(doc(db, 'admins', adminUidToRemove));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
