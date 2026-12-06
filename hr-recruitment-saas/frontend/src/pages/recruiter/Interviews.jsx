import { useEffect, useState } from "react";
import api from "../../api/axios";

function Interviews() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [interviewForm, setInterviewForm] = useState({
    application_id: "",
    interviewer_id: user.id || "",
    interview_date: "",
    meeting_link: "",
  });


  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {
    fetchInterviewData();
  }, []);


  const fetchInterviewData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        applicationsResponse,
        interviewsResponse,
      ] = await Promise.all([
        api.get("/job-applications/"),
        api.get("/interviews/"),
      ]);

      setApplications(applicationsResponse.data);
      setInterviews(interviewsResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load interview data."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // HANDLE FORM CHANGE
  // =====================================================

  const handleInterviewChange = (e) => {
    const { name, value } = e.target;

    setInterviewForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };


  // =====================================================
  // SCHEDULE INTERVIEW
  // =====================================================

  const handleScheduleInterview = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        application_id: Number(
          interviewForm.application_id
        ),

        interviewer_id: Number(
          interviewForm.interviewer_id
        ),

        interview_date:
          interviewForm.interview_date,

        meeting_link:
          interviewForm.meeting_link,
      };

      await api.post("/interviews/", payload);

      setSuccess(
        "Interview scheduled successfully."
      );

      setInterviewForm({
        application_id: "",
        interviewer_id: user.id || "",
        interview_date: "",
        meeting_link: "",
      });

      await fetchInterviewData();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to schedule interview."
      );
    } finally {
      setSubmitting(false);
    }
  };


  // =====================================================
  // COMPLETE INTERVIEW
  // =====================================================

  const handleCompleteInterview = async (
    interviewId
  ) => {
    try {
      setError("");
      setSuccess("");

      await api.put(
        `/interviews/${interviewId}`,
        {
          status: "Completed",
        }
      );

      setSuccess(
        "Interview marked as completed successfully."
      );

      await fetchInterviewData();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to complete interview."
      );
    }
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (interviewStatus) => {
    const currentStatus =
      interviewStatus?.toLowerCase();

    if (currentStatus === "completed") {
      return "status-success";
    }

    if (
      currentStatus === "cancelled" ||
      currentStatus === "canceled"
    ) {
      return "status-rejected";
    }

    return "status-pending";
  };


  // =====================================================
  // SHORTLISTED APPLICATIONS
  // =====================================================

  const shortlistedApplications =
    applications.filter(
      (application) =>
        application.status?.toLowerCase() ===
        "shortlisted"
    );


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">
        <div>
          <h1>Interviews</h1>

          <p>
            Schedule and manage candidate interviews.
          </p>
        </div>
      </div>


      {/* MESSAGES */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Interviews</h3>
          <p>{interviews.length}</p>
        </div>

        <div className="stat-card">
          <h3>Scheduled</h3>
          <p>
            {
              interviews.filter(
                (interview) =>
                  interview.status?.toLowerCase() ===
                  "scheduled"
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <p>
            {
              interviews.filter(
                (interview) =>
                  interview.status?.toLowerCase() ===
                  "completed"
              ).length
            }
          </p>
        </div>

      </div>


      {/* SCHEDULE INTERVIEW */}

      <h2 className="section-title">
        Schedule Interview
      </h2>

      <div className="job-form-card">

        <form onSubmit={handleScheduleInterview}>

          <div className="form-grid">

            <div className="form-group">
              <label>
                Shortlisted Application
              </label>

              <select
                name="application_id"
                value={
                  interviewForm.application_id
                }
                onChange={
                  handleInterviewChange
                }
                required
              >
                <option value="">
                  Select shortlisted application
                </option>

                {shortlistedApplications.map(
                  (application) => (
                    <option
                      key={application.id}
                      value={application.id}
                    >
                      Application #{application.id}
                      {" - "}
                      Candidate #{application.candidate_id}
                      {" - "}
                      Job #{application.job_id}
                    </option>
                  )
                )}

              </select>
            </div>


            <div className="form-group">
              <label>Interviewer ID</label>

              <input
                type="number"
                name="interviewer_id"
                value={
                  interviewForm.interviewer_id
                }
                onChange={
                  handleInterviewChange
                }
                min="1"
                required
              />
            </div>


            <div className="form-group">
              <label>
                Interview Date & Time
              </label>

              <input
                type="datetime-local"
                name="interview_date"
                value={
                  interviewForm.interview_date
                }
                onChange={
                  handleInterviewChange
                }
                required
              />
            </div>


            <div className="form-group">
              <label>Meeting Link</label>

              <input
                type="url"
                name="meeting_link"
                value={
                  interviewForm.meeting_link
                }
                onChange={
                  handleInterviewChange
                }
                placeholder="https://meet.google.com/..."
                required
              />
            </div>

          </div>


          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >
            {submitting
              ? "Scheduling..."
              : "Schedule Interview"}
          </button>

        </form>

      </div>


      {/* MANAGE INTERVIEWS */}

      <h2 className="section-title">
        Manage Interviews
      </h2>

      {loading ? (
        <div className="info-card">
          <p>Loading interviews...</p>
        </div>
      ) : interviews.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Application</th>
                <th>Interviewer</th>
                <th>Date & Time</th>
                <th>Meeting Link</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {interviews.map((interview) => (
                <tr key={interview.id}>

                  <td>
                    #{interview.id}
                  </td>

                  <td>
                    #{interview.application_id}
                  </td>

                  <td>
                    #{interview.interviewer_id}
                  </td>

                  <td>
                    {interview.interview_date
                      ? new Date(
                          interview.interview_date
                        ).toLocaleString()
                      : "-"}
                  </td>

                  <td>
                    {interview.meeting_link ? (
                      <a
                        href={interview.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Join Meeting
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${getStatusClass(
                        interview.status
                      )}`}
                    >
                      {interview.status}
                    </span>
                  </td>

                  <td>
                    {interview.status?.toLowerCase() ===
                    "scheduled" ? (
                      <button
                        className="complete-button"
                        onClick={() =>
                          handleCompleteInterview(
                            interview.id
                          )
                        }
                      >
                        Mark Completed
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>No interviews found.</p>
        </div>
      )}

    </div>
  );
}

export default Interviews;