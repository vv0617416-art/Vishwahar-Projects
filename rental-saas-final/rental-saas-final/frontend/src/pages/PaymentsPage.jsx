import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function PaymentsPage() {
  const { token } = useAuth();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [leaseId, setLeaseId] = useState("");
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("");

  const loadPayments = async () => {
    try {
      const data = await apiFetch("/payments/me", { token });
      setPayments(data);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/payments/", {
        method: "POST",
        token,
        body: {
          lease_id: parseInt(leaseId),
          amount: parseInt(amount),
        },
      });
      setLeaseId(""); setAmount("");
      setShowForm(false);
      loadPayments();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      <div className="header-row">
        <div>
          <div className="page-title">Payments</div>
          <div className="page-sub">Your rent payment history</div>
        </div>
        <button className="btn btn-blue" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "💳 Make Payment"}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3>Pay Rent</h3>
          {msg && <div className="msg msg-error">{msg}</div>}
          <form onSubmit={handlePay}>
            <div className="form-row">
              <div className="form-group">
                <label>Lease ID</label>
                <input
                  type="number"
                  value={leaseId}
                  onChange={(e) => setLeaseId(e.target.value)}
                  placeholder="Your lease ID"
                  required
                />
              </div>
              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  required
                />
              </div>
            </div>
            <p className="note">🔒 Payments are processed via Stripe</p>
            <br />
            <button className="btn btn-green" type="submit">Pay Now</button>
          </form>
        </div>
      )}

      {msg && !showForm && <div className="msg msg-error" style={{ marginBottom: 12 }}>{msg}</div>}

      {loading ? (
        <div className="loading">Loading payments...</div>
      ) : payments.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">💳</span>
          No payment history yet.
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Lease ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>#{p.lease_id}</td>
                    <td>₹{p.amount.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${p.status === "success" ? "badge-green" : "badge-yellow"}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="total-row">
            <span>Total Paid</span>
            <strong>₹{total.toLocaleString()}</strong>
          </div>
        </>
      )}
    </div>
  );
}
