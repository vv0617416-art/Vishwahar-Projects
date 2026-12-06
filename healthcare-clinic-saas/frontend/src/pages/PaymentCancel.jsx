function PaymentCancel() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Payment Cancelled ❌</h1>

      <p>
        Payment was not completed.
      </p>

      <a href="/invoices">
        Back to Invoices
      </a>
    </div>
  );
}

export default PaymentCancel;