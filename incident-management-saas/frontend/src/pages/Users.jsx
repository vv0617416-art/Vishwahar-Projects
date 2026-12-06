import { useCallback, useEffect, useState } from "react";

import { Search, RefreshCw, Users, ShieldCheck, Plus, X } from "lucide-react";

import { toast } from "react-toastify";

import api from "../api/client";

import { useAuth } from "../context/AuthContext";



const emptyForm = {

  full_name: "",

  email: "",

  password: "",

  role: "reporter",

  team_id: "",

};



export default function UsersPage() {

  const { user } = useAuth();

  const isAdmin = user?.role === "admin";



  const [users, setUsers] = useState([]);

  const [teams, setTeams] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState(emptyForm);



  const fetchUsers = useCallback(async () => {

    setLoading(true);

    setError("");



    try {

      const response = await api.get("/users", {

        params: { page: 1, limit: 100 },

      });



      const data = response.data;

      setUsers(Array.isArray(data) ? data : data?.items ?? data?.users ?? []);

    } catch (err) {

      setError(err.response?.data?.detail || "Unable to load users.");

    } finally {

      setLoading(false);

    }

  }, []);



  const fetchTeams = useCallback(async () => {

    try {

      const response = await api.get("/teams");

      setTeams(Array.isArray(response.data) ? response.data : []);

    } catch (err) {

      console.error("Unable to load teams:", err.response?.data || err.message);

    }

  }, []);



  useEffect(() => {

    fetchUsers();

    fetchTeams();

  }, [fetchUsers, fetchTeams]);



  const filteredUsers = users.filter((item) => {

    const term = search.toLowerCase().trim();

    return [

      item.full_name,

      item.name,

      item.email,

      item.role,

      item.team_name,

      item.team?.name,

    ]

      .filter(Boolean)

      .some((value) => String(value).toLowerCase().includes(term));

  });



  const handleCreate = async (event) => {

    event.preventDefault();

    setSaving(true);



    try {

      const payload = {

        full_name: form.full_name.trim(),

        email: form.email.trim(),

        password: form.password,

        role: form.role,

        team_id: form.team_id ? Number(form.team_id) : null,

      };



      await api.post("/users", payload);



      toast.success("User created successfully.");

      setForm(emptyForm);

      setShowForm(false);

      await fetchUsers();

    } catch (err) {

      const detail = err.response?.data?.detail;

      toast.error(

        typeof detail === "string" ? detail : "Unable to create user."

      );

    } finally {

      setSaving(false);

    }

  };



  return (

    <main style={styles.page}>

      <header style={styles.header}>

        <div>

          <p style={styles.eyebrow}>WORKSPACE</p>

          <h1 style={styles.title}>User Management</h1>

          <p style={styles.subtitle}>View and manage registered users and roles.</p>

        </div>



        <div style={styles.actions}>

          <button style={styles.button} onClick={fetchUsers} disabled={loading}>

            <RefreshCw size={16} /> Refresh

          </button>

          {isAdmin && (

            <button

              style={styles.primaryButton}

              onClick={() => setShowForm((value) => !value)}

            >

              {showForm ? <X size={17} /> : <Plus size={17} />}

              {showForm ? "Cancel" : "Create User"}

            </button>

          )}

        </div>

      </header>



      {showForm && isAdmin && (

        <form style={styles.form} onSubmit={handleCreate}>

          <h2 style={styles.formTitle}>Create New User</h2>



          <div style={styles.formGrid}>

            <label style={styles.label}>

              Full Name \*

              <input

                style={styles.input}

                required

                minLength={2}

                value={form.full_name}

                onChange={(e) => setForm({ ...form, full_name: e.target.value })}

                placeholder="Enter full name"

              />

            </label>



            <label style={styles.label}>

              Email \*

              <input

                style={styles.input}

                type="email"

                required

                value={form.email}

                onChange={(e) => setForm({ ...form, email: e.target.value })}

                placeholder="user@example.com"

              />

            </label>



            <label style={styles.label}>

              Password \*

              <input

                style={styles.input}

                type="password"

                required

                minLength={6}

                value={form.password}

                onChange={(e) => setForm({ ...form, password: e.target.value })}

                placeholder="Create a password"

              />

            </label>



            <label style={styles.label}>

              Role \*

              <select

                style={styles.input}

                value={form.role}

                onChange={(e) => setForm({ ...form, role: e.target.value })}

              >

                <option value="reporter">Reporter</option>

                <option value="support_agent">Support Agent</option>

                <option value="manager">Manager</option>

                <option value="admin">Admin</option>

              </select>

            </label>



            <label style={styles.label}>

              Team

              <select

                style={styles.input}

                value={form.team_id}

                onChange={(e) => setForm({ ...form, team_id: e.target.value })}

              >

                <option value="">No team</option>

                {teams.map((team) => (

                  <option key={team.id} value={team.id}>

                    {team.name}

                  </option>

                ))}

              </select>

            </label>

          </div>



          <button type="submit" style={styles.primaryButton} disabled={saving}>

            {saving ? "Creating..." : "Create User"}

          </button>

        </form>

      )}



      <section style={styles.statsGrid}>

        <div style={styles.statCard}>

          <div style={styles.iconBox}><Users size={21} /></div>

          <div>

            <p style={styles.muted}>Total Users</p>

            <h2 style={styles.statValue}>{users.length}</h2>

          </div>

        </div>



        <div style={styles.statCard}>

          <div style={{ ...styles.iconBox, background: "#ede9fe", color: "#6d28d9" }}>

            <ShieldCheck size={21} />

          </div>

          <div>

            <p style={styles.muted}>Administrators</p>

            <h2 style={styles.statValue}>

              {users.filter((item) => item.role === "admin").length}

            </h2>

          </div>

        </div>

      </section>



      <section style={styles.panel}>

        <div style={styles.toolbar}>

          <div>

            <h2 style={styles.panelTitle}>All Users</h2>

            <p style={styles.muted}>{filteredUsers.length} user(s) found</p>

          </div>



          <div style={styles.searchBox}>

            <Search size={17} />

            <input

              style={styles.searchInput}

              placeholder="Search users..."

              value={search}

              onChange={(e) => setSearch(e.target.value)}

            />

          </div>

        </div>



        {loading ? (

          <p style={styles.message}>Loading users...</p>

        ) : error ? (

          <div style={styles.error}>

            {error}

            <button style={styles.button} onClick={fetchUsers}>Retry</button>

          </div>

        ) : filteredUsers.length === 0 ? (

          <p style={styles.message}>No users found.</p>

        ) : (

          <div style={styles.tableWrap}>

            <table style={styles.table}>

              <thead>

                <tr>

                  <th style={styles.th}>USER</th>

                  <th style={styles.th}>ROLE</th>

                  <th style={styles.th}>TEAM</th>

                  <th style={styles.th}>USER ID</th>

                </tr>

              </thead>

              <tbody>

                {filteredUsers.map((item) => (

                  <tr key={item.id}>

                    <td style={styles.td}>

                      <strong>{item.full_name || item.name || "Unnamed User"}</strong>

                      <div style={styles.email}>{item.email}</div>

                    </td>

                    <td style={styles.td}>

                      <span style={styles.badge}>

                        {String(item.role || "user").replaceAll("_", " ")}

                      </span>

                    </td>

                    <td style={styles.td}>

                      {item.team_name || item.team?.name || item.team_id || "—"}

                    </td>

                    <td style={styles.td}>#{item.id}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </main>

  );

}



const styles = {

  page: { padding: 30, maxWidth: 1500, margin: "0 auto", color: "#0f172a" },

  header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 26 },

  eyebrow: { color: "#2563eb", fontSize: 11, fontWeight: 800, letterSpacing: 1.4, margin: "0 0 8px" },

  title: { margin: 0, fontSize: 28, fontWeight: 800 },

  subtitle: { color: "#64748b", fontSize: 13, marginTop: 8 },

  actions: { display: "flex", gap: 10, flexWrap: "wrap" },

  button: { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 14px", border: "1px solid #dbe3ee", borderRadius: 8, background: "#fff", cursor: "pointer" },

  primaryButton: { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 15px", border: 0, borderRadius: 8, background: "#2563eb", color: "#fff", cursor: "pointer", fontWeight: 700 },

  form: { padding: 24, marginBottom: 24, background: "#fff", border: "1px solid #dbe3ee", borderRadius: 12 },

  formTitle: { margin: "0 0 20px", fontSize: 18 },

  formGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 20 },

  label: { display: "flex", flexDirection: "column", gap: 8, color: "#475569", fontSize: 12, fontWeight: 600 },

  input: { width: "100%", minWidth: 0, padding: "11px 12px", border: "1px solid #cbd5e1", borderRadius: 8, background: "#fff", color: "#0f172a" },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 },

  statCard: { display: "flex", alignItems: "center", gap: 15, padding: 22, border: "1px solid #e2e8f0", borderRadius: 12, background: "#fff" },

  iconBox: { display: "grid", placeItems: "center", width: 46, height: 46, borderRadius: 10, background: "#dbeafe", color: "#1d4ed8" },

  muted: { margin: "5px 0 0", color: "#64748b", fontSize: 12 },

  statValue: { margin: "7px 0 0", fontSize: 24 },

  panel: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" },

  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", padding: 22, borderBottom: "1px solid #e2e8f0" },

  panelTitle: { margin: 0, fontSize: 16 },

  searchBox: { display: "flex", alignItems: "center", gap: 9, width: "min(100%, 300px)", padding: "10px 12px", border: "1px solid #dbe3ee", borderRadius: 8, color: "#64748b" },

  searchInput: { width: "100%", border: 0, outline: "none", fontSize: 13 },

  tableWrap: { overflowX: "auto" },

  table: { width: "100%", borderCollapse: "collapse", textAlign: "left" },

  th: { padding: "14px 20px", background: "#f8fafc", color: "#64748b", fontSize: 10, letterSpacing: 0.8, whiteSpace: "nowrap" },

  td: { padding: "16px 20px", borderTop: "1px solid #f1f5f9", fontSize: 12, color: "#475569" },

  email: { marginTop: 5, color: "#64748b", fontSize: 11 },

  badge: { display: "inline-block", padding: "5px 9px", borderRadius: 20, background: "#f1f5f9", color: "#334155", fontSize: 11, textTransform: "capitalize" },

  message: { padding: 35, textAlign: "center", color: "#64748b" },

  error: { padding: 24, color: "#b91c1c", fontSize: 13 },

};
