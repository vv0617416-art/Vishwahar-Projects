
import { useEffect, useState } from "react";
import { RefreshCw, GraduationCap } from "lucide-react";

import {
  getEnrollmentSummary,
  getAllEnrollments
} from "../../api/enrollmentApi";

const Enrollments = () => {
  const [summary, setSummary] = useState({});
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEnrollments = async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryResponse, enrollmentResponse] =
        await Promise.all([
          getEnrollmentSummary(),
          getAllEnrollments()
        ]);

      setSummary(summaryResponse);

      setEnrollments(
        Array.isArray(enrollmentResponse)
          ? enrollmentResponse
          : []
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load enrollment details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  return (
    <div>

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-dark">
            Manage Enrollments
          </h1>

          <p className="mt-2 text-secondary">
            Monitor all student course enrollments.
          </p>
        </div>

        <button
          onClick={loadEnrollments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Summary Card */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="rounded-lg bg-green-100 p-3 text-green-600">
          <GraduationCap size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Enrollments
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {summary.total_enrollments ??
              enrollments.length}
          </h2>
        </div>

      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Enrollment Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-bold text-dark">
            All Enrollments
          </h2>
        </div>

        {loading ? (

          <p className="p-8 text-center text-secondary">
            Loading enrollments...
          </p>

        ) : enrollments.length === 0 ? (

          <p className="p-8 text-center text-secondary">
            No enrollment records found.
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">Enrollment ID</th>
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Enrollment Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {enrollments.map((item) => (

                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-6 py-4">
                      {item.id}
                    </td>

                    <td className="px-6 py-4">
                      {item.student_id ?? item.user_id ?? "-"}
                    </td>

                    <td className="px-6 py-4">
                      {item.course_id ?? "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {item.status || "Enrolled"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-secondary">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : item.enrolled_at
                          ? new Date(item.enrolled_at).toLocaleDateString()
                          : "-"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
};

export default Enrollments;
