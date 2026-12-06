import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BrowseCourses = () => {
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([
      fetchCourses(),
      fetchEnrolledCourses(),
    ]);
  };

  const fetchCourses = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/courses/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCourses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/enrollments/my-courses",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const ids = res.data.map((item) => item.course_id);

      console.log("Enrolled IDs:", ids);

      setEnrolledCourses(ids);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnroll = (courseId) => {
    setLoadingId(courseId);

    navigate(`/student/payment/${courseId}`);
  };

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-3xl font-bold">
          Browse Courses
        </h2>

        <p className="text-gray-500">
          Explore available courses and enroll.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-10">
          No courses available.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {courses.map((course) => {

            const enrolled = enrolledCourses.includes(course.id);

            console.log(
              "Course ID:",
              course.id,
              "Enrolled:",
              enrolled
            );

            return (
              <div
                key={course.id}
                className="bg-white rounded-lg shadow-md overflow-hidden border"
              >
                <img
                  src={
                    course.image_url ||
                    "https://via.placeholder.com/400x200"
                  }
                  alt={course.title}
                  className="w-full h-48 object-cover"
                />

                <div className="p-5">

                  <h3 className="text-xl font-bold">
                    {course.title}
                  </h3>

                  <p className="text-gray-600 mt-2">
                    {course.description}
                  </p>

                  <p className="mt-3">
                    <strong>Instructor:</strong>{" "}
                    {course.instructor || "N/A"}
                  </p>

                  <p>
                    <strong>Duration:</strong>{" "}
                    {course.duration || "N/A"}
                  </p>

                  <p className="text-green-600 text-lg font-bold mt-2">
                    ₹{course.price}
                  </p>

                  {enrolled ? (
                    <button
                      className="mt-4 w-full bg-green-600 text-white py-2 rounded cursor-default"
                      disabled
                    >
                      Enrolled
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={loadingId === course.id}
                      className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:bg-gray-400"
                    >
                      {loadingId === course.id
                        ? "Redirecting..."
                        : "Enroll Now"}
                    </button>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}
    </div>
  );
};

export default BrowseCourses;