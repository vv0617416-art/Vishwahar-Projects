import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";
import ChatBox from "../shared/ChatBox";

import { saveMyProposal } from "../../utils/workspace";

export default function ProjectView() {
  const { id } = useParams();
  const projectId = Number(id);

  const [project, setProject] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Proposal
  const [form, setForm] = useState({
    bid_amount: "",
    estimated_days: "",
    cover_letter: "",
  });

  // Deliverable
  const [milestoneId, setMilestoneId] = useState("");
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Chat
  const [showChat, setShowChat] = useState(false);

  // --------------------------------------------------
  // LOAD PROJECT
  // --------------------------------------------------

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    try {
      setError("");

      const res = await api.get(`/projects/${projectId}`);

      setProject(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load project"
      );
    }
  };

  // ==================================================
  // SUBMIT PROPOSAL
  // ==================================================

  const submitProposal = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      const res = await api.post("/proposals/", {
        project_id: projectId,
        bid_amount: parseFloat(form.bid_amount),
        estimated_days: parseInt(form.estimated_days),
        cover_letter: form.cover_letter,
      });

      saveMyProposal({
        ...form,
        project_id: projectId,
        proposal_id: res.data.proposal_id,
      });

      setMessage(
        "Proposal submitted successfully!"
      );

      setForm({
        bid_amount: "",
        estimated_days: "",
        cover_letter: "",
      });

    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to submit proposal"
      );
    }
  };

  // ==================================================
  // UPLOAD DELIVERABLE FILE
  // ==================================================

  const uploadDeliverableFile = async () => {
    setError("");
    setMessage("");

    // Check milestone ID
    if (!milestoneId) {
      setError("Please enter Milestone ID");
      return;
    }

    // Check file
    if (!file) {
      setError("Please select a file");
      return;
    }

    setUploading(true);

    try {
      const fd = new FormData();

      fd.append("file", file);

      const res = await api.post(
        `/deliverables/upload?milestone_id=${milestoneId}`,
        fd
      );

      setUploadedUrl(res.data.file_url);

      setMessage(
        "File uploaded successfully. Now enter the description and click Submit Deliverable."
      );

    } catch (err) {
      console.error(
        "Deliverable upload error:",
        err
      );

      setError(
        err.response?.data?.detail ||
          "Failed to upload deliverable file"
      );

    } finally {
      setUploading(false);
    }
  };

  // ==================================================
  // SUBMIT DELIVERABLE
  // ==================================================

  const submitDeliverable = async () => {
    setError("");
    setMessage("");

    // Check milestone
    if (!milestoneId) {
      setError("Please enter Milestone ID");
      return;
    }

    // Check uploaded file
    if (!uploadedUrl) {
      setError(
        "Please upload the file first"
      );
      return;
    }

    // Check description
    if (!description.trim()) {
      setError(
        "Please enter description"
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.post(
        "/deliverables/",
        {
          milestone_id: parseInt(milestoneId),
          file_url: uploadedUrl,
          description: description,
        }
      );

      setMessage(
        `Deliverable submitted successfully! Deliverable ID: ${res.data.deliverable_id}`
      );

      // Clear fields
      setUploadedUrl("");
      setDescription("");
      setFile(null);

    } catch (err) {
      console.error(
        "Submit deliverable error:",
        err
      );

      setError(
        err.response?.data?.detail ||
          "Failed to submit deliverable"
      );

    } finally {
      setSubmitting(false);
    }
  };

  // ==================================================
  // LOADING / ERROR
  // ==================================================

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

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="space-y-6">

      {/* ============================================
          PROJECT DETAILS
      ============================================ */}

      <div className="card">

        <div className="flex items-start justify-between">

          <div>

            <h1 className="text-xl font-bold">
              {project.title}
            </h1>

            <p className="text-sm text-slate-600 mt-2">
              {project.description}
            </p>

            <p className="text-xs text-slate-400 mt-2">
              Budget ₹{project.budget_min}-
              {project.budget_max}
              {" · "}
              Due {project.deadline}
            </p>

          </div>

          <StatusBadge
            status={project.status}
          />

        </div>

      </div>

      {/* ============================================
          SUCCESS MESSAGE
      ============================================ */}

      {message && (
        <div className="text-sm bg-emerald-50 text-emerald-600 px-3 py-2 rounded-lg">
          {message}
        </div>
      )}

      {/* ============================================
          ERROR MESSAGE
      ============================================ */}

      {error && (
        <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      {/* ============================================
          SUBMIT PROPOSAL
      ============================================ */}

      {["Open", "Draft"].includes(
        project.status
      ) && (

        <form
          onSubmit={submitProposal}
          className="card space-y-3"
        >

          <h2 className="font-semibold">
            Submit a Proposal
          </h2>

          <div className="grid grid-cols-2 gap-3">

            {/* Bid Amount */}

            <div>

              <label className="label">
                Bid Amount (₹)
              </label>

              <input
                required
                type="number"
                min="1"
                className="input"
                value={form.bid_amount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bid_amount:
                      e.target.value,
                  })
                }
              />

            </div>

            {/* Estimated Days */}

            <div>

              <label className="label">
                Estimated Days
              </label>

              <input
                required
                type="number"
                min="1"
                className="input"
                value={form.estimated_days}
                onChange={(e) =>
                  setForm({
                    ...form,
                    estimated_days:
                      e.target.value,
                  })
                }
              />

            </div>

          </div>

          {/* Cover Letter */}

          <div>

            <label className="label">
              Cover Letter
            </label>

            <textarea
              required
              rows={4}
              className="input"
              value={form.cover_letter}
              onChange={(e) =>
                setForm({
                  ...form,
                  cover_letter:
                    e.target.value,
                })
              }
            />

          </div>

          <button
            type="submit"
            className="btn-primary"
          >
            Submit Proposal
          </button>

        </form>
      )}

      {/* ============================================
          WORK AREA
      ============================================ */}

      <div className="card space-y-4">

        <h2 className="font-semibold">
          Work Area — Submit a Deliverable
        </h2>

        <p className="text-xs text-slate-400">
          Once hired and a milestone is funded,
          enter the Milestone ID to upload and
          submit your work.
        </p>

        {/* Milestone ID */}

        <div>

          <label className="label">
            Milestone ID
          </label>

          <input
            type="number"
            className="input"
            placeholder="Example: 5"
            value={milestoneId}
            onChange={(e) =>
              setMilestoneId(
                e.target.value
              )
            }
          />

        </div>

        {/* File Upload */}

        <div>

          <label className="label">
            Upload File
          </label>

          <div className="flex items-center gap-3">

            <input
              type="file"
              onChange={(e) => {
                setFile(
                  e.target.files?.[0] || null
                );
                setError("");
                setMessage("");
              }}
              className="text-sm"
            />

            <button
              type="button"
              className="btn-secondary !py-1.5 text-xs"
              onClick={uploadDeliverableFile}
              disabled={uploading}
            >
              {uploading
                ? "Uploading..."
                : "Upload File"}
            </button>

          </div>

          {file && (
            <p className="text-xs text-slate-500 mt-2">
              Selected file: {file.name}
            </p>
          )}

        </div>

        {/* Uploaded File */}

        {uploadedUrl && (

          <div className="text-xs bg-emerald-50 text-emerald-600 p-3 rounded-lg">

            <p className="font-medium">
              File uploaded successfully
            </p>

            <p className="mt-1 break-all">
              {uploadedUrl}
            </p>

          </div>

        )}

        {/* Description */}

        <div>

          <label className="label">
            Description
          </label>

          <textarea
            className="input"
            placeholder="Description of your submission"
            rows={4}
            value={description}
            onChange={(e) =>
              setDescription(
                e.target.value
              )
            }
          />

        </div>

        {/* Submit */}

        <button
          type="button"
          className="btn-primary"
          onClick={submitDeliverable}
          disabled={submitting}
        >
          {submitting
            ? "Submitting..."
            : "Submit Deliverable"}
        </button>

      </div>

      {/* ============================================
          PROJECT CHAT
      ============================================ */}

      <div className="card">

        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            setShowChat((s) => !s)
          }
        >
          {showChat
            ? "Hide Chat"
            : "Open Project Chat"}
        </button>

        {showChat && (
          <div className="mt-4">
            <ChatBox
              projectId={projectId}
            />
          </div>
        )}

      </div>

    </div>
  );
}