
import api from "./axios";

// Get all courses
export const getAllCourses = async () => {
  const response = await api.get(
    "/courseservice/courses/"
  );

  return response.data;
};

// Get course by ID
export const getCourseById = async (courseId) => {
  const response = await api.get(
    `/courseservice/courses/${courseId}`
  );

  return response.data;
};

// Create new course
export const createCourse = async (courseData) => {
  const response = await api.post(
    "/courseservice/courses/",
    courseData
  );

  return response.data;
};

// Publish course
export const publishCourse = async (courseId) => {
  const response = await api.patch(
    `/courseservice/courses/${courseId}/publish`
  );

  return response.data;
};

// Unpublish course
export const unpublishCourse = async (courseId) => {
  const response = await api.patch(
    `/courseservice/courses/${courseId}/unpublish`
  );

  return response.data;
};
