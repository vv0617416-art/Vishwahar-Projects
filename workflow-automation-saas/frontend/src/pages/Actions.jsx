
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Workflow,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  ClipboardList,
  Mail,
  Webhook,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Actions.css";

const actionTypes = {
  log: {
    label: "Log",
    description: "Record information during workflow execution.",
    icon: ClipboardList,
  },
  send_email: {
    label: "Send Email",
    description: "Send an email during workflow execution.",
    icon: Mail,
  },
  webhook: {
    label: "Webhook",
    description: "Send a request to an external endpoint.",
    icon: Webhook,
  },
};

const initialForm = {
  action_type: "log",
  position: 1,
  configuration: '{\n  "message": "Workflow executed successfully"\n}',
};

function Actions() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState([]);
  const [workflowId, setWorkflowId] = useState("");
  const [actions, setActions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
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
        setWorkflowId((current) => {
          if (current && items.some(
            (item) => String(item.id) === current
          )) {
            return current;
          }
          return String(items[0].id);
        });
      } else {
        setWorkflowId("");
        setActions([]);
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

  const loadActions = async (id = workflowId) => {
    if (!id) {
      setActions([]);
      return;
    }

    try {
      const response = await api.get(
        `/workflows/${id}/actions`
      );
      setActions(response.data);
    } catch (error) {
      setActions([]);
      toast.error(
        error.response?.data?.detail ||
          "Unable to load actions."
      );
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  useEffect(() => {
    if (workflowId) {
      loadActions(workflowId);
      setShowForm(false);
      setEditingId(null);
    } else {
      setActions([]);
    }
  }, [workflowId]);

  const openCreateForm = () => {
    setForm({
      ...initialForm,
      position: actions.length + 1,
    });
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (action) => {
    setForm({
      action_type: action.action_type,
      position: action.position,
      configuration: JSON.stringify(
        action.configuration || {},
        null,
        2
      ),
    });

    setEditingId(action.id);
    setShowForm(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!workflowId) {
      toast.error("Please select a workflow.");
      return;
    }

    let configuration;

    try {
      configuration = JSON.parse(form.configuration);
    } catch {
      toast.error("Configuration must be valid JSON.");
      return;
    }

    if (
      !Number.isInteger(Number(form.position)) ||
      Number(form.position) < 1
    ) {
      toast.error("Position must be a positive integer.");
      return;
    }

    const payload = {
      action_type: form.action_type,
      configuration,
      position: Number(form.position),
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await api.put(
          `/workflows/${workflowId}/actions/${editingId}`,
          payload
        );
        toast.success("Action updated successfully.");
      } else {
        await api.post(
          `/workflows/${workflowId}/actions`,
          payload
        );
        toast.success("Action created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      await loadActions(workflowId);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to save action."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (actionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this action?"
    );

    if (!confirmed) return;

    try {
      await api.delete(
        `/workflows/${workflowId}/actions/${actionId}`
      );

      toast.success("Action deleted successfully.");
      await loadActions(workflowId);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to delete action."
      );
    }
  };

  const getActionInfo = (type) =>
    actionTypes[type] || {
      label: type || "Unknown",
      description: "Workflow action",
      icon: ClipboardList,
    };

  return (
    <div className="actions-page">
      <header className="actions-header">
        <button
          className="action-back-button"
          onClick={() => navigate("/workflows")}
        >
          <ArrowLeft size={17} />
          Back to Workflows
        </button>

        <div className="actions-title-row">
          <div>
            <span className="actions-eyebrow">
              AUTOMATION CONFIGURATION
            </span>
            <h1>Workflow Actions</h1>
            <p>
              Configure what happens when a workflow runs.
            </p>
          </div>

          <button
            className="action-refresh-button"
            onClick={() => {
              loadWorkflows();
              if (workflowId) loadActions(workflowId);
            }}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </header>

      <section className="action-panel">
        <div className="action-panel-heading">
          <div className="action-panel-icon">
            <Workflow size={22} />
          </div>
          <div>
            <h2>Select Workflow</h2>
            <p>Choose a workflow to manage its actions.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading workflows...</p>
        ) : workflows.length === 0 ? (
          <p>
            No workflows found. Create a workflow first.
          </p>
        ) : (
          <select
            className="action-select"
            value={workflowId}
            onChange={(event) =>
              setWorkflowId(event.target.value)
            }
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
        )}
      </section>

      <section className="action-panel">
        <div className="action-list-heading">
          <div>
            <h2>Configured Actions</h2>
            <p>
              {actions.length} action(s) configured.
            </p>
          </div>

          <button
            className="action-create-button"
            onClick={openCreateForm}
            disabled={!workflowId || loading}
          >
            <Plus size={17} />
            Add Action
          </button>
        </div>

        {showForm && (
          <form
            className="action-form"
            onSubmit={handleSave}
          >
            <div className="action-form-heading">
              <h3>
                {editingId !== null
                  ? "Edit Action"
                  : "Create Action"}
              </h3>

              <button
                type="button"
                className="action-close-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                aria-label="Close form"
              >
                <X size={18} />
              </button>
            </div>

            <label htmlFor="action-type">
              Action Type
            </label>
            <select
              id="action-type"
              className="action-select"
              value={form.action_type}
              onChange={(event) =>
                setForm({
                  ...form,
                  action_type: event.target.value,
                })
              }
            >
              <option value="log">Log</option>
              <option value="send_email">Send Email</option>
              <option value="webhook">Webhook</option>
            </select>

            <label htmlFor="action-position">
              Execution Position
            </label>
            <input
              id="action-position"
              type="number"
              min="1"
              required
              value={form.position}
              onChange={(event) =>
                setForm({
                  ...form,
                  position: event.target.value,
                })
              }
            />

            <label htmlFor="action-configuration">
              Configuration (JSON)
            </label>
            <textarea
              id="action-configuration"
              rows={8}
              required
              spellCheck="false"
              value={form.configuration}
              onChange={(event) =>
                setForm({
                  ...form,
                  configuration: event.target.value,
                })
              }
            />

            <p className="action-help">
              Enter a valid JSON object matching the selected
              action type and your backend action executor.
            </p>

            <div className="action-form-buttons">
              <button
                type="button"
                className="action-cancel-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="action-create-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Action"
                    : "Create Action"}
              </button>
            </div>
          </form>
        )}

        {actions.length === 0 ? (
          <div className="action-empty">
            <ClipboardList size={32} />
            <h3>No actions configured</h3>
            <p>Add an action to this workflow.</p>
          </div>
        ) : (
          <div className="action-list">
            {actions.map((action) => {
              const info = getActionInfo(
                action.action_type
              );
              const Icon = info.icon;

              return (
                <article
                  className="action-item"
                  key={action.id}
                >
                  <div className="action-item-icon">
                    <Icon size={21} />
                  </div>

                  <div className="action-item-content">
                    <h3>{info.label}</h3>
                    <p>
                      Action ID: #{action.id} · Position:{" "}
                      {action.position}
                    </p>
                    <pre>
                      {JSON.stringify(
                        action.configuration || {},
                        null,
                        2
                      )}
                    </pre>
                  </div>

                  <div className="action-item-buttons">
                    <button
                      className="action-icon-button"
                      onClick={() => openEditForm(action)}
                      aria-label="Edit action"
                      title="Edit action"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="action-icon-button delete"
                      onClick={() =>
                        handleDelete(action.id)
                      }
                      aria-label="Delete action"
                      title="Delete action"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Actions;
