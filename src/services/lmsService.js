import { api } from "../api/client";
import { CATALOG_COURSES, DEFAULT_LIVE_CLASSES } from "../data/catalog";

const lsGet = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

const safeApi = async (path, fallback) => {
  try {
    return await api(path);
  } catch {
    return fallback;
  }
};

export const fetchManagedCourses = async () =>
  safeApi("/courses", lsGet("managed_courses", CATALOG_COURSES));

export const createManagedCourse = async (payload) => {
  const list = lsGet("managed_courses", CATALOG_COURSES);
  const item = { id: "c-" + Date.now(), ...payload };
  lsSet("managed_courses", [item, ...list]);
  return item;
};

export const updateManagedCourse = async (id, patch) => {
  const list = lsGet("managed_courses", CATALOG_COURSES).map((c) =>
    c.id === id ? { ...c, ...patch } : c,
  );
  lsSet("managed_courses", list);
  return list.find((c) => c.id === id);
};

export const fetchCourseCategories = async () =>
  lsGet("course_categories", [
    { id: "ssc", name: "SSC ICT", slug: "ssc", track: "ssc", description: "Class 9-10 ICT" },
    { id: "hsc", name: "HSC ICT", slug: "hsc", track: "hsc", description: "Class 11-12 ICT" },
    { id: "adm", name: "Admission ICT", slug: "adm", track: "adm", description: "University Admission" },
  ]);

export const createCourseCategory = async (payload) => {
  const list = await fetchCourseCategories();
  const item = { id: "cat-" + Date.now(), ...payload };
  lsSet("course_categories", [...list, item]);
  return item;
};

export const updateCourseCategory = async (id, patch) => {
  const list = (await fetchCourseCategories()).map((x) =>
    x.id === id ? { ...x, ...patch } : x,
  );
  lsSet("course_categories", list);
};

export const deleteCourseCategory = async (id) => {
  const list = (await fetchCourseCategories()).filter((x) => x.id !== id);
  lsSet("course_categories", list);
};

export const fetchCourseModules = async () => lsGet("course_modules", []);

export const createCourseModule = async (payload) => {
  const list = await fetchCourseModules();
  const item = { id: "mod-" + Date.now(), ...payload };
  lsSet("course_modules", [...list, item]);
  return item;
};

export const updateCourseModule = async (id, patch) => {
  const list = (await fetchCourseModules()).map((x) =>
    x.id === id ? { ...x, ...patch } : x,
  );
  lsSet("course_modules", list);
};

export const deleteCourseModule = async (id) => {
  const list = (await fetchCourseModules()).filter((x) => x.id !== id);
  lsSet("course_modules", list);
};

export const fetchCourseLessons = async () => lsGet("course_lessons", []);

export const createCourseLesson = async (payload) => {
  const list = await fetchCourseLessons();
  const item = { id: "les-" + Date.now(), ...payload };
  lsSet("course_lessons", [...list, item]);
  return item;
};

export const updateCourseLesson = async (id, patch) => {
  const list = (await fetchCourseLessons()).map((x) =>
    x.id === id ? { ...x, ...patch } : x,
  );
  lsSet("course_lessons", list);
};

export const deleteCourseLesson = async (id) => {
  const list = (await fetchCourseLessons()).filter((x) => x.id !== id);
  lsSet("course_lessons", list);
};

export const fetchLessonProgress = async () => lsGet("lesson_progress", {});

export const toggleLessonCompletion = async (courseId, lessonId) => {
  const prog = lsGet("lesson_progress", {});
  const cur = new Set(prog[courseId] || []);
  if (cur.has(lessonId)) cur.delete(lessonId);
  else cur.add(lessonId);
  prog[courseId] = [...cur];
  lsSet("lesson_progress", prog);
  return prog[courseId];
};

export const fetchMyEnrollments = async () => {
  const d = await safeApi("/my", { courses: [], results: [] });
  return d.courses || lsGet("my_enrollments", []);
};

export const fetchAllEnrollments = async () => lsGet("all_enrollments", []);

export const enrollStudentInCourse = async (courseId, payload = {}) =>
  api("/enroll", "POST", { course_id: courseId, ...payload });

export const updateEnrollmentPaymentStatus = async (id, paymentStatus) => {
  const list = lsGet("all_enrollments", []).map((e) =>
    e.id === id ? { ...e, paymentStatus } : e,
  );
  lsSet("all_enrollments", list);
};

export const fetchAllUsers = async () =>
  safeApi("/admin/students", lsGet("all_users", []));

export const assignUserRole = async (uid, role) => {
  const list = (await fetchAllUsers()).map((u) =>
    u.id === uid || u.uid === uid ? { ...u, role } : u,
  );
  lsSet("all_users", list);
};

export const updateUserTrack = async (uid, track) => {
  const list = (await fetchAllUsers()).map((u) =>
    u.id === uid || u.uid === uid ? { ...u, track } : u,
  );
  lsSet("all_users", list);
};

export const fetchManagedExams = async () => lsGet("managed_exams", []);

export const fetchCustomQuestions = async (examId) =>
  examId ? safeApi("/admin/questions/" + examId, []) : lsGet("custom_questions", []);

export const createCustomQuestion = async (payload) => {
  const list = lsGet("custom_questions", []);
  const item = { id: "q-" + Date.now(), ...payload };
  lsSet("custom_questions", [item, ...list]);
  return item;
};

export const updateCustomQuestion = async (id, patch) => {
  const list = lsGet("custom_questions", []).map((q) =>
    q.id === id ? { ...q, ...patch } : q,
  );
  lsSet("custom_questions", list);
};

export const deleteCustomQuestion = async (id) => {
  const list = lsGet("custom_questions", []).filter((q) => q.id !== id);
  lsSet("custom_questions", list);
};

export const fetchMyTestAttempts = async () => {
  const d = await safeApi("/my", { courses: [], results: [] });
  return d.results || lsGet("my_attempts", []);
};

export const fetchAllTestAttempts = async () => lsGet("all_attempts", []);

export const submitTestAttempt = async (testId, payload) => {
  const list = lsGet("my_attempts", []);
  const item = { id: "att-" + Date.now(), testId, ...payload };
  lsSet("my_attempts", [item, ...list]);
  return item;
};

export const fetchLiveClasses = async () =>
  lsGet("live_classes", DEFAULT_LIVE_CLASSES || []);

export const createLiveClass = async (payload) => {
  const list = await fetchLiveClasses();
  const item = { id: "live-" + Date.now(), status: "scheduled", ...payload };
  lsSet("live_classes", [item, ...list]);
  return item;
};

export const updateLiveClassStatus = async (id, status) => {
  const list = (await fetchLiveClasses()).map((c) =>
    c.id === id ? { ...c, status } : c,
  );
  lsSet("live_classes", list);
};

export const deleteLiveClass = async (id) => {
  const list = (await fetchLiveClasses()).filter((c) => c.id !== id);
  lsSet("live_classes", list);
};

export const fetchMyDoubts = async () => lsGet("doubts", []);
export const fetchAllDoubts = async () => lsGet("doubts", []);

export const createDoubtTicket = async (payload) => {
  const list = lsGet("doubts", []);
  const item = { id: "dbt-" + Date.now(), status: "open", ...payload };
  lsSet("doubts", [item, ...list]);
  return item;
};

export const answerDoubtTicket = async (id, answer) => {
  const list = lsGet("doubts", []).map((d) =>
    d.id === id ? { ...d, answer, status: "answered" } : d,
  );
  lsSet("doubts", list);
};

export const resolveDoubtTicket = async (id) => {
  const list = lsGet("doubts", []).map((d) =>
    d.id === id ? { ...d, status: "resolved" } : d,
  );
  lsSet("doubts", list);
};

export const deleteDoubtTicket = async (id) => {
  const list = lsGet("doubts", []).filter((d) => d.id !== id);
  lsSet("doubts", list);
};

export const fetchMyAttendance = async () => lsGet("attendance", []);
export const fetchAllAttendance = async () => lsGet("attendance", []);

export const markAttendanceRecord = async (payload) => {
  const list = lsGet("attendance", []);
  const item = { id: "att-" + Date.now(), ...payload };
  lsSet("attendance", [item, ...list]);
  return item;
};
