import React from "react";

function StudentExams() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Available Exams</h1>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Title</th>
            <th className="border p-2">Duration</th>
            <th className="border p-2">Marks</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="border p-2">Full Stack Python Final Assessment</td>
            <td className="border p-2">90 mins</td>
            <td className="border p-2">100</td>
            <td className="border p-2">
              <button className="bg-blue-600 text-white px-4 py-1 rounded">
                Start Exam
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default StudentExams;