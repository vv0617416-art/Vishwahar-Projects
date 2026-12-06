function PaymentSuccess() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Payment Successful ✅</h1>

      <p>
        Your invoice payment has been completed.
      </p>

      <a href="/invoices">
        Back to Invoices
      </a>
    </div>
  );
}

export default PaymentSuccess;