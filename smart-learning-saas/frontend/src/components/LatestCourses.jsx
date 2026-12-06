function LatestCourses() {
  const courses = [
    {
      id: 1,
      name: "Python Programming",
      instructor: "John Smith",
      students: 120,
      price: "₹2,500",
    },
    {
      id: 2,
      name: "React JS",
      instructor: "David",
      students: 95,
      price: "₹3,000",
    },
    {
      id: 3,
      name: "FastAPI",
      instructor: "Michael",
      students: 80,
      price: "₹2,800",
    },
    {
      id: 4,
      name: "Java",
      instructor: "Anderson",
      students: 75,
      price: "₹3,200",
    },
    {
      id: 5,
      name: "UI / UX Design",
      instructor: "Sophia",
      students: 60,
      price: "₹1,800",
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Latest Courses
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b">
            <tr className="text-left">
              <th className="py-3">Course</th>
              <th>Instructor</th>
              <th>Students</th>
              <th>Price</th>
            </tr>
          </thead>

          <tbody>
            {courses.map((course) => (
              <tr
                key={course.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="py-3 font-medium">
                  {course.name}
                </td>

                <td>{course.instructor}</td>

                <td>{course.students}</td>

                <td className="font-semibold text-green-600">
                  {course.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LatestCourses;