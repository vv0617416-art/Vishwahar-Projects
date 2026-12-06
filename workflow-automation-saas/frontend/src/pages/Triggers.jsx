
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock3,
  Webhook,
  Hand,
  Plus,
  RefreshCw,
  Workflow,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Triggers.css";

const emptyConfig = {
  interval_seconds: 60,
  input_data: "{}",
};

function Triggers() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState("");
  const [triggers, setTriggers] = useState([]);
  const [triggerType, setTriggerType] = useState("manual");
  const [config, setConfig] = useState(emptyConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadWorkflows = async () => {
    try {
      setLoading(true);

      const response = await api.get("/workflows", {
        params: { page: 1, limit: 100 },
      });

      const items = response.data.items || [];
      setWorkflows(items);

      if (items.length > 0) {
        setSelectedWorkflow((current) =>
          current || String(items[0].id)
        );
      } else {
        setSelectedWorkflow("");
        setTriggers([]);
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

  const loadTriggers = async (workflowId) => {
    if (!workflowId) {
      setTriggers([]);
      return;
    }

    try {
      const response = await api.get(
        `/workflows/${workflowId}/triggers`
      );

      setTriggers(response.data);
    } catch (error) {
      setTriggers([]);
      toast.error(
        error.response?.data?.detail ||
          "Unable to load triggers."
      );
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  useEffect(() => {
    if (selectedWorkflow) {
      loadTriggers(selectedWorkflow);
    } else {
      setTriggers([]);
    }
  }, [selectedWorkflow]);

  const handleCreateTrigger = async (event) => {
    event.preventDefault();

    if (!selectedWorkflow) {
      toast.error("Please select a workflow.");
      return;
    }

    let configuration = {};

    if (triggerType === "scheduled") {
      const seconds = Number(config.interval_seconds);

      if (!Number.isInteger(seconds) || seconds < 1) {
        toast.error("Interval must be at least 1 second.");
        return;
      }

      configuration.interval_seconds = seconds;
    }

    if (triggerType === "webhook") {
      try {
        configuration.input_data = JSON.parse(config.input_data);
      } catch {
        toast.error("Input data must be valid JSON.");
        return;
      }
    }

    try {
      setSaving(true);

      await api.post(
        `/workflows/${selectedWorkflow}/triggers`,
        {
          trigger_type: triggerType,
          configuration,
        }
      );

      toast.success("Trigger created successfully.");
      await loadTriggers(selectedWorkflow);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to create trigger."
      );
    } finally {
      setSaving(false);
    }
  };

  const triggerInfo = {
    manual: {
      label: "Manual",
      description: "Start a workflow manually when needed.",
      icon: Hand,
    },
    scheduled: {
      label: "Scheduled",
      description: "Run the workflow at a regular interval.",
      icon: Clock3,
    },
    webhook: {
      label: "Webhook",
      description: "Configure a trigger for incoming webhook events.",
      icon: Webhook,
    },
  };

  return (
    <div className="triggers-page">
      <header className="triggers-header">
        <button
          className="trigger-back-button"
          onClick={() => navigate("/workflows")}
        >
          <ArrowLeft size={17} />
          Back to Workflows
        </button>

        <div className="triggers-title-row">
          <div>
            <span className="triggers-eyebrow">
              AUTOMATION CONFIGURATION
            </span>
            <h1>Workflow Triggers</h1>
            <p>Choose how your workflows start running.</p>
          </div>

          <button
            className="trigger-refresh-button"
            onClick={() => {
              loadWorkflows();
              if (selectedWorkflow) loadTriggers(selectedWorkflow);
            }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </header>

      <section className="trigger-panel">
        <div className="trigger-panel-heading">
          <div className="trigger-panel-icon">
            <Workflow size={22} />
          </div>
          <div>
            <h2>Select Workflow</h2>
            <p>Choose the workflow you want to configure.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading workflows...</p>
        ) : workflows.length === 0 ? (
          <p>
            No workflows found. Create a workflow before adding triggers.
          </p>
        ) : (
          <select
            className="trigger-select"
            value={selectedWorkflow}
            onChange={(event) =>
              setSelectedWorkflow(event.target.value)
            }
          >
            {workflows.map((workflow) => (
              <option key={workflow.id} value={workflow.id}>
                #{workflow.id} — {workflow.name}
              </option>
            ))}
          </select>
        )}
      </section>

      <section className="trigger-panel">
        <div className="trigger-panel-heading">
          <div>
            <h2>Create Trigger</h2>
            <p>Select a trigger type and configure its settings.</p>
          </div>
        </div>

        <div className="trigger-type-grid">
          {Object.entries(triggerInfo).map(([type, item]) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={type}
                className={`trigger-type-card ${
                  triggerType === type ? "selected" : ""
                }`}
                onClick={() => setTriggerType(type)}
                disabled={!selectedWorkflow}
              >
                <div className="trigger-type-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.label}</h3>
                <p>{item.description}</p>
              </button>
            );
          })}
        </div>

        <form
          className="trigger-form"
          onSubmit={handleCreateTrigger}
        >
          {triggerType === "scheduled" && (
            <>
              <label htmlFor="interval-seconds">
                Run interval (seconds)
              </label>
              <input
                id="interval-seconds"
                type="number"
                min="1"
                required
                value={config.interval_seconds}
                onChange={(event) =>
                  setConfig({
                    ...config,
                    interval_seconds: event.target.value,
                  })
                }
              />
              <p className="trigger-help">
                Example: 60 means run every 60 seconds.
              </p>
            </>
          )}

          {triggerType === "webhook" && (
            <>
              <label htmlFor="webhook-input-data">
                Example input data (JSON)
              </label>
              <textarea
                id="webhook-input-data"
                rows={4}
                value={config.input_data}
                onChange={(event) =>
                  setConfig({
                    ...config,
                    input_data: event.target.value,
                  })
                }
              />
              <p className="trigger-help">
                This saves example input data. The incoming webhook URL
                is based on your backend webhook endpoint.
              </p>
            </>
          )}

          {triggerType === "manual" && (
            <p className="trigger-help">
              This creates a manual trigger configuration. The actual
              manual execution uses your execution API.
            </p>
          )}

          <button
            className="trigger-create-button"
            type="submit"
            disabled={saving || !selectedWorkflow || loading}
          >
            <Plus size={17} />
            {saving ? "Creating..." : "Create Trigger"}
          </button>
        </form>
      </section>

      <section className="trigger-panel">
        <div className="trigger-panel-heading">
          <div>
            <h2>Existing Triggers</h2>
            <p>
              {triggers.length} trigger(s) configured for this workflow.
            </p>
          </div>
        </div>

        {triggers.length === 0 ? (
          <div className="trigger-empty">
            No triggers configured for this workflow yet.
          </div>
        ) : (
          <div className="trigger-list">
            {triggers.map((trigger) => {
              const type =
                triggerInfo[trigger.trigger_type] ||
                triggerInfo.manual;
              const Icon = type.icon;

              return (
                <article className="trigger-list-item" key={trigger.id}>
                  <div className="trigger-list-icon">
                    <Icon size={20} />
                  </div>

                  <div className="trigger-list-content">
                    <h3>{type.label} Trigger</h3>
                    <p>Trigger ID: #{trigger.id}</p>

                    {trigger.trigger_type === "scheduled" && (
                      <p>
                        Every{" "}
                        {trigger.configuration?.interval_seconds} seconds
                      </p>
                    )}

                    {trigger.trigger_type === "webhook" && (
                      <p>Incoming webhook trigger</p>
                    )}
                  </div>

                  <span className="trigger-type-label">
                    {trigger.trigger_type}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Triggers;
