

import { useCallback, useEffect, useState } from "react";

import { UsersRound, Plus, RefreshCw, Search, X } from "lucide-react";

import { ToastContainer, toast } from "react-toastify";

import api from "../api/client";

import { useAuth } from "../context/AuthContext";



export default function Teams() {

  const { user } = useAuth();

  const isAdmin = user?.role === "admin";



  const [teams, setTeams] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({ name: "", description: "" });



  const fetchTeams = useCallback(async () => {

    setLoading(true);

    setError("");



    try {

      const response = await api.get("/teams");

      setTeams(Array.isArray(response.data) ? response.data : []);

    } catch (err) {

      setError(

        err.response?.data?.detail || "Unable to load teams."

      );

    } finally {

      setLoading(false);

    }

  }, []);



  useEffect(() => {

    fetchTeams();

  }, [fetchTeams]);



  const filteredTeams = teams.filter((team) => {

    const term = search.toLowerCase().trim();



    return [team.name, team.description]

      .filter(Boolean)

      .some((value) => String(value).toLowerCase().includes(term));

  });



  const handleCreate = async (event) => {

    event.preventDefault();



    if (!isAdmin) {

      toast.error("Only administrators can create teams.");

      return;

    }



    setSaving(true);



    try {

      // Backend POST /teams accepts query parameters.

      await api.post("/teams", null, {

        params: {

          name: form.name.trim(),

          description: form.description.trim() || undefined,

        },

      });



      toast.success("Team created successfully.");

      setForm({ name: "", description: "" });

      setShowForm(false);

      await fetchTeams();

    } catch (err) {

      const detail = err.response?.data?.detail;

      toast.error(

        typeof detail === "string" ? detail : "Unable to create team."

      );

    } finally {

      setSaving(false);

    }

  };



  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />

      <main style={styles.page}>

      <header style={styles.header}>

        <div>

          <p style={styles.eyebrow}>ORGANIZATION</p>

          <h1 style={styles.title}>Team Management</h1>

          <p style={styles.subtitle}>

            View and manage teams in your incident management workspace.

          </p>

        </div>



        <div style={styles.actions}>

          <button

            type="button"

            style={styles.secondaryButton}

            onClick={fetchTeams}

            disabled={loading}

          >

            <RefreshCw size={16} />

            Refresh

          </button>



          {isAdmin && (

            <button

              type="button"

              style={styles.primaryButton}

              onClick={() => setShowForm((value) => !value)}

            >

              {showForm ? <X size={17} /> : <Plus size={17} />}

              {showForm ? "Cancel" : "Create Team"}

            </button>

          )}

        </div>

      </header>



      {showForm && isAdmin && (

        <form onSubmit={handleCreate} style={styles.form}>

          <h2 style={styles.formTitle}>Create New Team</h2>



          <div style={styles.formGrid}>

            <label style={styles.label}>

              Team Name *

              <input

                style={styles.input}

                required

                minLength={2}

                maxLength={100}

                value={form.name}

                placeholder="e.g. Technical Support"

                onChange={(event) =>

                  setForm({ ...form, name: event.target.value })

                }

              />

            </label>



            <label style={styles.label}>

              Description

              <input

                style={styles.input}

                maxLength={500}

                value={form.description}

                placeholder="Describe this team's responsibilities"

                onChange={(event) =>

                  setForm({ ...form, description: event.target.value })

                }

              />

            </label>

          </div>



          <button

            type="submit"

            style={styles.primaryButton}

            disabled={saving}

          >

            {saving ? "Creating..." : "Create Team"}

          </button>

        </form>

      )}



      <section style={styles.stats}>

        <div style={styles.statIcon}>

          <UsersRound size={22} />

        </div>

        <div>

          <p style={styles.muted}>Total Teams</p>

          <h2 style={styles.count}>{teams.length}</h2>

        </div>

      </section>



      <section style={styles.panel}>

        <div style={styles.toolbar}>

          <div>

            <h2 style={styles.panelTitle}>All Teams</h2>

            <p style={styles.muted}>{filteredTeams.length} team(s) found</p>

          </div>



          <div style={styles.searchBox}>

            <Search size={17} />

            <input

              style={styles.searchInput}

              value={search}

              onChange={(event) => setSearch(event.target.value)}

              placeholder="Search teams..."

            />

          </div>

        </div>



        {loading ? (

          <p style={styles.message}>Loading teams...</p>

        ) : error ? (

          <div style={styles.error}>

            <p>{error}</p>

            <button style={styles.secondaryButton} onClick={fetchTeams}>

              Retry

            </button>

          </div>

        ) : filteredTeams.length === 0 ? (

          <p style={styles.message}>No teams found.</p>

        ) : (

          <div style={styles.tableWrap}>

            <table style={styles.table}>

              <thead>

                <tr>

                  <th style={styles.th}>TEAM</th>

                  <th style={styles.th}>DESCRIPTION</th>

                  <th style={styles.th}>TEAM ID</th>

                </tr>

              </thead>



              <tbody>

                {filteredTeams.map((team) => (

                  <tr key={team.id}>

                    <td style={styles.td}>

                      <div style={styles.teamCell}>

                        <span style={styles.teamIcon}>

                          <UsersRound size={18} />

                        </span>

                        <strong>{team.name}</strong>

                      </div>

                    </td>

                    <td style={styles.td}>

                      {team.description || "—"}

                    </td>

                    <td style={styles.td}>#{team.id}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      </main>
    </>
  );

}



const styles = {

  page: {

    padding: 30,

    maxWidth: 1500,

    margin: "0 auto",

    color: "#0f172a",

  },

  header: {

    display: "flex",

    justifyContent: "space-between",

    alignItems: "center",

    gap: 16,

    flexWrap: "wrap",

    marginBottom: 26,

  },

  eyebrow: {

    color: "#2563eb",

    fontSize: 11,

    fontWeight: 800,

    letterSpacing: 1.3,

    margin: "0 0 8px",

  },

  title: { margin: 0, fontSize: 28, fontWeight: 800 },

  subtitle: { color: "#64748b", fontSize: 13, marginTop: 8 },

  actions: { display: "flex", flexWrap: "wrap", gap: 10 },

  secondaryButton: {

    display: "inline-flex",

    alignItems: "center",

    justifyContent: "center",

    gap: 8,

    padding: "10px 14px",

    border: "1px solid #dbe3ee",

    borderRadius: 8,

    background: "#fff",

    cursor: "pointer",

  },

  primaryButton: {

    display: "inline-flex",

    alignItems: "center",

    justifyContent: "center",

    gap: 8,

    padding: "11px 15px",

    border: 0,

    borderRadius: 8,

    background: "#2563eb",

    color: "#fff",

    fontWeight: 700,

    cursor: "pointer",

  },

  form: {

    padding: 24,

    marginBottom: 24,

    border: "1px solid #dbe3ee",

    borderRadius: 12,

    background: "#fff",

  },

  formTitle: { margin: "0 0 20px", fontSize: 18 },

  formGrid: {

    display: "grid",

    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",

    gap: 16,

    marginBottom: 20,

  },

  label: {

    display: "flex",

    flexDirection: "column",

    gap: 8,

    fontSize: 12,

    fontWeight: 600,

    color: "#475569",

  },

  input: {

    width: "100%",

    boxSizing: "border-box",

    padding: "11px 12px",

    border: "1px solid #cbd5e1",

    borderRadius: 8,

    background: "#fff",

    color: "#0f172a",

  },

  stats: {

    display: "flex",

    alignItems: "center",

    gap: 15,

    padding: 22,

    marginBottom: 24,

    width: "min(100%, 300px)",

    boxSizing: "border-box",

    border: "1px solid #e2e8f0",

    borderRadius: 12,

    background: "#fff",

  },

  statIcon: {

    display: "grid",

    placeItems: "center",

    width: 46,

    height: 46,

    borderRadius: 10,

    background: "#dbeafe",

    color: "#2563eb",

  },

  muted: { margin: "5px 0 0", color: "#64748b", fontSize: 12 },

  count: { margin: "7px 0 0", fontSize: 24 },

  panel: {

    border: "1px solid #e2e8f0",

    borderRadius: 12,

    background: "#fff",

    overflow: "hidden",

  },

  toolbar: {

    display: "flex",

    justifyContent: "space-between",

    alignItems: "center",

    gap: 16,

    flexWrap: "wrap",

    padding: 22,

    borderBottom: "1px solid #e2e8f0",

  },

  panelTitle: { margin: 0, fontSize: 16 },

  searchBox: {

    display: "flex",

    alignItems: "center",

    gap: 9,

    width: "min(100%, 300px)",

    boxSizing: "border-box",

    padding: "10px 12px",

    border: "1px solid #dbe3ee",

    borderRadius: 8,

    color: "#64748b",

  },

  searchInput: { width: "100%", border: 0, outline: "none", fontSize: 13 },

  tableWrap: { overflowX: "auto" },

  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },

  th: {

    padding: "14px 20px",

    background: "#f8fafc",

    color: "#64748b",

    fontSize: 10,

    letterSpacing: 0.8,

    whiteSpace: "nowrap",

  },

  td: {

    padding: "16px 20px",

    borderTop: "1px solid #f1f5f9",

    fontSize: 12,

    color: "#475569",

  },

  teamCell: { display: "flex", alignItems: "center", gap: 12 },

  teamIcon: {

    display: "grid",

    placeItems: "center",

    width: 40,

    height: 40,

    borderRadius: 9,

    background: "#eff6ff",

    color: "#2563eb",

  },

  message: { padding: 35, textAlign: "center", color: "#64748b" },

  error: { padding: 24, color: "#b91c1c", fontSize: 13 },

};
