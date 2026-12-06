
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock3,
  RefreshCw,
  Workflow,
  CalendarClock,
  CircleAlert,
  History,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Scheduler.css";

function Scheduler() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/workflows/scheduler/jobs");
      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load scheduled jobs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString();
  };

  const getInterval = (trigger) => {
    const match = trigger?.match(/interval\[(.*?)\]/);

    return match ? match[1] : trigger || "Unknown";
  };

  return (
    <div className="scheduler-page">
      <header className="scheduler-header">
        <button
          className="scheduler-back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="scheduler-title-row">
          <div>
            <span className="scheduler-eyebrow">
              AUTOMATION MONITORING
            </span>
            <h1>Scheduler Management</h1>
            <p>
              View workflows currently registered in the scheduler.
            </p>
          </div>

          <button
            className="scheduler-refresh-button"
            onClick={loadJobs}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "scheduler-spinning" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      <section className="scheduler-summary-grid">
        <article className="scheduler-summary-card">
          <div className="scheduler-summary-icon">
            <CalendarClock size={22} />
          </div>
          <div>
            <p>Registered Jobs</p>
            <h2>{jobs.length}</h2>
          </div>
        </article>

        <article className="scheduler-summary-card">
          <div className="scheduler-summary-icon">
            <Clock3 size={22} />
          </div>
          <div>
            <p>Scheduled Workflows</p>
            <h2>{jobs.length}</h2>
          </div>
        </article>
      </section>

      <section className="scheduler-panel">
        <div className="scheduler-panel-heading">
          <div className="scheduler-panel-icon">
            <Workflow size={22} />
          </div>
          <div>
            <h2>Active Scheduler Jobs</h2>
            <p>
              Jobs registered in the current backend process.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="scheduler-state">
            <RefreshCw size={20} className="scheduler-spinning" />
            <p>Loading scheduled jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="scheduler-empty">
            <CircleAlert size={30} />
            <h3>No scheduled jobs found</h3>
            <p>
              Create a scheduled trigger for an enabled workflow.
            </p>
            <button
              className="scheduler-primary-button"
              onClick={() => navigate("/triggers")}
            >
              Configure Triggers
            </button>
          </div>
        ) : (
          <div className="scheduler-table-wrapper">
            <table className="scheduler-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Workflow ID</th>
                  <th>Interval</th>
                  <th>Next Run</th>
                  <th>Status</th>
                  <th>History</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => (
                  <tr key={job.job_id}>
                    <td>
                      <span className="scheduler-job-id">
                        {job.job_id}
                      </span>
                    </td>

                    <td>#{job.workflow_id}</td>

                    <td>
                      <span className="scheduler-interval">
                        <Clock3 size={14} />
                        {getInterval(job.trigger)}
                      </span>
                    </td>

                    <td>{formatDate(job.next_run_time)}</td>

                    <td>
                      <span className="scheduler-status">
                        <span className="scheduler-status-dot" />
                        Registered
                      </span>
                    </td>

                    <td>
                      <button
                        className="scheduler-history-button"
                        title="View execution history"
                        onClick={() =>
                          navigate(
                            `/executions?workflow_id=${job.workflow_id}`
                          )
                        }
                      >
                        <History size={16} />
                        History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="scheduler-note">
        Note: This page displays jobs registered in the running
        scheduler. Jobs may not reappear after a backend restart unless
        your startup code restores them from saved triggers.
      </p>
    </div>
  );
}

export default Scheduler;
