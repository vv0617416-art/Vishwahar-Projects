
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  RefreshCw,
  History,
  CheckCircle2,
  CircleX,
  Clock3,
  FileText,
  RotateCcw,
  X,
  Workflow,
  ChevronDown,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Executions.css";

function Executions() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState([]);
  const [workflowId, setWorkflowId] = useState("");
  const [executions, setExecutions] = useState([]);
  const [inputData, setInputData] = useState("{}");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [retryingId, setRetryingId] = useState(null);

  const [logs, setLogs] = useState([]);
  const [selectedExecution, setSelectedExecution] = useState(null);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logsLoading, setLogsLoading] = useState(false);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadWorkflows = async () => {
    try {
      const response = await api.get("/workflows", {
        params: { page: 1, limit: 100 },
      });

      const items = response.data.items || [];
      setWorkflows(items);

      if (items.length > 0) {
        setWorkflowId((current) =>
          current || String(items[0].id)
        );
      } else {
        setWorkflowId("");
        setExecutions([]);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load workflows."
      );
    }
  };

  const loadExecutions = async (id = workflowId) => {
    if (!id) {
      setExecutions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await api.get(
        `/workflows/${id}/executions`
      );

      setExecutions(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load execution history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  useEffect(() => {
    if (workflowId) {
      loadExecutions(workflowId);
    } else {
      setExecutions([]);
      setLoading(false);
    }
  }, [workflowId]);

  const handleRunWorkflow = async (event) => {
    event.preventDefault();

    if (!workflowId) {
      toast.error("Please select a workflow.");
      return;
    }

    let parsedInput;

    try {
      parsedInput = JSON.parse(inputData);
    } catch {
      toast.error("Input must be valid JSON.");
      return;
    }

    if (
      parsedInput === null ||
      Array.isArray(parsedInput) ||
      typeof parsedInput !== "object"
    ) {
      toast.error("Input data must be a JSON object.");
      return;
    }

    try {
      setRunning(true);

      const response = await api.post(
        `/workflows/${workflowId}/execute`,
        { input_data: parsedInput }
      );

      toast.success(
        `Workflow execution completed. ID: ${response.data.id}`
      );

      await loadExecutions(workflowId);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Workflow execution failed."
      );

      await loadExecutions(workflowId);
    } finally {
      setRunning(false);
    }
  };

  const handleViewLogs = async (execution) => {
    try {
      setSelectedExecution(execution);
      setLogsOpen(true);
      setLogsLoading(true);
      setLogs([]);

      const response = await api.get(
        `/workflows/${workflowId}/executions/${execution.id}/logs`
      );

      setLogs(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load execution logs."
      );
    } finally {
      setLogsLoading(false);
    }
  };

  const handleViewDetails = async (execution) => {
    try {
      setDetailOpen(true);
      setDetailLoading(true);
      setDetail(null);

      const response = await api.get(
        `/workflows/${workflowId}/executions/${execution.id}`
      );

      setDetail(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load execution details."
      );
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRetry = async (execution) => {
    if (execution.status !== "FAILED") {
      toast.info("Only failed executions can be retried.");
      return;
    }

    try {
      setRetryingId(execution.id);

      const response = await api.post(
        `/workflows/${workflowId}/executions/${execution.id}/retry`
      );

      toast.success(
        response.data.message || "Retry completed."
      );

      await loadExecutions(workflowId);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to retry execution."
      );
    } finally {
      setRetryingId(null);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleString();
  };

  const statusClass = (status) => {
    const value = (status || "").toUpperCase();

    if (value === "SUCCESS") return "exec-success";
    if (value === "FAILED") return "exec-failed";
    if (value === "RUNNING") return "exec-running";

    return "exec-pending";
  };

  const successfulCount = executions.filter(
    (item) => item.status === "SUCCESS"
  ).length;

  const failedCount = executions.filter(
    (item) => item.status === "FAILED"
  ).length;

  return (
    <div className="executions-page">
      <button
        className="execution-back-button"
        onClick={() => navigate("/dashboard")}
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <header className="execution-heading">
        <div>
          <span className="execution-eyebrow">
            WORKFLOW MONITORING
          </span>
          <h1>Executions</h1>
          <p>Run workflows and inspect their execution history.</p>
        </div>

        <button
          className="execution-refresh"
          onClick={() => {
            loadWorkflows();
            if (workflowId) loadExecutions(workflowId);
          }}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <section className="execution-panel">
        <div className="execution-panel-title">
          <div className="execution-panel-icon">
            <Workflow size={21} />
          </div>
          <div>
            <h2>Select Workflow</h2>
            <p>Choose an enabled workflow to execute.</p>
          </div>
        </div>

        <div className="execution-select-wrapper">
          <select
            value={workflowId}
            onChange={(event) =>
              setWorkflowId(event.target.value)
            }
            disabled={workflows.length === 0}
          >
            {workflows.length === 0 && (
              <option value="">No workflows available</option>
            )}

            {workflows.map((workflow) => (
              <option key={workflow.id} value={workflow.id}>
                #{workflow.id} — {workflow.name}
                {!workflow.is_enabled ? " (Disabled)" : ""}
              </option>
            ))}
          </select>

          <ChevronDown size={17} />
        </div>

        {workflows.length === 0 && (
          <p className="execution-hint">
            Create a workflow before running an execution.
          </p>
        )}
      </section>

      <section className="execution-panel">
        <div className="execution-panel-title">
          <div className="execution-panel-icon">
            <Play size={21} />
          </div>
          <div>
            <h2>Run Workflow</h2>
            <p>Provide JSON input data for the workflow.</p>
          </div>
        </div>

        <form
          className="execution-run-form"
          onSubmit={handleRunWorkflow}
        >
          <label htmlFor="execution-input">
            Input Data (JSON)
          </label>

          <textarea
            id="execution-input"
            rows={5}
            value={inputData}
            onChange={(event) => setInputData(event.target.value)}
            placeholder={'{\n  "name": "Vishwa"\n}'}
            spellCheck={false}
          />

          <p className="execution-hint">
            Use an empty object {} if your workflow does not require
            input data.
          </p>

          <button
            className="execution-run-button"
            type="submit"
            disabled={running || !workflowId}
          >
            <Play size={17} />
            {running ? "Executing..." : "Run Workflow"}
          </button>
        </form>
      </section>

      <section className="execution-metrics">
        <article className="execution-metric">
          <div className="metric-icon total">
            <History size={20} />
          </div>
          <div>
            <p>Total Executions</p>
            <h3>{executions.length}</h3>
          </div>
        </article>

        <article className="execution-metric">
          <div className="metric-icon success">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p>Successful</p>
            <h3>{successfulCount}</h3>
          </div>
        </article>

        <article className="execution-metric">
          <div className="metric-icon failed">
            <CircleX size={20} />
          </div>
          <div>
            <p>Failed</p>
            <h3>{failedCount}</h3>
          </div>
        </article>
      </section>

      <section className="execution-panel execution-history-panel">
        <div className="execution-panel-title">
          <div className="execution-panel-icon">
            <History size={21} />
          </div>
          <div>
            <h2>Execution History</h2>
            <p>Recent runs for the selected workflow.</p>
          </div>
        </div>

        {loading ? (
          <div className="execution-empty">
            <RefreshCw className="execution-spin" size={25} />
            <p>Loading executions...</p>
          </div>
        ) : executions.length === 0 ? (
          <div className="execution-empty">
            <Clock3 size={30} />
            <h3>No executions yet</h3>
            <p>Run this workflow to see its execution history.</p>
          </div>
        ) : (
          <div className="execution-table-wrapper">
            <table className="execution-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Status</th>
                  <th>Started At</th>
                  <th>Ended At</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {executions.map((execution) => (
                  <tr key={execution.id}>
                    <td className="execution-id-cell">
                      #{execution.id}
                    </td>

                    <td>
                      <span
                        className={`execution-status ${statusClass(
                          execution.status
                        )}`}
                      >
                        {execution.status}
                      </span>
                    </td>

                    <td>{formatDate(execution.started_at)}</td>
                    <td>{formatDate(execution.ended_at)}</td>

                    <td>
                      <div className="execution-row-actions">
                        <button
                          className="execution-icon-button"
                          title="View details"
                          onClick={() => handleViewDetails(execution)}
                        >
                          <FileText size={16} />
                        </button>

                        <button
                          className="execution-icon-button"
                          title="View logs"
                          onClick={() => handleViewLogs(execution)}
                        >
                          <History size={16} />
                        </button>

                        {execution.status === "FAILED" && (
                          <button
                            className="execution-icon-button retry"
                            title="Retry execution"
                            disabled={retryingId === execution.id}
                            onClick={() => handleRetry(execution)}
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {logsOpen && (
        <div
          className="execution-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLogsOpen(false);
            }
          }}
        >
          <section className="execution-modal">
            <div className="execution-modal-heading">
              <div>
                <h2>Execution Logs</h2>
                <p>
                  Execution #{selectedExecution?.id}
                </p>
              </div>

              <button
                className="execution-close"
                onClick={() => setLogsOpen(false)}
                aria-label="Close logs"
              >
                <X size={20} />
              </button>
            </div>

            {logsLoading ? (
              <p>Loading logs...</p>
            ) : logs.length === 0 ? (
              <div className="execution-empty">
                No step logs available for this execution.
              </div>
            ) : (
              <div className="execution-logs-list">
                {logs.map((log) => (
                  <article className="execution-log-item" key={log.id}>
                    <div className="execution-log-top">
                      <strong>
                        {log.step_name ||
                          log.action_name ||
                          `Step #${log.id}`}
                      </strong>

                      <span
                        className={`execution-status ${statusClass(
                          log.status
                        )}`}
                      >
                        {log.status || "LOG"}
                      </span>
                    </div>

                    <pre>
                      {JSON.stringify(log, null, 2)}
                    </pre>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {detailOpen && (
        <div
          className="execution-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDetailOpen(false);
            }
          }}
        >
          <section className="execution-modal">
            <div className="execution-modal-heading">
              <div>
                <h2>Execution Details</h2>
                <p>Inspect input, output and error information.</p>
              </div>

              <button
                className="execution-close"
                onClick={() => setDetailOpen(false)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <p>Loading execution details...</p>
            ) : (
              <pre className="execution-json">
                {JSON.stringify(detail, null, 2)}
              </pre>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Executions;
