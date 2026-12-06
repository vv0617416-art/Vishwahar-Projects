
import { useEffect, useState } from "react";
import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Workflow,
  History,
  RefreshCw,
  LogOut,
  CheckCircle2,
  CircleX,
  Clock3,
  Activity,
  Play,
  AlertCircle,
  GitBranch,
  ListChecks,
  Webhook,
  CalendarClock,
  Users,
} from "lucide-react";

import { toast } from "react-toastify";
import api from "../services/api";
import "../App.css";
import "./Dashboard.css";


function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [stats, setStats] = useState(null);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("");

  // Load current logged-in user role
  useEffect(() => {
    let mounted = true;

    const loadCurrentUser = async () => {
      try {
        const response = await api.get("/auth/me");

        if (mounted) {
          setUserRole(response.data.role || "user");
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          navigate("/login", { replace: true });
        } else if (mounted) {
          toast.error("Unable to load user information.");
        }
      }
    };

    loadCurrentUser();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Load dashboard statistics and recent executions
  const loadDashboard = async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [statsResponse, executionsResponse] =
        await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/dashboard/recent-executions?limit=10"),
        ]);

      setStats(statsResponse.data);
      setExecutions(executionsResponse.data);
    } catch (err) {
      const status = err.response?.status;

      const message =
        status === 401
          ? "Session expired. Please log in again."
          : err.response?.data?.detail ||
            "Unable to load dashboard data.";

      if (status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login", { replace: true });
      } else {
        setError(message);
        toast.error(message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    toast.success("Logged out successfully.");
    navigate("/login", { replace: true });
  };

  // Format date
  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleString();
  };

  // Execution status styling
  const getStatusClass = (status) => {
    const normalized = (status || "").toUpperCase();

    if (normalized === "SUCCESS") return "success";
    if (normalized === "FAILED") return "failed";
    if (normalized === "RUNNING") return "running";

    return "pending";
  };

  // Dashboard statistic cards
  const statCards = stats
    ? [
        {
          label: "Total Workflows",
          value: stats.total_workflows,
          icon: Workflow,
          color: "purple",
        },
        {
          label: "Enabled Workflows",
          value: stats.enabled_workflows,
          icon: Activity,
          color: "green",
        },
        {
          label: "Total Executions",
          value: stats.total_executions,
          icon: Play,
          color: "blue",
        },
        {
          label: "Success Rate",
          value: `${stats.success_rate_percentage}%`,
          icon: CheckCircle2,
          color: "orange",
        },
      ]
    : [];

  // Sidebar navigation
  const navigationItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Workflows",
      path: "/workflows",
      icon: Workflow,
    },
    {
      label: "Execution History",
      path: "/executions",
      icon: History,
    },
    {
      label: "Conditions",
      path: "/conditions",
      icon: GitBranch,
    },
    {
      label: "Actions",
      path: "/actions",
      icon: ListChecks,
    },
    {
      label: "Webhooks",
      path: "/webhooks",
      icon: Webhook,
    },
    {
      label: "Scheduler",
      path: "/scheduler",
      icon: CalendarClock,
    },

    // Show Users Management only to Admin
    ...(userRole === "admin"
      ? [
          {
            label: "Users Management",
            path: "/admin/users",
            icon: Users,
          },
        ]
      : []),
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Workflow size={23} />
          </div>

          <div>
            <h2>FlowPilot</h2>
            <p>Automation platform</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">
            {userRole === "admin" ? "ADMIN WORKSPACE" : "WORKSPACE"}
          </div>

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => navigate(item.path)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-indicator">
            <span className="connection-dot" />
            <span>
              {userRole === "admin"
                ? "Administrator"
                : "API dashboard"}
            </span>
          </div>

          <button
            className="nav-item logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">
              FLOWPILOT WORKSPACE
            </span>
            <h2>Dashboard</h2>
          </div>

          <button
            className="refresh-button"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spin-icon" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                {userRole === "admin"
                  ? "ADMIN OVERVIEW"
                  : "WORKSPACE OVERVIEW"}
              </div>

              <h1>
                {userRole === "admin"
                  ? "Welcome, Admin!"
                  : "Welcome back!"}
              </h1>

              <p>
                {userRole === "admin"
                  ? "Monitor workflows and automation activity across users."
                  : "Monitor your workflows and automation activity."}
              </p>
            </div>
          </section>

          {loading ? (
            <section className="panel loading-panel">
              <RefreshCw size={28} className="spin-icon" />
              <p>Loading dashboard data...</p>
            </section>
          ) : error && !stats ? (
            <section className="panel error-panel">
              <AlertCircle size={30} />
              <h3>Unable to load dashboard</h3>
              <p>{error}</p>

              <button
                className="refresh-button"
                onClick={() => loadDashboard()}
              >
                Try Again
              </button>
            </section>
          ) : (
            <>
              <section className="stats-grid">
                {statCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <article
                      className="stat-card"
                      key={card.label}
                    >
                      <div className={`stat-icon ${card.color}`}>
                        <Icon size={22} />
                      </div>

                      <div className="stat-info">
                        <p>{card.label}</p>
                        <h2>{card.value ?? 0}</h2>
                      </div>
                    </article>
                  );
                })}
              </section>

              <section className="execution-summary-grid">
                <article className="summary-card">
                  <div className="summary-icon success">
                    <CheckCircle2 size={20} />
                  </div>

                  <div>
                    <p>Successful Executions</p>
                    <h3>
                      {stats?.successful_executions ?? 0}
                    </h3>
                  </div>
                </article>

                <article className="summary-card">
                  <div className="summary-icon failed">
                    <CircleX size={20} />
                  </div>

                  <div>
                    <p>Failed Executions</p>
                    <h3>
                      {stats?.failed_executions ?? 0}
                    </h3>
                  </div>
                </article>

                <article className="summary-card">
                  <div className="summary-icon pending">
                    <Clock3 size={20} />
                  </div>

                  <div>
                    <p>Disabled Workflows</p>
                    <h3>
                      {stats?.disabled_workflows ?? 0}
                    </h3>
                  </div>
                </article>
              </section>

              <section className="panel executions-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent Executions</h2>
                    <p>
                      Latest workflow execution activity
                    </p>
                  </div>

                  <span className="record-count">
                    {executions.length} records
                  </span>
                </div>

                {executions.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <History size={27} />
                    </div>

                    <h3>No executions yet</h3>
                    <p>
                      Your workflow executions will appear here
                      when workflows run.
                    </p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="executions-table">
                      <thead>
                        <tr>
                          <th>Execution ID</th>
                          <th>Workflow</th>
                          <th>Status</th>
                          <th>Started At</th>
                        </tr>
                      </thead>

                      <tbody>
                        {executions.map((execution) => (
                          <tr key={execution.id}>
                            <td className="execution-id">
                              #{execution.id}
                            </td>

                            <td>
                              {execution.workflow_name ||
                                `Workflow #${execution.workflow_id}`}
                            </td>

                            <td>
                              <span
                                className={`status-badge ${getStatusClass(
                                  execution.status
                                )}`}
                              >
                                {execution.status}
                              </span>
                            </td>

                            <td className="date-cell">
                              {formatDate(
                                execution.started_at ||
                                  execution.created_at
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        <footer className="dashboard-footer">
          FlowPilot · Workflow Automation and Monitoring
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
