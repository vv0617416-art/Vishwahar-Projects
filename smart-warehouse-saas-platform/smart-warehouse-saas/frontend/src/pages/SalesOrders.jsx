import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuTrash2, LuPackageCheck, LuCreditCard } from "react-icons/lu";
import { Link } from "react-router-dom";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";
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

export default function SalesOrders() {
  const { data, loading, error, create, remove, refresh } = useResource(
    "/sales-orders"
  );
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [completeFor, setCompleteFor] = useState(null);
  const [completeError, setCompleteError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const completeForm = useForm();

  useEffect(() => {
    api.get("/warehouses").then((r) => setWarehouses(r.data)).catch(() => setWarehouses([]));
    api.get("/products").then((r) => setProducts(r.data)).catch(() => setProducts([]));
  }, []);

  function warehouseName(id) {
    const w = warehouses.find((w) => w.id === id);
    return w ? w.warehouse_name : `Warehouse #${id}`;
  }

  function openCreate() {
    reset({ customer_name: "", warehouse_id: "", total_amount: "" });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    try {
      await create({
        customer_name: values.customer_name,
        warehouse_id: Number(values.warehouse_id),
        total_amount: Number(values.total_amount),
      });
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't create this sales order"));
    }
  }

  async function handleDelete(so) {
    if (!confirm(`Delete sales order #${so.id}?`)) return;
    setDeleting(so.id);
    try {
      await remove(so.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this sales order"));
    } finally {
      setDeleting(null);
    }
  }

  function openComplete(so) {
    setCompleteFor(so);
    setCompleteError("");
    completeForm.reset({ product_id: "", quantity: "" });
  }

  async function onComplete(values) {
    setCompleteError("");
    try {
      await api.post(`/sales-orders/${completeFor.id}/complete`, {
        product_id: Number(values.product_id),
        quantity: Number(values.quantity),
      });
      setCompleteFor(null);
      await refresh();
    } catch (err) {
      setCompleteError(apiErrorMessage(err, "Couldn't complete this order"));
    }
  }

  const warehouseProducts = completeFor
    ? products.filter((p) => p.warehouse_id === completeFor.warehouse_id)
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Sales"
        title="Sales Orders"
        description="Customer orders, from placement through to a completed delivery."
        action={
          <Button variant="accent" onClick={openCreate}>
            <LuPlus size={16} /> New sales order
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
          <EmptyState title="No sales orders yet" />
        ) : (
          <Table
            columns={[
              "Order",
              "Customer",
              "Warehouse",
              "Amount",
              "Payment",
              "Status",
              "Actions",
            ]}
          >
            {data.map((so) => (
              <tr key={so.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-mono text-xs text-text-soft">#{so.id}</td>
                <td className="px-4 py-3 font-medium text-text">{so.customer_name}</td>
                <td className="px-4 py-3 text-text-muted">
                  {warehouseName(so.warehouse_id)}
                </td>
                <td className="px-4 py-3 font-mono text-text-muted">
                  {formatCurrency(so.total_amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={so.payment_status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={so.order_status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5 flex-wrap">
                    {so.payment_status !== "Paid" ? (
                      <Link to="/payments">
                        <Button size="sm" variant="outline">
                          <LuCreditCard size={13} /> Take payment
                        </Button>
                      </Link>
                    ) : (
                      so.order_status !== "Completed" && (
                        <Button size="sm" variant="outline" onClick={() => openComplete(so)}>
                          <LuPackageCheck size={13} /> Complete
                        </Button>
                      )
                    )}
                    <IconButton
                      onClick={() => handleDelete(so)}
                      disabled={deleting === so.id}
                      className="hover:text-danger hover:border-danger/40"
                      aria-label="Delete"
                    >
                      <LuTrash2 size={14} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New sales order">
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Customer name" error={errors.customer_name?.message} required>
            <Input
              error={errors.customer_name}
              {...register("customer_name", {
                required: "Customer name is required",
                minLength: { value: 2, message: "Too short" },
              })}
            />
          </Field>

          <Field label="Warehouse" error={errors.warehouse_id?.message} required>
            {warehouses.length ? (
              <Select
                error={errors.warehouse_id}
                {...register("warehouse_id", { required: "Choose a warehouse" })}
              >
                <option value="">Select a warehouse</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.warehouse_name}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                placeholder="Warehouse ID"
                error={errors.warehouse_id}
                {...register("warehouse_id", { required: "Warehouse ID is required" })}
              />
            )}
          </Field>

          <Field label="Total amount (₹)" error={errors.total_amount?.message} required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              error={errors.total_amount}
              {...register("total_amount", {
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
              {isSubmitting ? "Creating…" : "Create sales order"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!completeFor}
        onClose={() => setCompleteFor(null)}
        title={completeFor ? `Complete order — #${completeFor.id}` : ""}
        width="max-w-sm"
      >
        {completeError && (
          <div className="mb-4">
            <Banner tone="danger">{completeError}</Banner>
          </div>
        )}
        <p className="text-sm text-text-muted mb-4">
          This deducts the delivered quantity from stock and marks the order
          Completed.
        </p>
        <form onSubmit={completeForm.handleSubmit(onComplete)} className="space-y-4" noValidate>
          <Field
            label="Product"
            error={completeForm.formState.errors.product_id?.message}
            required
          >
            {warehouseProducts.length ? (
              <Select
                error={completeForm.formState.errors.product_id}
                {...completeForm.register("product_id", { required: "Choose a product" })}
              >
                <option value="">Select a product</option>
                {warehouseProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — {p.stock_quantity} in stock
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                placeholder="Product ID"
                error={completeForm.formState.errors.product_id}
                {...completeForm.register("product_id", { required: "Product ID is required" })}
              />
            )}
          </Field>
          <Field
            label="Quantity delivered"
            error={completeForm.formState.errors.quantity?.message}
            required
          >
            <Input
              type="number"
              min="1"
              error={completeForm.formState.errors.quantity}
              {...completeForm.register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Must be at least 1" },
              })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setCompleteFor(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              type="submit"
              disabled={completeForm.formState.isSubmitting}
            >
              Complete order
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
