import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";
import ChatBox from "../shared/ChatBox";
import PaymentModal from "../shared/PaymentModal";
import ReviewModal from "../shared/ReviewModal";
import {
  saveContract,
  getContract,
  saveMilestone,
  getMilestones,
  updateMilestone,
} from "../../utils/workspace";

export default function ProjectDetail() {
  const { id } = useParams();
  const projectId = Number(id);

  const [project, setProject] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [attachments, setAttachments] = useState([]);

  const [contract, setContract] = useState(getContract(projectId));
  const [contractForm, setContractForm] = useState({
    start_date: "",
    end_date: "",
  });

  const [acceptingProposalId, setAcceptingProposalId] = useState(null);

  const [milestones, setMilestones] = useState(
    contract ? getMilestones(contract.id) : []
  );

  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    amount: "",
    due_date: "",
  });

  const [payMilestone, setPayMilestone] = useState(null);

  const [deliverableId, setDeliverableId] = useState("");

  const [reviewOpen, setReviewOpen] = useState(false);

  const [freelancerIdForReview, setFreelancerIdForReview] = useState(
    contract?.freelancer_id || ""
  );

  // =========================================================
  // Load Project + Proposals
  // =========================================================

  const load = () => {
    setError("");

    api
      .get(`/projects/${projectId}`)
      .then((res) => {
        setProject(res.data);
        setEditForm(res.data);
      })
      .catch((err) =>
        setError(
          err.response?.data?.detail || "Failed to load project"
        )
      );

    api
      .get(`/proposals/project/${projectId}`)
      .then((res) => setProposals(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [projectId]);

  // =========================================================
  // Update Project
  // =========================================================

  const saveEdit = async () => {
    try {
      await api.put(`/projects/${projectId}`, {
        title: editForm.title,
        description: editForm.description,
        budget_min: parseFloat(editForm.budget_min),
        budget_max: parseFloat(editForm.budget_max),
        deadline: editForm.deadline,
      });

      setEditing(false);
      load();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to update"
      );
    }
  };

  // =========================================================
  // Open Project for Bidding
  // =========================================================

  const openProject = async () => {
    if (!confirm("Open this project for bidding?")) return;

    try {
      await api.put(`/projects/${projectId}/open`);

      alert("Project opened for bidding successfully");

      load();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to open project"
      );
    }
  };

  // =========================================================
  // Close Project
  // =========================================================

  const closeProject = async () => {
    if (!confirm("Close this project?")) return;

    try {
      await api.put(`/projects/${projectId}/close`);

      alert("Project closed successfully");

      load();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to close project"
      );
    }
  };

  // =========================================================
  // Upload Attachment
  // =========================================================

  const uploadAttachment = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const fd = new FormData();

    fd.append("file", file);

    try {
      const res = await api.post(
        `/projects/${projectId}/attachment`,
        fd,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setAttachments((prev) => [
        ...prev,
        res.data,
      ]);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Upload failed"
      );
    }
  };

  // =========================================================
  // Accept / Reject Proposal
  // =========================================================

  const decideProposal = async (proposalId, action) => {
    try {
      await api.put(
        `/proposals/${proposalId}/${action}`
      );

      load();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Action failed"
      );
    }
  };

  // =========================================================
  // Create Contract
  // =========================================================

  const createContract = async (proposal) => {
    try {
      const res = await api.post("/contracts/", {
        proposal_id: proposal.id,
        start_date: contractForm.start_date,
        end_date: contractForm.end_date,
      });

      const newContract = {
        id: res.data.contract_id,
        freelancer_id: proposal.freelancer_id,
        total_amount: proposal.bid_amount,
      };

      saveContract(projectId, newContract);

      setContract(newContract);

      setFreelancerIdForReview(
        proposal.freelancer_id
      );

      setAcceptingProposalId(null);

      setMilestones([]);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create contract"
      );
    }
  };

  // =========================================================
  // Create Milestone
  // =========================================================

  const createMilestone = async (e) => {
    e.preventDefault();

    if (!contract) {
      setError("Contract not found");
      return;
    }

    try {
      const res = await api.post("/milestones/", {
        contract_id: contract.id,
        title: milestoneForm.title,
        description: milestoneForm.description,
        amount: parseFloat(milestoneForm.amount),
        due_date: milestoneForm.due_date,
      });

      const m = {
        id: res.data.milestone_id,
        title: milestoneForm.title,
        amount: milestoneForm.amount,
        status: "Pending",
      };

      saveMilestone(contract.id, m);

      setMilestones((prev) => [
        ...prev,
        m,
      ]);

      setMilestoneForm({
        title: "",
        description: "",
        amount: "",
        due_date: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create milestone"
      );
    }
  };

  // =========================================================
  // Approve / Reject Deliverable
  // =========================================================

  const decideDeliverable = async (action) => {
    if (!deliverableId) {
      setError("Please enter Deliverable ID");
      return;
    }

    try {
      const res = await api.put(
        `/deliverables/${deliverableId}/${action}`
      );

      alert(
        res.data.message +
          (res.data.project_status
            ? ` | Project: ${res.data.project_status}`
            : "")
      );

      setDeliverableId("");

      load();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Action failed"
      );
    }
  };

  // =========================================================
  // Loading / Error
  // =========================================================

  if (error && !project) {
    return (
      <div className="text-red-600 text-sm">
        {error}
      </div>
    );
  }

  if (!project) {
    return <Loader />;
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="space-y-6">

      {/* =====================================================
          Project Details
      ===================================================== */}

      <div className="card">

        <div className="flex items-start justify-between">

          {editing ? (

            <div className="space-y-3 flex-1 mr-4">

              <input
                className="input"
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    title: e.target.value,
                  })
                }
              />

              <textarea
                className="input"
                rows={3}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    description: e.target.value,
                  })
                }
              />

              <div className="grid grid-cols-3 gap-2">

                <input
                  type="number"
                  className="input"
                  value={editForm.budget_min}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      budget_min: e.target.value,
                    })
                  }
                />

                <input
                  type="number"
                  className="input"
                  value={editForm.budget_max}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      budget_max: e.target.value,
                    })
                  }
                />

                <input
                  type="date"
                  className="input"
                  value={editForm.deadline}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      deadline: e.target.value,
                    })
                  }
                />

              </div>

              <div className="flex gap-2">

                <button
                  className="btn-primary"
                  onClick={saveEdit}
                >
                  Save
                </button>

                <button
                  className="btn-secondary"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>

              </div>

            </div>

          ) : (

            <div>

              <h1 className="text-xl font-bold">
                {project.title}
              </h1>

              <p className="text-sm text-slate-600 mt-2">
                {project.description}
              </p>

              <p className="text-xs text-slate-400 mt-2">
                Budget ₹{project.budget_min}-
                {project.budget_max} · Deadline{" "}
                {project.deadline}
              </p>

            </div>

          )}

          <StatusBadge status={project.status} />

        </div>

        {/* =================================================
            Project Actions
        ================================================= */}

        {!editing && (

          <div className="flex gap-2 mt-4">

            {/* Open Draft Project */}

            {project.status === "Draft" && (
              <button
                className="btn-primary"
                onClick={openProject}
              >
                Open for Bidding
              </button>
            )}

            {/* Edit */}

            {project.status !== "Completed" &&
              project.status !== "Closed" && (
                <button
                  className="btn-secondary"
                  onClick={() => setEditing(true)}
                >
                  Edit
                </button>
              )}

            {/* Close */}

            {project.status !== "Completed" &&
              project.status !== "Closed" && (
                <button
                  className="btn-danger"
                  onClick={closeProject}
                >
                  Close Project
                </button>
              )}

            {/* Review */}

            {project.status === "Completed" && (
              <button
                className="btn-success"
                onClick={() => setReviewOpen(true)}
              >
                Leave Review
              </button>
            )}

          </div>

        )}

        {/* =================================================
            Attachments
        ================================================= */}

        <div className="mt-4 pt-4 border-t border-slate-100">

          <label className="label">
            Attachments
          </label>

          <input
            type="file"
            onChange={uploadAttachment}
            className="text-sm"
            disabled={
              project.status === "Completed" ||
              project.status === "Closed"
            }
          />

          <ul className="mt-2 space-y-1">

            {attachments.map((a, i) => (

              <li
                key={i}
                className="text-sm"
              >
                <a
                  href={a.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-600 underline"
                >
                  {a.file_name}
                </a>
              </li>

            ))}

          </ul>

        </div>

        {error && (
          <p className="text-red-600 text-sm mt-3">
            {error}
          </p>
        )}

      </div>

      {/* =====================================================
          Proposals
      ===================================================== */}

      <div className="card">

        <h2 className="font-semibold mb-3">
          Proposals ({proposals.length})
        </h2>

        {proposals.length === 0 && (
          <p className="text-sm text-slate-400">
            No proposals yet.
          </p>
        )}

        <div className="space-y-3">

          {proposals.map((p) => (

            <div
              key={p.id}
              className="border border-slate-200 rounded-lg p-3"
            >

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium">
                    Freelancer #{p.freelancer_id} — ₹
                    {p.bid_amount} ·{" "}
                    {p.estimated_days} days
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    {p.cover_letter}
                  </p>

                </div>

                <StatusBadge status={p.status} />

              </div>

              {/* Pending Proposal */}

              {p.status === "Pending" && (
                <div className="flex gap-2 mt-2">

                  <button
                    className="btn-success !py-1 !px-3 text-xs"
                    onClick={() =>
                      decideProposal(
                        p.id,
                        "accept"
                      )
                    }
                  >
                    Accept
                  </button>

                  <button
                    className="btn-danger !py-1 !px-3 text-xs"
                    onClick={() =>
                      decideProposal(
                        p.id,
                        "reject"
                      )
                    }
                  >
                    Reject
                  </button>

                </div>
              )}

              {/* Accepted Proposal */}

              {p.status === "Accepted" &&
                !contract && (

                  <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">

                    <p className="text-xs font-medium text-slate-500">
                      Create contract for this hire
                    </p>

                    <div className="grid grid-cols-2 gap-2">

                      <input
                        type="date"
                        className="input"
                        value={contractForm.start_date}
                        onChange={(e) =>
                          setContractForm({
                            ...contractForm,
                            start_date:
                              e.target.value,
                          })
                        }
                      />

                      <input
                        type="date"
                        className="input"
                        value={contractForm.end_date}
                        onChange={(e) =>
                          setContractForm({
                            ...contractForm,
                            end_date:
                              e.target.value,
                          })
                        }
                      />

                    </div>

                    <button
                      className="btn-primary !py-1.5 text-xs"
                      onClick={() =>
                        createContract(p)
                      }
                    >
                      Create Contract
                    </button>

                  </div>

                )}

            </div>

          ))}

        </div>

      </div>

      {/* =====================================================
          Contract & Milestones
      ===================================================== */}

      {contract && (

        <div className="card">

          <h2 className="font-semibold mb-1">
            Contract #{contract.id}
          </h2>

          <p className="text-xs text-slate-400 mb-3">
            Hired freelancer #{contract.freelancer_id}
            {" "}· Total ₹{contract.total_amount}
          </p>

          {/* Create Milestone */}

          <form
            onSubmit={createMilestone}
            className="grid grid-cols-2 gap-2 mb-4 border border-dashed border-slate-300 rounded-lg p-3"
          >

            <input
              required
              className="input col-span-2"
              placeholder="Milestone title"
              value={milestoneForm.title}
              onChange={(e) =>
                setMilestoneForm({
                  ...milestoneForm,
                  title: e.target.value,
                })
              }
            />

            <input
              className="input col-span-2"
              placeholder="Description"
              value={milestoneForm.description}
              onChange={(e) =>
                setMilestoneForm({
                  ...milestoneForm,
                  description: e.target.value,
                })
              }
            />

            <input
              required
              type="number"
              className="input"
              placeholder="Amount ₹"
              value={milestoneForm.amount}
              onChange={(e) =>
                setMilestoneForm({
                  ...milestoneForm,
                  amount: e.target.value,
                })
              }
            />

            <input
              required
              type="date"
              className="input"
              value={milestoneForm.due_date}
              onChange={(e) =>
                setMilestoneForm({
                  ...milestoneForm,
                  due_date: e.target.value,
                })
              }
            />

            <button
              className="btn-primary col-span-2 !py-1.5 text-xs"
            >
              + Add Milestone
            </button>

          </form>

          {/* Milestones */}

          <div className="space-y-2">

            {milestones.map((m) => (

              <div
                key={m.id}
                className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2"
              >

                <div>

                  <p className="text-sm font-medium">
                    {m.title}{" "}
                    <span className="text-slate-400 font-normal">
                      #{m.id}
                    </span>
                  </p>

                  <p className="text-xs text-slate-400">
                    ₹{m.amount}
                  </p>

                </div>

                <div className="flex items-center gap-2">

                  <StatusBadge status={m.status} />

                  {m.status === "Pending" && (

                    <button
                      className="btn-primary !py-1 !px-3 text-xs"
                      onClick={() =>
                        setPayMilestone(m)
                      }
                    >
                      Fund
                    </button>

                  )}

                </div>

              </div>

            ))}

            {milestones.length === 0 && (
              <p className="text-xs text-slate-400">
                No milestones created yet.
              </p>
            )}

          </div>

          {/* Deliverable Review */}

          <div className="mt-4 pt-4 border-t border-slate-100">

            <p className="text-xs font-medium text-slate-500 mb-2">
              Review a submitted deliverable
              (freelancer shares the Deliverable ID
              via email/chat after submitting)
            </p>

            <div className="flex gap-2">

              <input
                className="input"
                placeholder="Deliverable ID"
                value={deliverableId}
                onChange={(e) =>
                  setDeliverableId(e.target.value)
                }
              />

              <button
                className="btn-success !py-1.5 text-xs"
                onClick={() =>
                  decideDeliverable("approve")
                }
              >
                Approve
              </button>

              <button
                className="btn-danger !py-1.5 text-xs"
                onClick={() =>
                  decideDeliverable("reject")
                }
              >
                Reject
              </button>

            </div>

          </div>

          {/* Chat */}

          <div className="mt-6">
            <ChatBox projectId={projectId} />
          </div>

        </div>

      )}

      {/* =====================================================
          Payment Modal
      ===================================================== */}

      {payMilestone && (

        <PaymentModal
          milestone={payMilestone}
          onClose={() =>
            setPayMilestone(null)
          }
          onDone={() => {

            updateMilestone(
              contract.id,
              payMilestone.id,
              {
                status: "Funded",
              }
            );

            setMilestones((prev) =>
              prev.map((x) =>
                x.id === payMilestone.id
                  ? {
                      ...x,
                      status: "Funded",
                    }
                  : x
              )
            );

            setPayMilestone(null);

            load();
          }}
        />

      )}

      {/* =====================================================
          Review Modal
      ===================================================== */}

      {reviewOpen && (

        <ReviewModal
          projectId={projectId}
          freelancerId={freelancerIdForReview}
          onClose={() =>
            setReviewOpen(false)
          }
          onDone={() => {
            setReviewOpen(false);
            alert("Review submitted");
          }}
        />

      )}

    </div>
  );
}