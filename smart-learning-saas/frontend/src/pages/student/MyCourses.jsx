import { useEffect, useState } from "react";
import API from "../../services/api";

function MyCourses() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await API.get("/enrollments/my-courses");
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">My Courses</h1>

      {courses.length === 0 ? (
        <p>No enrolled courses.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((course) => (
            <div
              key={course.id}
              className="border rounded-xl p-4 shadow"
            >
              <h2 className="font-bold text-lg">
                {course.title}
              </h2>

              <p className="text-gray-600">
                {course.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyCourses;