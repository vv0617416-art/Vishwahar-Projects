
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Workflow,
  Webhook,
  RefreshCw,
  Send,
  Copy,
  CheckCircle2,
  AlertCircle,
  Clock3,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Webhooks.css";

const initialPayload = JSON.stringify(
  {
    amount: 1500,
    message: "Workflow webhook test",
  },
  null,
  2
);

function Webhooks() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState([]);
  const [workflowId, setWorkflowId] = useState("");
  const [payload, setPayload] = useState(initialPayload);
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const webhookUrl = workflowId
    ? `${api.defaults.baseURL}/webhooks/${workflowId}`
    : "";

  const loadWorkflows = async () => {
    try {
      setLoading(true);

      const response = await api.get("/workflows", {
        params: {
          page: 1,
          limit: 100,
        },
      });

      const items = response.data.items || [];
      setWorkflows(items);

      if (items.length > 0) {
        setWorkflowId((current) => {
          if (
            current &&
            items.some(
              (workflow) => String(workflow.id) === current
            )
          ) {
            return current;
          }

          return String(items[0].id);
        });
      } else {
        setWorkflowId("");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load workflows."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  const handleCopyUrl = async () => {
    if (!webhookUrl) return;

    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      toast.success("Webhook URL copied.");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy URL. Please copy it manually.");
    }
  };

  const handleSendWebhook = async (event) => {
    event.preventDefault();

    if (!workflowId) {
      toast.error("Please select a workflow.");
      return;
    }

    let parsedPayload;

    try {
      parsedPayload = JSON.parse(payload);

      if (
        parsedPayload === null ||
        Array.isArray(parsedPayload) ||
        typeof parsedPayload !== "object"
      ) {
        toast.error("Payload must be a JSON object.");
        return;
      }
    } catch {
      toast.error("Please enter valid JSON.");
      return;
    }

    try {
      setSending(true);
      setResponseData(null);

      const response = await api.post(
        `/webhooks/${workflowId}`,
        parsedPayload
      );

      setResponseData({
        success: true,
        statusCode: response.status,
        data: response.data,
        receivedAt: new Date().toLocaleString(),
      });

      toast.success("Webhook processed successfully.");
    } catch (error) {
      setResponseData({
        success: false,
        statusCode: error.response?.status || null,
        data:
          error.response?.data || {
            detail:
              error.message || "Webhook request failed.",
          },
        receivedAt: new Date().toLocaleString(),
      });

      toast.error(
        error.response?.data?.detail ||
          "Webhook request failed."
      );
    } finally {
      setSending(false);
    }
  };

  const selectedWorkflow = workflows.find(
    (workflow) => String(workflow.id) === workflowId
  );

  return (
    <div className="webhooks-page">
      <header className="webhooks-header">
        <button
          className="webhook-back-button"
          onClick={() => navigate("/workflows")}
        >
          <ArrowLeft size={17} />
          Back to Workflows
        </button>

        <div className="webhooks-title-row">
          <div>
            <span className="webhooks-eyebrow">
              INTEGRATION CONFIGURATION
            </span>

            <h1>Webhooks</h1>

            <p>
              Receive external events and trigger your workflows.
            </p>
          </div>

          <button
            className="webhook-refresh-button"
            onClick={loadWorkflows}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "webhook-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </header>

      <section className="webhook-panel">
        <div className="webhook-panel-heading">
          <div className="webhook-panel-icon">
            <Workflow size={22} />
          </div>

          <div>
            <h2>Select Workflow</h2>
            <p>
              Choose the workflow that should receive the event.
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading workflows...</p>
        ) : workflows.length === 0 ? (
          <p>
            No workflows found. Create a workflow first.
          </p>
        ) : (
          <>
            <select
              className="webhook-select"
              value={workflowId}
              onChange={(event) => {
                setWorkflowId(event.target.value);
                setResponseData(null);
              }}
            >
              {workflows.map((workflow) => (
                <option
                  key={workflow.id}
                  value={String(workflow.id)}
                >
                  #{workflow.id} — {workflow.name}
                </option>
              ))}
            </select>

            {selectedWorkflow && (
              <div className="webhook-workflow-info">
                <span>
                  Workflow ID: #{selectedWorkflow.id}
                </span>

                <span
                  className={
                    selectedWorkflow.is_enabled
                      ? "webhook-status enabled"
                      : "webhook-status disabled"
                  }
                >
                  {selectedWorkflow.is_enabled
                    ? "Enabled"
                    : "Disabled"}
                </span>
              </div>
            )}
          </>
        )}
      </section>

      <section className="webhook-panel">
        <div className="webhook-panel-heading">
          <div className="webhook-panel-icon">
            <Webhook size={22} />
          </div>

          <div>
            <h2>Incoming Webhook URL</h2>
            <p>
              Send a POST request to this endpoint to trigger
              the selected workflow.
            </p>
          </div>
        </div>

        <label
          className="webhook-field-label"
          htmlFor="webhook-url"
        >
          Endpoint URL
        </label>

        <div className="webhook-url-row">
          <input
            id="webhook-url"
            className="webhook-input"
            value={webhookUrl}
            readOnly
            placeholder="Select a workflow first"
          />

          <button
            className="webhook-copy-button"
            type="button"
            onClick={handleCopyUrl}
            disabled={!webhookUrl}
          >
            {copied ? (
              <CheckCircle2 size={17} />
            ) : (
              <Copy size={17} />
            )}
            {copied ? "Copied" : "Copy URL"}
          </button>
        </div>

        <div className="webhook-note">
          <AlertCircle size={17} />
          <p>
            This endpoint requires an enabled workflow and a
            configured webhook trigger. The backend code shown
            does not include webhook-secret authentication.
          </p>
        </div>
      </section>

      <section className="webhook-panel">
        <div className="webhook-panel-heading">
          <div className="webhook-panel-icon">
            <Send size={22} />
          </div>

          <div>
            <h2>Send Test Payload</h2>
            <p>
              Prepare a JSON object to send to the selected
              workflow's incoming webhook.
            </p>
          </div>
        </div>

        <form
          className="webhook-form"
          onSubmit={handleSendWebhook}
        >
          <label htmlFor="webhook-payload">
            Request Payload (JSON)
          </label>

          <textarea
            id="webhook-payload"
            className="webhook-textarea"
            value={payload}
            onChange={(event) =>
              setPayload(event.target.value)
            }
            rows={10}
            spellCheck="false"
            required
          />

          <p className="webhook-help">
            Example: amount 1500 and message "Workflow webhook
            test".
          </p>

          <button
            className="webhook-send-button"
            type="submit"
            disabled={sending || loading || !workflowId}
          >
            <Send size={17} />
            {sending ? "Sending..." : "Send Webhook"}
          </button>
        </form>
      </section>

      {responseData && (
        <section className="webhook-panel webhook-response">
          <div className="webhook-panel-heading">
            <div
              className={`webhook-panel-icon ${
                responseData.success ? "response-success" : "response-failed"
              }`}
            >
              {responseData.success ? (
                <CheckCircle2 size={22} />
              ) : (
                <AlertCircle size={22} />
              )}
            </div>

            <div>
              <h2>Webhook Response</h2>
              <p>
                HTTP status:{" "}
                {responseData.statusCode ?? "No response"}
              </p>
            </div>
          </div>

          <div className="webhook-response-meta">
            <span
              className={`webhook-status ${
                responseData.success ? "enabled" : "disabled"
              }`}
            >
              {responseData.success ? "Success" : "Failed"}
            </span>

            <span>
              <Clock3 size={14} />
              {responseData.receivedAt}
            </span>
          </div>

          <pre className="webhook-response-json">
            {JSON.stringify(responseData.data, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}

export default Webhooks;
