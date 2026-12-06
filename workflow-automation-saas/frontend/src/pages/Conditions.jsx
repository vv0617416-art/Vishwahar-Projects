
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  GitBranch,
  Plus,
  RefreshCw,
  Workflow,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Conditions.css";

const emptyForm = {
  field: "amount",
  operator: "greater_than",
  value: "1000",
};

const operators = [
  { label: "Equals (=)", value: "equals" },
  { label: "Not equals (!=)", value: "not_equals" },
  { label: "Greater than (>)", value: "greater_than" },
  { label: "Less than (<)", value: "less_than" },
  { label: "Contains", value: "contains" },
  { label: "Does not contain", value: "not_contains" },
];

function Conditions() {
  const navigate = useNavigate();

  const [workflows, setWorkflows] = useState([]);
  const [workflowId, setWorkflowId] = useState("");
  const [conditions, setConditions] = useState([]);
  const [form, setForm] = useState(emptyForm);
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
        setWorkflowId((current) =>
          items.some((item) => String(item.id) === current)
            ? current
            : String(items[0].id)
        );
      } else {
        setWorkflowId("");
        setConditions([]);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load workflows."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadConditions = async (id) => {
    if (!id) {
      setConditions([]);
      return;
    }

    try {
      const response = await api.get(
        `/workflows/${id}/conditions`
      );
      setConditions(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to load conditions."
      );
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  useEffect(() => {
    loadConditions(workflowId);
  }, [workflowId]);

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!workflowId) {
      toast.error("Please select a workflow.");
      return;
    }

    const field = form.field.trim();

    if (!field) {
      toast.error("Field name is required.");
      return;
    }

    if (!form.value.trim()) {
      toast.error("Condition value is required.");
      return;
    }

    let value = form.value;

    if (
      ["greater_than", "less_than"].includes(form.operator)
    ) {
      value = Number(form.value);

      if (!Number.isFinite(value)) {
        toast.error(
          "Greater than and less than operators require a numeric value."
        );
        return;
      }
    } else if (
      ["equals", "not_equals"].includes(form.operator)
    ) {
      const numericValue = Number(form.value);

      if (Number.isFinite(numericValue)) {
        value = numericValue;
      }
    }

    try {
      setSaving(true);

      await api.post(
        `/workflows/${workflowId}/conditions`,
        {
          field,
          operator: form.operator,
          value,
        }
      );

      toast.success("Condition created successfully.");

      setForm(emptyForm);
      await loadConditions(workflowId);
    } catch (error) {
      const detail = error.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : detail;

      toast.error(message || "Unable to create condition.");
    } finally {
      setSaving(false);
    }
  };

  const getRule = (condition) => {
    const rule = condition.rule || {};

    return {
      field: rule.field ?? "—",
      operator: rule.operator ?? "—",
      value: rule.value ?? "—",
    };
  };

  return (
    <div className="conditions-page">
      <button
        className="condition-back-button"
        onClick={() => navigate("/workflows")}
      >
        <ArrowLeft size={17} />
        Back to Workflows
      </button>

      <header className="conditions-heading">
        <div>
          <span className="conditions-eyebrow">
            WORKFLOW CONFIGURATION
          </span>
          <h1>Conditions</h1>
          <p>Define rules that your workflow can evaluate.</p>
        </div>

        <button
          className="condition-refresh-button"
          onClick={loadWorkflows}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <section className="condition-panel">
        <div className="condition-panel-heading">
          <div className="condition-icon">
            <Workflow size={21} />
          </div>
          <div>
            <h2>Select Workflow</h2>
            <p>
              Choose which workflow will use these conditions.
            </p>
          </div>
        </div>

        {loading ? (
          <p>Loading workflows...</p>
        ) : workflows.length === 0 ? (
          <p>Create a workflow before adding conditions.</p>
        ) : (
          <select
            className="condition-select"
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

      <section className="condition-panel">
        <div className="condition-panel-heading">
          <div className="condition-icon">
            <SlidersHorizontal size={21} />
          </div>
          <div>
            <h2>Create Condition</h2>
            <p>
              Choose a field, operator and value for the rule.
            </p>
          </div>
        </div>

        <form className="condition-form" onSubmit={handleCreate}>
          <div className="condition-form-grid">
            <div>
              <label htmlFor="condition-field">
                Field name
              </label>
              <input
                id="condition-field"
                value={form.field}
                onChange={(event) =>
                  setForm({
                    ...form,
                    field: event.target.value,
                  })
                }
                placeholder="e.g. amount"
                required
                maxLength={100}
              />
            </div>

            <div>
              <label htmlFor="condition-operator">
                Operator
              </label>
              <select
                id="condition-operator"
                value={form.operator}
                onChange={(event) =>
                  setForm({
                    ...form,
                    operator: event.target.value,
                  })
                }
                required
              >
                {operators.map((operator) => (
                  <option
                    key={operator.value}
                    value={operator.value}
                  >
                    {operator.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="condition-value">
                Expected value
              </label>
              <input
                id="condition-value"
                value={form.value}
                onChange={(event) =>
                  setForm({
                    ...form,
                    value: event.target.value,
                  })
                }
                placeholder="e.g. 1000"
                required
              />
            </div>
          </div>

          <div className="condition-preview">
            <GitBranch size={18} />
            <span>
              Rule preview:{" "}
              <strong>
                {form.field || "field"}{" "}
                {
                  operators.find(
                    (item) => item.value === form.operator
                  )?.label
                }{" "}
                {form.value || "value"}
              </strong>
            </span>
          </div>

          <button
            type="submit"
            className="condition-create-button"
            disabled={saving || !workflowId || loading}
          >
            <Plus size={17} />
            {saving ? "Saving..." : "Create Condition"}
          </button>
        </form>
      </section>

      <section className="condition-panel">
        <div className="condition-panel-heading">
          <div>
            <h2>Existing Conditions</h2>
            <p>{conditions.length} rule(s) configured.</p>
          </div>
        </div>

        {conditions.length === 0 ? (
          <div className="condition-empty">
            No conditions configured for this workflow yet.
          </div>
        ) : (
          <div className="condition-list">
            {conditions.map((condition) => {
              const rule = getRule(condition);
              const operatorLabel =
                operators.find(
                  (item) => item.value === rule.operator
                )?.label || rule.operator;

              return (
                <article
                  className="condition-list-item"
                  key={condition.id}
                >
                  <div className="condition-icon">
                    <GitBranch size={20} />
                  </div>

                  <div className="condition-list-content">
                    <h3>
                      {rule.field} {operatorLabel}{" "}
                      {String(rule.value)}
                    </h3>
                    <p>Condition ID: #{condition.id}</p>
                  </div>

                  <span className="condition-rule-label">
                    Rule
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

export default Conditions;
