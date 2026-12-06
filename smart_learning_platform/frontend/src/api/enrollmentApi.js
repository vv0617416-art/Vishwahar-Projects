
import api from "./axios";

// Get Enrollment Summary (Admin)
export const getEnrollmentSummary = async () => {
  const response = await api.get(
    "/enrollmentservice/enrollments/summary"
  );

  return response.data;
};

// Get All Enrollments (Admin)
export const getAllEnrollments = async () => {
  const response = await api.get(
    "/enrollmentservice/enrollments/"
  );

  return response.data;
};

// Enroll in Course (Student)
export const enrollCourse = async (courseId) => {
  const response = await api.post(
    `/enrollmentservice/enrollments/${courseId}`
  );

  return response.data;
};

// Get My Enrollments (Student)
export const getMyEnrollments = async () => {
  const response = await api.get(
    "/enrollmentservice/enrollments/my"
  );

  return response.data;
};
