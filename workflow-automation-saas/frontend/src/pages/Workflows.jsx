
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Power,
  Workflow,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./Workflows.css";

const emptyForm = {
  name: "",
  description: "",
};

function Workflows() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    limit: 10,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadWorkflows = async (requestedPage = page, query = search) => {
    try {
      setLoading(true);

      const response = await api.get("/workflows", {
        params: {
          page: requestedPage,
          limit: 10,
          ...(query.trim() ? { search: query.trim() } : {}),
        },
      });

      setWorkflows(response.data.items || []);
      setPagination({
        total: response.data.total || 0,
        pages: response.data.pages || 0,
        limit: response.data.limit || 10,
      });
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load workflows."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkflows(1, "");
  }, []);

  const openCreateModal = () => {
    setEditingWorkflow(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (workflow) => {
    setEditingWorkflow(workflow);
    setForm({
      name: workflow.name || "",
      description: workflow.description || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Workflow name is required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
      };

      if (editingWorkflow) {
        await api.put(`/workflows/${editingWorkflow.id}`, payload);
        toast.success("Workflow updated successfully.");
      } else {
        await api.post("/workflows", payload);
        toast.success("Workflow created successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingWorkflow(null);

      setPage(1);
      await loadWorkflows(1, search);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to save workflow."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (workflow) => {
    const confirmed = window.confirm(
      `Delete workflow "${workflow.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setBusyId(workflow.id);

      await api.delete(`/workflows/${workflow.id}`);

      toast.success("Workflow deleted successfully.");

      const nextPage =
        workflows.length === 1 && page > 1 ? page - 1 : page;

      setPage(nextPage);
      await loadWorkflows(nextPage, search);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to delete workflow."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (workflow) => {
    try {
      setBusyId(workflow.id);

      await api.patch(`/workflows/${workflow.id}/status`, null, {
        params: {
          enabled: !workflow.is_enabled,
        },
      });

      toast.success(
        workflow.is_enabled
          ? "Workflow disabled."
          : "Workflow enabled."
      );

      await loadWorkflows(page, search);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Unable to change workflow status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    loadWorkflows(1, search);
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.pages) return;

    setPage(nextPage);
    loadWorkflows(nextPage, search);
  };

  return (
    <div className="workflows-page">
      <div className="workflows-heading">
        <div>
          <span className="workflows-eyebrow">AUTOMATION MANAGEMENT</span>
          <h1>Workflows</h1>
          <p>Create, manage, and monitor your automations.</p>
        </div>

        <button className="workflow-primary-button" onClick={openCreateModal}>
          <Plus size={18} />
          Create Workflow
        </button>
      </div>

      <div className="workflow-toolbar">
        <form className="workflow-search" onSubmit={handleSearch}>
          <Search size={18} />

          <input
            type="text"
            placeholder="Search workflows..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        <button
          className="workflow-refresh-button"
          onClick={() => loadWorkflows(page, search)}
          disabled={loading}
          title="Refresh workflows"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="workflow-list-heading">
        <div>
          <h2>All Workflows</h2>
          <p>{pagination.total} workflow(s) found</p>
        </div>
      </div>

      {loading ? (
        <div className="workflow-empty">
          <RefreshCw className="workflow-spin" size={28} />
          <p>Loading workflows...</p>
        </div>
      ) : workflows.length === 0 ? (
        <div className="workflow-empty">
          <div className="workflow-empty-icon">
            <Workflow size={30} />
          </div>

          <h3>No workflows found</h3>
          <p>Create a workflow or try a different search.</p>

          <button
            className="workflow-primary-button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Create Workflow
          </button>
        </div>
      ) : (
        <>
          <div className="workflow-cards">
            {workflows.map((workflow) => (
              <article className="workflow-card" key={workflow.id}>
                <div className="workflow-card-top">
                  <div className="workflow-card-icon">
                    <Workflow size={22} />
                  </div>

                  <span
                    className={`workflow-status ${
                      workflow.is_enabled ? "enabled" : "disabled"
                    }`}
                  >
                    <span />
                    {workflow.is_enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>

                <h3>{workflow.name}</h3>

                <p className="workflow-description">
                  {workflow.description || "No description provided."}
                </p>

                <div className="workflow-meta">
                  <span>Workflow ID</span>
                  <strong>#{workflow.id}</strong>
                </div>

                <div className="workflow-card-actions">
                  <button
                    className="workflow-action edit"
                    onClick={() => openEditModal(workflow)}
                    disabled={busyId === workflow.id}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    className="workflow-action toggle"
                    onClick={() => handleToggleStatus(workflow)}
                    disabled={busyId === workflow.id}
                  >
                    <Power size={15} />
                    {workflow.is_enabled ? "Disable" : "Enable"}
                  </button>

                  <button
                    className="workflow-action delete"
                    onClick={() => handleDelete(workflow)}
                    disabled={busyId === workflow.id}
                    title="Delete workflow"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="workflow-pagination">
            <span>
              Page {page} of {Math.max(pagination.pages, 1)}
            </span>

            <div>
              <button
                onClick={() => changePage(page - 1)}
                disabled={page <= 1 || loading}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => changePage(page + 1)}
                disabled={page >= pagination.pages || loading}
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}

      {modalOpen && (
        <div
          className="workflow-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className="workflow-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="workflow-modal-title"
          >
            <div className="workflow-modal-heading">
              <div>
                <h2 id="workflow-modal-title">
                  {editingWorkflow ? "Edit Workflow" : "Create Workflow"}
                </h2>
                <p>Enter the details for your workflow.</p>
              </div>

              <button
                className="workflow-close-button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="workflow-name">Workflow Name *</label>
              <input
                id="workflow-name"
                type="text"
                placeholder="e.g. Order notification"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                maxLength={150}
                required
              />

              <label htmlFor="workflow-description">Description</label>
              <textarea
                id="workflow-description"
                placeholder="Describe what this workflow does..."
                rows={4}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />

              <div className="workflow-modal-actions">
                <button
                  type="button"
                  className="workflow-cancel-button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="workflow-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingWorkflow
                      ? "Save Changes"
                      : "Create Workflow"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Workflows;
