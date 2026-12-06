import { useEffect, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import api from "../api/axios.js";
import { getStripe } from "../api/stripe.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import Badge from "../components/Badge.jsx";
import StripeCheckoutForm from "../components/StripeCheckoutForm.jsx";

const stripePromise = getStripe();

export default function Payments() {
  const { user } = useAuth();
  const { show } = useToast();
  const [payments, setPayments] = useState([]);
  const [ownMemberships, setOwnMemberships] = useState([]);
  const [ownMemberId, setOwnMemberId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ membership_id: "", amount: "" });
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState("form");
  const [clientSecret, setClientSecret] = useState(null);
  const [pendingAmount, setPendingAmount] = useState(null);

  const isMember = user?.role === "member";

  function load() {
    setLoading(true);
    const calls = [api.get("/payments/")];
    if (isMember) calls.push(api.get("/members/"), api.get("/memberships/"));
    Promise.all(calls)
      .then(([p, m, ms]) => {
        setPayments(p.data);
        if (m) {
          const mine = m.data.find((x) => x.user_id === user.id);
          setOwnMemberId(mine ? mine.id : null);
          if (ms && mine) {
            setOwnMemberships(ms.data.filter((x) => x.member_id === mine.id));
          }
        }
      })
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!ownMemberId) {
      show("Your member profile isn't linked yet. Contact your studio admin.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await api.post("/payments/create", {
        member_id: ownMemberId,
        membership_id: form.membership_id ? Number(form.membership_id) : null,
        amount: Number(form.amount),
      });
      if (!res.data.client_secret) {
        show("Payment intent created, but no client secret returned — check backend.", "error");
        return;
      }
      setPendingAmount(form.amount);
      setClientSecret(res.data.client_secret);
      setStep("checkout");
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  function resetModal() {
    setModalOpen(false);
    setStep("form");
    setClientSecret(null);
    setForm({ membership_id: "", amount: "" });
  }

  function handlePaymentSuccess() {
    show("Payment successful — your studio will confirm it shortly.");
    resetModal();
    load();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink2">
          {payments.length} payment{payments.length !== 1 ? "s" : ""}
        </p>
        {isMember && (
          <button className="btn btn-accent" onClick={() => setModalOpen(true)}>
            + Make Payment
          </button>
        )}
      </div>

      {payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          hint={isMember ? "Pay for your membership to activate it." : "Payments made by members will appear here."}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink2 text-[0.65rem] uppercase tracking-widest font-mono">
                <th className="p-4">Member</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Stripe ID</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className="p-4 font-semibold text-ink">Member #{p.member_id}</td>
                  <td className="p-4 scoreboard-num text-lg text-ink">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="p-4 text-ink2 font-mono text-xs">
                    {p.stripe_payment_id || "—"}
                  </td>
                  <td className="p-4">
                    <Badge>{p.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={resetModal}
        title={step === "form" ? "Make Payment" : "Enter Card Details"}
      >
        {step === "form" ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Membership (optional)</label>
              <select
                className="input"
                value={form.membership_id}
                onChange={(e) => setForm({ ...form, membership_id: e.target.value })}
              >
                <option value="">General payment</option>
                {ownMemberships.map((m) => (
                  <option key={m.id} value={m.id}>
                    Membership #{m.id} — {m.status}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Amount (₹)</label>
              <input
                type="number"
                min="1"
                required
                className="input"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <p className="text-xs text-ink2">
              Opens a Stripe payment intent, then asks for card details on the
              next step.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn btn-ghost" onClick={resetModal}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Starting…" : "Continue"}
              </button>
            </div>
          </form>
        ) : (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <StripeCheckoutForm
              clientSecret={clientSecret}
              amount={pendingAmount}
              onSuccess={handlePaymentSuccess}
              onCancel={resetModal}
            />
          </Elements>
        )}
      </Modal>
    </div>
  );
}
