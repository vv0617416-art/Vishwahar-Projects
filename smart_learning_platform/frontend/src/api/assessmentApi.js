
import api from "./axios";

// Get assessment summary
export const getAssessmentSummary = async () => {
  const response = await api.get(
    "/assessmentservice/assessments/summary"
  );

  return response.data;
};

// Get all assessments
export const getAllAssessments = async () => {
  const response = await api.get(
    "/assessmentservice/assessments/"
  );

  return response.data;
};

// Create new assessment
export const createAssessment = async (assessmentData) => {
  const response = await api.post(
    "/assessmentservice/assessments/",
    assessmentData
  );

  return response.data;
};

// Get assessments by course ID
export const getAssessmentsByCourse = async (courseId) => {
  const response = await api.get(
    `/assessmentservice/assessments/course/${courseId}`
  );

  return response.data;
};

// Submit assessment
export const submitAssessment = async (
  assessmentId,
  answers
) => {
  const response = await api.post(
    `/assessmentservice/assessments/${assessmentId}/submit`,
    answers
  );

  return response.data;
};
