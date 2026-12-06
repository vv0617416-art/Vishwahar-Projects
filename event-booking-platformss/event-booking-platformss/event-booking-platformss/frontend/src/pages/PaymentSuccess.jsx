import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function PaymentSuccess() {
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(() => setShow(true), 100); }, []);

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
      <div className="card" style={{
        padding: "52px 44px", textAlign: "center", maxWidth: "460px", width: "100%",
        opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.5s ease",
      }}>
        <div style={{
          width: "76px", height: "76px", borderRadius: "50%",
          background: "var(--green-bg)", border: "2px solid #bbf7d0",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 22px", fontSize: "34px",
        }}>✅</div>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: "26px", fontWeight: "800", color: "var(--green)", marginBottom: "10px" }}>
          Payment Successful!
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "15px", lineHeight: "1.6", marginBottom: "28px" }}>
          Your booking is confirmed. Check your bookings to view and download your ticket.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <Link to="/my-bookings"><button className="btn btn-success btn-lg">View My Bookings</button></Link>
          <Link to="/events"><button className="btn btn-secondary">Browse More Events</button></Link>
        </div>
      </div>
    </div>
  );
}
