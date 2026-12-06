import { useEffect, useState } from "react";
import api from "../../api/axios";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    salary_range: "",
    employment_type: "",
    description: "",
  });

  const [editingJobId, setEditingJobId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================================
  // LOAD JOBS
  // =====================================================

  useEffect(() => {
    fetchJobs();
  }, []);


  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/");

      setJobs(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load jobs."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // HANDLE FORM CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };


  // =====================================================
  // CREATE OR UPDATE JOB
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingJobId) {
        await api.put(
          `/jobs/${editingJobId}`,
          formData
        );

        setSuccess(
          "Job updated successfully."
        );
      } else {
        await api.post(
          "/jobs/",
          formData
        );

        setSuccess(
          "Job created successfully."
        );
      }

      resetForm();

      await fetchJobs();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to save job."
      );
    } finally {
      setSubmitting(false);
    }
  };


  // =====================================================
  // EDIT JOB
  // =====================================================

  const handleEdit = (job) => {
    setEditingJobId(job.id);

    setFormData({
      title: job.title || "",
      location: job.location || "",
      salary_range: job.salary_range || "",
      employment_type:
        job.employment_type || "",
      description: job.description || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  // =====================================================
  // DELETE JOB
  // =====================================================

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/jobs/${jobId}`);

      setSuccess(
        "Job deleted successfully."
      );

      await fetchJobs();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to delete job."
      );
    }
  };


  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setEditingJobId(null);

    setFormData({
      title: "",
      location: "",
      salary_range: "",
      employment_type: "",
      description: "",
    });
  };


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      <div className="page-header">
        <div>
          <h1>Manage Jobs</h1>

          <p>
            Create, update and manage job openings.
          </p>
        </div>
      </div>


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


      {/* CREATE / UPDATE JOB */}

      <h2 className="section-title">
        {editingJobId
          ? "Update Job"
          : "Create New Job"}
      </h2>

      <div className="job-form-card">

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label>Job Title</label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Python Developer"
                required
              />
            </div>


            <div className="form-group">
              <label>Location</label>

              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Chennai"
                required
              />
            </div>


            <div className="form-group">
              <label>Salary Range</label>

              <input
                type="text"
                name="salary_range"
                value={formData.salary_range}
                onChange={handleChange}
                placeholder="400000 - 600000"
                required
              />
            </div>


            <div className="form-group">
              <label>Employment Type</label>

              <select
                name="employment_type"
                value={formData.employment_type}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select employment type
                </option>

                <option value="Full Time">
                  Full Time
                </option>

                <option value="Part Time">
                  Part Time
                </option>

                <option value="Contract">
                  Contract
                </option>

                <option value="Internship">
                  Internship
                </option>

                <option value="Remote">
                  Remote
                </option>
              </select>
            </div>

          </div>


          <div className="form-group">
            <label>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter job description"
              rows="5"
              required
            />
          </div>


          <div className="form-actions">

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : editingJobId
                  ? "Update Job"
                  : "Create Job"}
            </button>


            {editingJobId && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>

      </div>


      {/* MANAGE JOBS */}

      <h2 className="section-title">
        Job Openings
      </h2>

      {loading ? (
        <div className="info-card">
          <p>Loading jobs...</p>
        </div>
      ) : jobs.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Job Title</th>
                <th>Location</th>
                <th>Salary</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {jobs.map((job) => (
                <tr key={job.id}>

                  <td>#{job.id}</td>

                  <td>{job.title}</td>

                  <td>{job.location}</td>

                  <td>{job.salary_range}</td>

                  <td>{job.employment_type}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        job.status?.toLowerCase() ===
                        "open"
                          ? "status-success"
                          : "status-pending"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>

                  <td>
                    <div className="action-buttons">

                      <button
                        className="edit-button"
                        onClick={() =>
                          handleEdit(job)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() =>
                          handleDelete(job.id)
                        }
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>No jobs found.</p>
        </div>
      )}

    </div>
  );
}

export default ManageJobs;