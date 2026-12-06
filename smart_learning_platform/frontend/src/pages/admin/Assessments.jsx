
import { useEffect, useState } from "react";
import { RefreshCw, ClipboardList } from "lucide-react";

import {
  getAllAssessments,
  getAssessmentSummary,
} from "../../api/assessmentApi";

const Assessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAssessments = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAllAssessments(),
        getAssessmentSummary(),
      ]);

      const [assessmentResult, summaryResult] = results;

      if (assessmentResult.status === "fulfilled") {
        const response = assessmentResult.value;

        setAssessments(
          Array.isArray(response)
            ? response
            : response.assessments || []
        );
      } else {
        setError("Unable to load assessment list.");
      }

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
    } catch (err) {
      setError("Unable to load assessments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Manage Assessments
          </h1>

          <p className="mt-2 text-secondary">
            View and monitor all platform assessments.
          </p>
        </div>

        <button
          onClick={loadAssessments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary Card */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-orange-100 p-3 text-orange-600">
          <ClipboardList size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Assessments
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {summary.total_assessments ??
              summary.total ??
              assessments.length}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Assessments Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-bold text-dark">
            All Assessments
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading assessments...
          </p>
        ) : assessments.length === 0 ? (
          <p className="p-8 text-center text-secondary">
            No assessments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-6 py-4">Questions</th>
                  <th className="px-6 py-4">Created Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {assessments.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      {item.id}
                    </td>

                    <td className="px-6 py-4 font-medium text-dark">
                      {item.title || item.name || "-"}
                    </td>

                    <td className="px-6 py-4">
                      {item.course_id ?? "-"}
                    </td>

                    <td className="px-6 py-4">
                      {item.questions?.length ??
                        item.total_questions ??
                        "-"}
                    </td>

                    <td className="px-6 py-4 text-secondary">
                      {item.created_at
                        ? new Date(
                            item.created_at
                          ).toLocaleDateString()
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

export default Assessments;
