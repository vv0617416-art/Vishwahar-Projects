import { useEffect, useState } from "react";
import {
  getResults,
  publishResult,
} from "../../services/resultService";

function Results() {
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [searchStudent, setSearchStudent] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const res = await getResults();
      setResults(res.data);
      setFilteredResults(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load results");
    }
  };

  const filterResults = () => {
    let data = [...results];

    if (searchStudent) {
      data = data.filter((r) =>
        String(r.student_id).includes(searchStudent)
      );
    }

    if (courseFilter) {
      data = data.filter(
        (r) => String(r.course_id) === courseFilter
      );
    }

    if (gradeFilter) {
      data = data.filter(
        (r) => r.grade === gradeFilter
      );
    }

    if (statusFilter) {
      data = data.filter(
        (r) =>
          r.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    setFilteredResults(data);
  };

  useEffect(() => {
    filterResults();
  }, [
    searchStudent,
    courseFilter,
    gradeFilter,
    statusFilter,
    results,
  ]);

  const handlePublish = async (result) => {
    try {
      await publishResult({
        student_id: result.student_id,
        course_id: result.course_id,
        quiz_score: result.quiz_score,
        exam_score: result.exam_score,
        assignment_score: result.assignment_score,
      });

      alert("Result Published Successfully");
      loadResults();
    } catch (err) {
      console.log(err);
      alert("Failed to publish result");
    }
  };

  const exportToCSV = () => {
    if (filteredResults.length === 0) {
      alert("No results available");
      return;
    }

    const headers = [
      "Student ID",
      "Course ID",
      "Quiz Score",
      "Exam Score",
      "Assignment Score",
      "Total Score",
      "Grade",
      "Status",
      "Published",
    ];

    const rows = filteredResults.map((result) => [
      result.student_id,
      result.course_id,
      result.quiz_score,
      result.exam_score,
      result.assignment_score,
      result.total_score,
      result.grade,
      result.status,
      result.published ? "Published" : "Draft",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "student_results.csv");

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Student Results
        </h1>

        <button
          onClick={exportToCSV}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

        <input
          type="text"
          placeholder="Search Student ID"
          value={searchStudent}
          onChange={(e) => setSearchStudent(e.target.value)}
          className="border rounded-lg p-2"
        />

        <input
          type="text"
          placeholder="Course ID"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="border rounded-lg p-2"
        />

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="border rounded-lg p-2"
        >
          <option value="">All Grades</option>
          <option value="A+">A+</option>
          <option value="A">A</option>
          <option value="B">B</option>
          <option value="C">C</option>
          <option value="F">F</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg p-2"
        >
          <option value="">All Status</option>
          <option value="Pass">Pass</option>
          <option value="Fail">Fail</option>
        </select>

      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">Student</th>
              <th className="p-3">Course</th>
              <th className="p-3">Quiz</th>
              <th className="p-3">Exam</th>
              <th className="p-3">Assignment</th>
              <th className="p-3">Total</th>
              <th className="p-3">Grade</th>
              <th className="p-3">Status</th>
              <th className="p-3">Published</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredResults.map((result) => (
              <tr
                key={result.id}
                className="border-t"
              >
                <td className="p-3">
                  {result.student_id}
                </td>

                <td className="p-3">
                  {result.course_id}
                </td>

                <td className="p-3">
                  {result.quiz_score}
                </td>

                <td className="p-3">
                  {result.exam_score}
                </td>

                <td className="p-3">
                  {result.assignment_score}
                </td>

                <td className="p-3 font-semibold">
                  {result.total_score}
                </td>

                <td className="p-3">
                  {result.grade}
                </td>

                <td className="p-3">
                  {result.status}
                </td>

                <td className="p-3">
                  {result.published ? (
                    <span className="text-green-600 font-semibold">
                      Published
                    </span>
                  ) : (
                    <span className="text-red-600 font-semibold">
                      Draft
                    </span>
                  )}
                </td>

                <td className="p-3">
                  {!result.published ? (
                    <button
                      onClick={() => handlePublish(result)}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                    >
                      Publish
                    </button>
                  ) : (
                    <span className="text-green-600 font-semibold">
                      Published
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Results;