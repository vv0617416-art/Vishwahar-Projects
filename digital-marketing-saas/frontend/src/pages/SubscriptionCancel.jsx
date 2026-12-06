import { Link } from "react-router-dom";

function SubscriptionCancel() {
  return (
    <div className="content">
      <div className="subscription-card">

        <h1>Payment Cancelled</h1>

        <p>
          Your subscription payment was cancelled.
        </p>

        <p>
          No changes were made to your subscription.
        </p>

        <Link to="/subscription">
          Back to Subscription
        </Link>

      </div>
    </div>
  );
}

export default SubscriptionCancel;