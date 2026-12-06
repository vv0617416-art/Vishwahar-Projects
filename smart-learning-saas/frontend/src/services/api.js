import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================
// Request Interceptor
// ==========================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================
// Response Interceptor
// ==========================
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// ==========================
// Exams
// ==========================

export const getExams = () => API.get("/exams");

export const getExam = (id) => API.get(`/exams/${id}`);

export const createExam = (data) => API.post("/exams", data);

export const updateExam = (id, data) => API.put(`/exams/${id}`, data);

export const deleteExam = (id) => API.delete(`/exams/${id}`);

// ==========================
// Exam Questions
// ==========================

export const getExamQuestions = () => API.get("/exam-questions");

export const getExamQuestion = (id) =>
  API.get(`/exam-questions/${id}`);

export const createExamQuestion = (data) =>
  API.post("/exam-questions", data);

export const updateExamQuestion = (id, data) =>
  API.put(`/exam-questions/${id}`, data);

export const deleteExamQuestion = (id) =>
  API.delete(`/exam-questions/${id}`);

// ==========================
// Exam Attempts
// ==========================

export const getExamAttempts = () =>
  API.get("/exam-attempts");

export const getExamAttempt = (id) =>
  API.get(`/exam-attempts/${id}`);

export const createExamAttempt = (data) =>
  API.post("/exam-attempts", data);

export const deleteExamAttempt = (id) =>
  API.delete(`/exam-attempts/${id}`);

// ==========================
// Exam Submissions
// ==========================

export const getExamSubmissions = () =>
  API.get("/exam-submissions");

export const getExamSubmission = (id) =>
  API.get(`/exam-submissions/${id}`);

export const createExamSubmission = (data) =>
  API.post("/exam-submissions", data);

export const updateExamSubmission = (id, data) =>
  API.put(`/exam-submissions/${id}`, data);

export const deleteExamSubmission = (id) =>
  API.delete(`/exam-submissions/${id}`);

// ==========================
// Exam Results
// ==========================

export const getExamResult = (attemptId) =>
  API.get(`/exam-results/${attemptId}`);

// ==========================
// Quizzes
// ==========================

export const getQuizzes = () => API.get("/quizzes");

export const getQuiz = (id) => API.get(`/quizzes/${id}`);

export const createQuiz = (data) =>
  API.post("/quizzes", data);

export const updateQuiz = (id, data) =>
  API.put(`/quizzes/${id}`, data);

export const deleteQuiz = (id) =>
  API.delete(`/quizzes/${id}`);

// Default Export
export default API;