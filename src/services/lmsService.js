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

export const fetchManagedCourses = async () => {
  try {
    const { data } = await api.get("/api/courses");
    const courses = data?.data ?? data;
    return Array.isArray(courses) ? courses : [];
  } catch {
    return lsGet("managed_courses", CATALOG_COURSES);
  }
};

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

const toModule = (module, course) => ({
  id: module.id,
  courseId: String(course.id),
  courseTitle: course.title,
  title: module.title,
  description: module.description || "",
  order: module.position,
  isPublished: true,
});

export const fetchCourseModules = async () => {
  const courses = await fetchManagedCourses();
  const lists = await Promise.all(courses.map(async (course) => {
    const { data } = await api.get(`/api/admin/courses/${course.id}/modules`);
    return (data?.data ?? data ?? []).map((module) => toModule(module, course));
  }));
  return lists.flat();
};

export const createCourseModule = async (payload) => {
  const { data } = await api.post(`/api/admin/courses/${payload.courseId}/modules`, {
    title: payload.title,
    description: payload.description || null,
    position: payload.order,
  });
  const course = (await fetchManagedCourses()).find((item) => String(item.id) === String(payload.courseId));
  return toModule(data?.data ?? data, course || { id: payload.courseId, title: payload.courseTitle });
};

export const updateCourseModule = async (id, patch) => {
  const { data } = await api.patch(`/api/admin/modules/${id}`, {
    title: patch.title,
    description: patch.description || null,
    position: patch.order,
  });
  return data?.data ?? data;
};

export const deleteCourseModule = async (id) => {
  await api.delete(`/api/admin/modules/${id}`);
};

const toLesson = (lesson, module, course) => ({
  id: lesson.id,
  courseId: String(course.id),
  moduleId: module.id,
  moduleTitle: module.title,
  title: lesson.title,
  type: lesson.video_url ? "video" : "note",
  durationMinutes: lesson.duration || 0,
  order: lesson.position,
  contentUrl: lesson.video_url || "",
  summary: lesson.content || "",
  isFreePreview: false,
  isPublished: true,
});

export const fetchCourseLessons = async () => {
  const courses = await fetchManagedCourses();
  const modulesByCourse = await Promise.all(courses.map(async (course) => {
    const { data } = await api.get(`/api/admin/courses/${course.id}/modules`);
    return { course, modules: data?.data ?? data ?? [] };
  }));
  const lessonLists = await Promise.all(modulesByCourse.flatMap(({ course, modules }) => modules.map(async (module) => {
    const { data } = await api.get(`/api/admin/modules/${module.id}/lessons`);
    return (data?.data ?? data ?? []).map((lesson) => toLesson(lesson, module, course));
  })));
  return lessonLists.flat();
};

export const createCourseLesson = async (payload) => {
  const { data } = await api.post(`/api/admin/modules/${payload.moduleId}/lessons`, {
    title: payload.title,
    video_url: payload.contentUrl || null,
    content: payload.summary || null,
    duration: payload.durationMinutes,
    position: payload.order,
  });
  return toLesson(data?.data ?? data, { id: payload.moduleId, title: payload.moduleTitle }, { id: payload.courseId, title: payload.courseTitle || "" });
};

export const updateCourseLesson = async (id, patch) => {
  const { data } = await api.patch(`/api/admin/lessons/${id}`, {
    title: patch.title,
    video_url: patch.contentUrl || null,
    content: patch.summary || null,
    duration: patch.durationMinutes,
    position: patch.order,
  });
  return data?.data ?? data;
};

export const deleteCourseLesson = async (id) => {
  await api.delete(`/api/admin/lessons/${id}`);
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
  const { data } = await api.get("/api/my");
  const profile = data?.data ?? data;
  return Array.isArray(profile?.courses) ? profile.courses : [];
};
export const fetchMyPayments = async () => {
  const { data } = await api.get("/api/payments/my");
  return data.data || [];
};

export const fetchAllEnrollments = async () => {
  const { data } = await api.get("/api/admin/payments");
  return (data.data || []).map((payment) => ({
    id: payment.id,
    studentId: payment.user_id,
    courseTitle: (payment.items || []).map((item) => item.title).join(", "),
    track: "",
    amountPaid: payment.total,
    paymentRef: payment.trx || "",
    paymentStatus: payment.status === "approved" ? "paid" : payment.status === "rejected" ? "rejected" : "pending",
    method: payment.method,
  }));
};

export const enrollStudentInCourse = async (courseId, payload = {}) =>
  api("/enroll", "POST", { course_id: courseId, ...payload });

export const getPaymentMethods = async () => {
  const { data } = await api.get("/api/payment-methods");
  return data.data || [];
};

export const getStudentCourseModules = async (courseId) => {
  const { data } = await api.get(`/api/courses/${courseId}/modules`);
  return data.data || [];
};

export const getStudentLiveClasses = async (courseId) => {
  const { data } = await api.get(`/api/courses/${courseId}/live-classes`);
  return data.data || [];
};

export const getAdminPaymentMethods = async () => {
  const { data } = await api.get("/api/admin/payment-methods");
  return data.data || [];
};

export const savePaymentMethod = async (code, settings) => {
  const { data } = await api.post("/api/admin/payment-methods", { ...settings, code });
  return data.data;
};

export const addCourseToCart = async (courseId) => {
  const { data } = await api.post("/api/cart/items", { course_id: courseId });
  return data.data;
};

export const getStudentCart = async () => {
  const { data } = await api.get("/api/cart");
  return data.data;
};

export const removeCourseFromCart = async (courseId) => {
  const { data } = await api.delete(`/api/cart/items/${courseId}`);
  return data.data;
};

export const clearStudentCart = async () => {
  const { data } = await api.delete("/api/cart");
  return data.data;
};

export const quoteCheckout = async (courseIds, couponCode) => {
  const { data } = await api.post("/api/checkout/quote", {
    ...(courseIds ? { course_ids: courseIds } : {}),
    ...(couponCode ? { coupon_code: couponCode } : {}),
  });
  return data.data;
};

export const submitCheckout = async (payload) => {
  const { data } = await api.post("/api/checkout", payload);
  return data.data;
};

export const updateEnrollmentPaymentStatus = async (id, paymentStatus) => {
  const status = paymentStatus === "paid" ? "approved" : paymentStatus;
  const { data } = await api.patch(`/api/admin/payments/${id}`, { status });
  return data.data;
};

export const fetchAllUsers = async () => {
  const { data } = await api.get("/api/admin/students");
  return (data.data || []).map((student) => ({
    ...student,
    uid: student.id,
    displayName: student.name,
  }));
};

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
