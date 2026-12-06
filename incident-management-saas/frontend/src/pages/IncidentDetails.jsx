

import { useCallback, useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { toast } from "react-toastify";

import {

  ArrowLeft,

  RefreshCw,

  Send,

  UserRound,

  Clock3,
  Paperclip,
  FileText,
  Upload,
} from "lucide-react";

import api from "../api/client";



const STATUSES = [

  "OPEN",

  "ASSIGNED",

  "IN_PROGRESS",

  "PENDING",

  "RESOLVED",

  "CLOSED",

];



const STAFF_ROLES = ["admin", "manager", "support_agent"];

const ASSIGN_ROLES = ["admin", "manager"];



export default function IncidentDetails() {

  const { incidentId } = useParams();



  const [incident, setIncident] = useState(null);

  const [timeline, setTimeline] = useState([]);

  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const [users, setUsers] = useState([]);

  const [status, setStatus] = useState("OPEN");

  const [assigneeId, setAssigneeId] = useState("");

  const [comment, setComment] = useState("");

  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");



  // Read the logged-in user from the existing localStorage setup.

  let user = null;



  try {

    user = JSON.parse(localStorage.getItem("current_user") || "null");

  } catch {

    user = null;

  }



  const role = String(user?.role || "").toLowerCase();

  const canUpdateStatus = STAFF_ROLES.includes(role);

  const canAssignIncident = ASSIGN_ROLES.includes(role);



  const loadAttachments = useCallback(async () => {
    setLoadingAttachments(true);
    try {
      const response = await api.get(`/incidents/${incidentId}/attachments`);
      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : data?.items || data?.attachments || data?.files || [];
      setAttachments(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error(
        "Load incident attachments error:",
        err.response?.status,
        err.response?.data || err.message
      );
      setAttachments([]);
      // Keep the incident page usable even if attachments are unavailable.
    } finally {
      setLoadingAttachments(false);
    }
  }, [incidentId]);

  const loadDetails = useCallback(async () => {

    setLoading(true);

    setError("");



    try {

      const [incidentResult, timelineResult] = await Promise.all([

        api.get(`/incidents/${incidentId}`),

        api.get(`/incidents/${incidentId}/timeline`),

      ]);



      const item = incidentResult.data;

      setIncident(item);

      setStatus(item.status || "OPEN");



      const currentAssigneeId =

        item.assigned_agent_id ?? item.assignee_id ?? "";



      setAssigneeId(

        currentAssigneeId === "" ? "" : String(currentAssigneeId)

      );



      const timelineData = timelineResult.data;



      const history = Array.isArray(timelineData)

        ? timelineData

        : timelineData?.status_history ||

          timelineData?.items ||

          timelineData?.timeline ||

          [];



      const timelineComments = Array.isArray(timelineData?.comments)

        ? timelineData.comments

        : [];



      setTimeline(history);

      setComments(timelineComments);

    } catch (err) {

      console.error(

        "Load incident details error:",

        err.response?.status,

        err.response?.data || err.message

      );



      const detail = err.response?.data?.detail;



      setError(

        typeof detail === "string"

          ? detail

          : "Unable to load incident details."

      );

    } finally {

      setLoading(false);

    }

  }, [incidentId]);



  useEffect(() => {

    loadDetails();

  }, [loadDetails]);

  useEffect(() => {
    loadAttachments();
  }, [loadAttachments]);



  useEffect(() => {

    if (!canAssignIncident) {

      setUsers([]);

      return;

    }



    let active = true;



    async function loadSupportAgents() {

      try {

        const response = await api.get("/users");

        const data = response.data;



        const userList = Array.isArray(data)

          ? data

          : data?.users || data?.items || [];



        if (active) {

          setUsers(

            userList.filter(

              (item) =>

                String(item.role || "").toLowerCase() === "support_agent"

            )

          );

        }

      } catch (err) {

        console.error(

          "Load support agents error:",

          err.response?.status,

          err.response?.data || err.message

        );



        if (active) {

          setUsers([]);

        }

      }

    }



    loadSupportAgents();



    return () => {

      active = false;

    };

  }, [canAssignIncident]);



  async function updateStatus(event) {

    event.preventDefault();



    if (!canUpdateStatus) {

      toast.error("You do not have permission to update status.");

      return;

    }



    setSaving(true);



    try {

      const response = await api.patch(

        `/incidents/${incidentId}/status`,

        {

          status,

          reason: reason.trim() || null,

        }

      );



      toast.success("Incident status updated.");



      setIncident((current) => ({

        ...current,

        ...(response.data || {}),

        status,

      }));



      setReason("");

      await loadDetails();

    } catch (err) {

      console.error(

        "Update incident status error:",

        err.response?.status,

        err.response?.data || err.message

      );



      const detail = err.response?.data?.detail;



      toast.error(

        typeof detail === "string"

          ? detail

          : "Unable to update status."

      );

    } finally {

      setSaving(false);

    }

  }



  async function assignIncident(event) {

    event.preventDefault();



    if (!canAssignIncident) {

      toast.error("You do not have permission to assign incidents.");

      return;

    }



    if (!assigneeId) {

      toast.error("Please select a support agent.");

      return;

    }



    setSaving(true);



    try {

      await api.patch(`/incidents/${incidentId}/assign`, {

        assigned_agent_id: Number(assigneeId),

      });



      toast.success("Incident assigned successfully.");

      await loadDetails();

    } catch (err) {

      console.error(

        "Assign incident error:",

        err.response?.status,

        err.response?.data || err.message

      );



      const detail = err.response?.data?.detail;



      toast.error(

        typeof detail === "string"

          ? detail

          : "Unable to assign incident."

      );

    } finally {

      setSaving(false);

    }

  }



  async function uploadAttachment(event) {
    event.preventDefault();

    if (!selectedFile) {
      toast.error("Please choose a file to upload.");
      return;
    }

    setUploadingAttachment(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      await api.post(`/incidents/${incidentId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Attachment uploaded successfully.");
      setSelectedFile(null);
      const fileInput = document.getElementById("incident-attachment-file");
      if (fileInput) fileInput.value = "";
      await loadAttachments();
    } catch (err) {
      console.error(
        "Upload incident attachment error:",
        err.response?.status,
        err.response?.data || err.message
      );
      const detail = err.response?.data?.detail;
      toast.error(
        typeof detail === "string" ? detail : "Unable to upload attachment."
      );
    } finally {
      setUploadingAttachment(false);
    }
  }

  function getAttachmentName(item) {
    return item.filename || item.file_name || item.original_filename || item.name || `Attachment ${item.id ?? ""}`;
  }

  function getAttachmentUrl(item) {
    const value = item.download_url || item.file_url || item.url || item.path;
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return value;
    const baseUrl = api.defaults.baseURL || "http://127.0.0.1:8000";
    return `${baseUrl.replace(/\/$/, "")}/${String(value).replace(/^\//, "")}`;
  }

  async function addComment(event) {

    event.preventDefault();



    if (!comment.trim()) {

      toast.error("Please enter a comment.");

      return;

    }



    setSaving(true);



    try {

      await api.post(`/incidents/${incidentId}/comments`, {

        content: comment.trim(),

        is_internal: false,

      });



      toast.success("Comment added.");

      setComment("");

      await loadDetails();

    } catch (err) {

      console.error(

        "Add incident comment error:",

        err.response?.status,

        err.response?.data || err.message

      );



      const detail = err.response?.data?.detail;



      toast.error(

        typeof detail === "string"

          ? detail

          : "Unable to add comment."

      );

    } finally {

      setSaving(false);

    }

  }



  if (loading) {

    return <main style={styles.page}>Loading incident details...</main>;

  }



  if (error || !incident) {

    return (

      <main style={styles.page}>

        <Link to="/incidents" style={styles.backLink}>

          <ArrowLeft size={16} />

          Back to incidents

        </Link>



        <p role="alert" style={styles.error}>

          {error || "Incident not found."}

        </p>



        <button onClick={loadDetails} style={styles.button}>

          <RefreshCw size={16} />

          Try again

        </button>

      </main>

    );

  }



  const displayId = incident.id ?? incident.incident_id ?? incidentId;



  return (

    <main style={styles.page}>

      <header style={styles.header}>

        <div>

          <Link to="/incidents" style={styles.backLink}>

            <ArrowLeft size={16} />

            Back to incidents

          </Link>



          <p style={styles.eyebrow}>INCIDENT #{displayId}</p>

          <h1 style={styles.title}>{incident.title}</h1>



          <p style={styles.subtitle}>

            Review incident information and manage its progress.

          </p>

        </div>



        <button

          type="button"

          onClick={loadDetails}

          style={styles.button}

        >

          <RefreshCw size={16} />

          Refresh

        </button>

      </header>



      <section style={styles.grid}>

        <article style={styles.card}>

          <p style={styles.label}>Status</p>

          <strong>{incident.status || "—"}</strong>

        </article>



        <article style={styles.card}>

          <p style={styles.label}>Priority</p>

          <strong>{incident.priority || "—"}</strong>

        </article>



        <article style={styles.card}>

          <p style={styles.label}>Category</p>

          <strong>{incident.category || "—"}</strong>

        </article>



        <article style={styles.card}>

          <p style={styles.label}>Affected service</p>

          <strong>{incident.affected_service || "—"}</strong>

        </article>

      </section>



      <section style={styles.panel}>

        <h2 style={styles.sectionTitle}>Description</h2>



        <p style={styles.description}>

          {incident.description || "No description provided."}

        </p>



        <p style={styles.meta}>

          Reporter ID: {incident.reporter_id ?? "—"}

          <span style={styles.separator}>•</span>

          Assigned Agent ID:{" "}

          {incident.assigned_agent_id ??

            incident.assignee_id ??

            "Unassigned"}

          <span style={styles.separator}>•</span>

          Assigned Team ID: {incident.assigned_team_id ?? "—"}

        </p>

      </section>



      {/* Only Admin, Manager and Support Agent can update status. */}

      {canUpdateStatus && (

        <section style={styles.gridTwo}>

          <article style={styles.panel}>

            <h2 style={styles.sectionTitle}>Update Status</h2>



            <form onSubmit={updateStatus} style={styles.form}>

              <label htmlFor="status" style={styles.label}>

                New status

              </label>



              <select

                id="status"

                value={status}

                onChange={(event) => setStatus(event.target.value)}

                style={styles.input}

              >

                {STATUSES.map((item) => (

                  <option key={item} value={item}>

                    {item.replaceAll("_", " ")}

                  </option>

                ))}

              </select>



              <label htmlFor="reason" style={styles.label}>

                Reason (optional)

              </label>



              <textarea

                id="reason"

                value={reason}

                onChange={(event) => setReason(event.target.value)}

                rows={3}

                placeholder="Explain the status change"

                style={styles.input}

              />



              <button

                disabled={saving}

                type="submit"

                style={styles.primaryButton}

              >

                {saving ? "Saving..." : "Update Status"}

              </button>

            </form>

          </article>



          {/* Only Admin and Manager can assign incidents. */}

          {canAssignIncident && (

            <article style={styles.panel}>

              <h2 style={styles.sectionTitle}>Assign Incident</h2>



              <form onSubmit={assignIncident} style={styles.form}>

                <label htmlFor="assignee" style={styles.label}>

                  Support Agent

                </label>



                <select

                  id="assignee"

                  value={assigneeId}

                  onChange={(event) =>

                    setAssigneeId(event.target.value)

                  }

                  style={styles.input}

                >

                  <option value="">Select support agent</option>



                  {users.map((item) => (

                    <option key={item.id} value={item.id}>

                      {item.full_name ||

                        item.name ||

                        item.email ||

                        `User ${item.id}`}

                      {item.email ? ` — ${item.email}` : ""}

                    </option>

                  ))}

                </select>



                {users.length === 0 && (

                  <p style={styles.helper}>

                    No support agents loaded. Check the /users API

                    response and your current role.

                  </p>

                )}



                <p style={styles.helper}>

                  Only users with the support_agent role are shown.

                </p>



                <button

                  disabled={saving || !assigneeId}

                  type="submit"

                  style={styles.primaryButton}

                >

                  <UserRound size={16} />

                  {saving ? "Assigning..." : "Assign Incident"}

                </button>

              </form>

            </article>

          )}

        </section>

      )}



      <section style={styles.panel}>
        <h2 style={styles.sectionTitle}>
          <Paperclip size={18} />
          Incident Attachments
        </h2>

        <form onSubmit={uploadAttachment} style={styles.form}>
          <label htmlFor="incident-attachment-file" style={styles.label}>
            Choose a file
          </label>
          <input
            id="incident-attachment-file"
            type="file"
            onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            style={styles.input}
          />
          {selectedFile && (
            <p style={styles.helper}>
              Selected: {selectedFile.name} ({Math.max(1, Math.round(selectedFile.size / 1024))} KB)
            </p>
          )}
          <button
            type="submit"
            disabled={uploadingAttachment || !selectedFile}
            style={styles.primaryButton}
          >
            <Upload size={16} />
            {uploadingAttachment ? "Uploading..." : "Upload Attachment"}
          </button>
        </form>

        <div style={{ marginTop: "20px" }}>
          <h3 style={{ ...styles.sectionTitle, fontSize: "14px" }}>
            Uploaded files
          </h3>
          {loadingAttachments ? (
            <p style={styles.empty}>Loading attachments...</p>
          ) : attachments.length === 0 ? (
            <p style={styles.empty}>No attachments uploaded yet.</p>
          ) : (
            attachments.map((item, index) => {
              const attachmentUrl = getAttachmentUrl(item);
              return (
                <article key={item.id ?? item.filename ?? index} style={styles.activity}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <FileText size={18} />
                    <strong style={{ overflowWrap: "anywhere" }}>{getAttachmentName(item)}</strong>
                    {attachmentUrl && (
                      <a href={attachmentUrl} target="_blank" rel="noreferrer" style={styles.backLink}>
                        Open file
                      </a>
                    )}
                  </div>
                  <p style={styles.meta}>
                    {item.created_at ? new Date(item.created_at).toLocaleString() : ""}
                    {item.content_type || item.mime_type ? ` • ${item.content_type || item.mime_type}` : ""}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Comments remain visible to Reporter and staff. */}
      <section style={styles.panel}>
        <h2 style={styles.sectionTitle}>Add Comment</h2>



        <form onSubmit={addComment} style={styles.form}>

          <textarea

            value={comment}

            onChange={(event) => setComment(event.target.value)}

            rows={3}

            placeholder="Write an investigation update or comment..."

            required

            style={styles.input}

          />



          <div>

            <button

              type="submit"

              disabled={saving || !comment.trim()}

              style={styles.primaryButton}

            >

              <Send size={16} />

              {saving ? "Saving..." : "Add Comment"}

            </button>

          </div>

        </form>

      </section>



      <section style={styles.panel}>

        <h2 style={styles.sectionTitle}>Comments</h2>



        {comments.length === 0 ? (

          <p style={styles.empty}>No comments yet.</p>

        ) : (

          comments.map((item, index) => (

            <article

              key={item.id ?? index}

              style={styles.activity}

            >

              <p style={styles.description}>

                {item.content ||

                  item.comment ||

                  item.message ||

                  "Comment"}

              </p>



              <p style={styles.meta}>

                {item.user_name ||

                  item.author ||

                  item.user_id ||

                  "User"}

                {item.created_at

                  ? ` • ${new Date(item.created_at).toLocaleString()}`

                  : ""}

              </p>

            </article>

          ))

        )}

      </section>



      <section style={styles.panel}>

        <h2 style={styles.sectionTitle}>

          <Clock3 size={18} />

          Timeline

        </h2>



        {timeline.length === 0 ? (

          <p style={styles.empty}>No timeline events found.</p>

        ) : (

          timeline.map((item, index) => (

            <article

              key={item.id ?? index}

              style={styles.activity}

            >

              <strong>

                {item.action ||

                  item.event_type ||

                  `${item.old_status || ""} → ${

                    item.new_status || item.status || "Incident event"

                  }`}

              </strong>



              <p style={styles.description}>

                {item.description ||

                  item.details ||

                  item.reason ||

                  ""}

              </p>



              <p style={styles.meta}>

                {item.created_at || item.changed_at

                  ? new Date(

                      item.created_at || item.changed_at

                    ).toLocaleString()

                  : ""}

              </p>

            </article>

          ))

        )}

      </section>

    </main>

  );

}



const styles = {

  page: {

    minHeight: "100vh",

    padding: "32px",

    background: "#f8fafc",

    color: "#0f172a",

    fontFamily: "Inter, Arial, sans-serif",

    boxSizing: "border-box",

  },

  header: {

    display: "flex",

    justifyContent: "space-between",

    alignItems: "flex-start",

    flexWrap: "wrap",

    gap: "18px",

    marginBottom: "24px",

  },

  backLink: {

    display: "inline-flex",

    alignItems: "center",

    gap: "7px",

    color: "#475569",

    textDecoration: "none",

    fontSize: "13px",

    marginBottom: "16px",

  },

  eyebrow: {

    margin: "0 0 8px",

    color: "#2563eb",

    fontSize: "11px",

    fontWeight: 800,

    letterSpacing: "1.3px",

  },

  title: {

    margin: 0,

    fontSize: "28px",

    fontWeight: 800,

  },

  subtitle: {

    color: "#64748b",

    fontSize: "13px",

    marginTop: "8px",

  },

  button: {

    display: "inline-flex",

    alignItems: "center",

    gap: "8px",

    padding: "10px 13px",

    border: "1px solid #cbd5e1",

    borderRadius: "8px",

    background: "#fff",

    cursor: "pointer",

  },

  grid: {

    display: "grid",

    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",

    gap: "14px",

    marginBottom: "18px",

  },

  card: {

    padding: "18px",

    background: "#fff",

    border: "1px solid #e2e8f0",

    borderRadius: "10px",

  },

  label: {

    display: "block",

    margin: "0 0 9px",

    color: "#64748b",

    fontSize: "12px",

    fontWeight: 600,

  },

  panel: {

    marginBottom: "18px",

    padding: "22px",

    background: "#fff",

    border: "1px solid #e2e8f0",

    borderRadius: "12px",

  },

  sectionTitle: {

    display: "flex",

    alignItems: "center",

    gap: "8px",

    margin: "0 0 18px",

    fontSize: "17px",

    fontWeight: 750,

  },

  description: {

    color: "#334155",

    fontSize: "14px",

    lineHeight: 1.7,

    whiteSpace: "pre-wrap",

    overflowWrap: "anywhere",

  },

  meta: {

    color: "#64748b",

    fontSize: "12px",

    marginTop: "10px",

  },

  separator: {

    margin: "0 8px",

  },

  gridTwo: {

    display: "grid",

    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",

    gap: "18px",

  },

  form: {

    display: "flex",

    flexDirection: "column",

    gap: "12px",

  },

  input: {

    width: "100%",

    boxSizing: "border-box",

    padding: "11px 12px",

    border: "1px solid #cbd5e1",

    borderRadius: "8px",

    fontSize: "13px",

    fontFamily: "inherit",

    background: "#fff",

  },

  helper: {

    color: "#64748b",

    fontSize: "12px",

    lineHeight: 1.5,

  },

  primaryButton: {

    display: "inline-flex",

    alignItems: "center",

    justifyContent: "center",

    gap: "8px",

    padding: "11px 14px",

    border: "none",

    borderRadius: "8px",

    background: "#2563eb",

    color: "#fff",

    fontSize: "13px",

    fontWeight: 700,

    cursor: "pointer",

    alignSelf: "flex-start",

  },

  activity: {

    padding: "14px 0",

    borderBottom: "1px solid #f1f5f9",

  },

  empty: {

    color: "#64748b",

    fontSize: "13px",

    padding: "10px 0",

  },

  error: {

    padding: "14px",

    marginTop: "16px",

    background: "#fef2f2",

    color: "#b91c1c",

    borderRadius: "8px",

  },

};
