import { api } from "../../api/client";

const prefix = (scope) => (scope === "teacher" ? "/api/teacher" : "/api/admin");
const unwrapList = (res) => {
  const list = res.data?.data ?? res.data;
  return Array.isArray(list) ? list : [];
};
const unwrapItem = (res) => res.data?.data ?? res.data;

export const examSystemService = {
  getOverview: async (scope = "admin") =>
    unwrapItem(await api.get(`${prefix(scope)}/exams/overview`)),

  getCourses: async (scope = "admin") =>
    unwrapList(await api.get(`${prefix(scope)}/courses`)),

  getBatches: async (scope = "admin", params = {}) =>
    unwrapList(await api.get(`${prefix(scope)}/batches`, { params })),

  getExams: async (scope = "admin", params = {}) =>
    unwrapList(await api.get(`${prefix(scope)}/exams`, { params })),

  getExam: async (scope = "admin", id) =>
    unwrapItem(await api.get(`${prefix(scope)}/exams/${id}`)),

  createExam: async (scope = "admin", payload) =>
    unwrapItem(await api.post(`${prefix(scope)}/exams`, payload)),

  updateExam: async (scope = "admin", id, payload) =>
    unwrapItem(await api.patch(`${prefix(scope)}/exams/${id}`, payload)),

  publishExam: async (scope = "admin", id, status) =>
    unwrapItem(
      await api.patch(`${prefix(scope)}/exams/${id}/publish`, { status })
    ),

  publishResults: async (scope = "admin", id, results_published) =>
    unwrapItem(
      await api.patch(`${prefix(scope)}/exams/${id}/publish-results`, {
        results_published,
      })
    ),

  deleteExam: async (scope = "admin", id) =>
    (await api.delete(`${prefix(scope)}/exams/${id}`)).data,

  getQuestions: async (scope = "admin", examId) =>
    unwrapList(await api.get(`${prefix(scope)}/exams/${examId}/questions`)),

  addQuestion: async (scope = "admin", examId, payload) =>
    unwrapItem(
      await api.post(`${prefix(scope)}/exams/${examId}/questions`, payload)
    ),

  addQuestionsBulk: async (scope = "admin", examId, questions) =>
    unwrapList(
      await api.post(`${prefix(scope)}/exams/${examId}/questions/bulk`, {
        questions,
      })
    ),

  parseQuestionFile: async (scope = "admin", examId, payload) =>
    unwrapItem(
      await api.post(
        `${prefix(scope)}/exams/${examId}/questions/parse-file`,
        payload
      )
    ),

  updateQuestion: async (scope = "admin", examId, questionId, payload) =>
    unwrapItem(
      await api.patch(
        `${prefix(scope)}/exams/${examId}/questions/${questionId}`,
        payload
      )
    ),

  deleteQuestion: async (scope = "admin", examId, questionId) =>
    (
      await api.delete(
        `${prefix(scope)}/exams/${examId}/questions/${questionId}`
      )
    ).data,

  getAttempts: async (scope = "admin", params = {}) =>
    unwrapList(await api.get(`${prefix(scope)}/exam-attempts`, { params })),

  evaluateAttempt: async (scope = "admin", attemptId, evaluations) =>
    unwrapItem(
      await api.patch(`${prefix(scope)}/exam-attempts/${attemptId}/evaluate`, {
        evaluations,
      })
    ),
};
