import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuTrash2, LuCheck, LuX } from "react-icons/lu";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";
import {
  PageHeader,
  Button,
  Card,
  Table,
  Modal,
  Field,
  Input,
  Select,
  StatusBadge,
  Banner,
  LoadingBlock,
  EmptyState,
  IconButton,
} from "../components/ui";

export default function Payments() {
  const { data, loading, error, remove, refresh } = useResource("/payments");
  const [salesOrders, setSalesOrders] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [processing, setProcessing] = useState(null);
  const [intent, setIntent] = useState(null); // { payment, client_secret }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    api
      .get("/sales-orders")
      .then((r) => setSalesOrders(r.data.filter((s) => s.payment_status !== "Paid")))
      .catch(() => setSalesOrders([]));
  }, []);

  function openCreate() {
    reset({ sales_order_id: "", amount: "" });
    setFormError("");
    setIntent(null);
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    try {
      const res = await api.post("/payments", {
        sales_order_id: Number(values.sales_order_id),
        amount: Number(values.amount),
      });
      setIntent(res.data);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't start this payment"));
    }
  }

  async function resolvePayment(outcome) {
    setProcessing(outcome);
    try {
      await api.post(`/payments/${intent.payment.id}/${outcome}`);
      setModalOpen(false);
      setIntent(null);
      await refresh();
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't update the payment"));
    } finally {
      setProcessing(null);
    }
  }

  async function handleDelete(p) {
    if (!confirm(`Delete payment record #${p.id}?`)) return;
    setDeleting(p.id);
    try {
      await remove(p.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this payment"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Billing"
        title="Payments"
        description="Stripe payment intents raised against customer sales orders."
        action={
          <Button variant="accent" onClick={openCreate}>
            <LuPlus size={16} /> Take a payment
          </Button>
        }
      />

      {error && (
        <div className="mb-4">
          <Banner tone="danger">{error}</Banner>
        </div>
      )}

      <Card>
        {loading ? (
          <LoadingBlock />
        ) : data.length === 0 ? (
          <EmptyState title="No payments yet" description="Payments you take against sales orders will show up here." />
        ) : (
          <Table columns={["Payment", "Sales order", "Stripe ID", "Amount", "Status", "Date", "Actions"]}>
            {data.map((p) => (
              <tr key={p.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-mono text-xs text-text-soft">#{p.id}</td>
                <td className="px-4 py-3 text-text">SO #{p.sales_order_id}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-muted truncate max-w-[140px]">
                  {p.stripe_payment_id || "—"}
                </td>
                <td className="px-4 py-3 font-mono text-text-muted">
                  {formatCurrency(p.amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.payment_status} />
                </td>
                <td className="px-4 py-3 text-text-soft text-xs">
                  {formatDate(p.created_at)}
                </td>
                <td className="px-4 py-3">
                  <IconButton
                    onClick={() => handleDelete(p)}
                    disabled={deleting === p.id}
                    className="hover:text-danger hover:border-danger/40"
                    aria-label="Delete"
                  >
                    <LuTrash2 size={14} />
                  </IconButton>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={intent ? "Complete payment" : "Take a payment"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}

        {!intent ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field label="Sales order" error={errors.sales_order_id?.message} required>
              {salesOrders.length ? (
                <Select
                  error={errors.sales_order_id}
                  {...register("sales_order_id", { required: "Choose a sales order" })}
                >
                  <option value="">Select an unpaid order</option>
                  {salesOrders.map((so) => (
                    <option key={so.id} value={so.id}>
                      #{so.id} — {so.customer_name} ({formatCurrency(so.total_amount)})
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  type="number"
                  placeholder="Sales order ID"
                  error={errors.sales_order_id}
                  {...register("sales_order_id", { required: "Sales order ID is required" })}
                />
              )}
            </Field>
            <Field label="Amount (₹)" error={errors.amount?.message} required>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                error={errors.amount}
                {...register("amount", {
                  required: "Amount is required",
                  min: { value: 0.01, message: "Must be greater than 0" },
                })}
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="accent" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Starting…" : "Start payment"}
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <div className="rounded-lg border border-line bg-paper p-4 mb-4">
              <p className="font-mono text-[10px] uppercase tracking-wide text-text-soft mb-1">
                Stripe client secret
              </p>
              <p className="font-mono text-xs text-text break-all">
                {intent.client_secret}
              </p>
            </div>
            <p className="text-sm text-text-muted mb-4">
              In production this hands off to Stripe Elements on the
              client. For this console, confirm the outcome directly:
            </p>
            <div className="flex gap-2">
              <Button
                variant="accent"
                className="flex-1"
                onClick={() => resolvePayment("success")}
                disabled={processing === "success"}
              >
                <LuCheck size={15} /> Mark paid
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => resolvePayment("failed")}
                disabled={processing === "failed"}
              >
                <LuX size={15} /> Mark failed
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
