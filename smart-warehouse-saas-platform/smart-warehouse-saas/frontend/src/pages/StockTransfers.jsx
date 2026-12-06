import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuTrash2, LuArrowRight } from "react-icons/lu";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { formatDate } from "../utils/format";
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

const NEXT_ACTION = {
  Requested: { label: "Approve", action: "approve" },
  Approved: { label: "Dispatch", action: "dispatch" },
  Dispatched: { label: "Receive", action: "receive" },
};

export default function StockTransfers() {
  const { data, loading, error, create, remove, refresh } = useResource(
    "/stock-transfers"
  );
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [advancing, setAdvancing] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const fromWarehouse = watch("from_warehouse");

  useEffect(() => {
    api.get("/warehouses").then((r) => setWarehouses(r.data)).catch(() => setWarehouses([]));
    api.get("/products").then((r) => setProducts(r.data)).catch(() => setProducts([]));
  }, []);

  function warehouseName(id) {
    const w = warehouses.find((w) => w.id === id);
    return w ? w.warehouse_name : `#${id}`;
  }
  function productName(id) {
    const p = products.find((p) => p.id === id);
    return p ? `${p.name} (${p.sku})` : `Product #${id}`;
  }

  function openCreate() {
    reset({ from_warehouse: "", to_warehouse: "", product_id: "", quantity: "" });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    try {
      await create({
        from_warehouse: Number(values.from_warehouse),
        to_warehouse: Number(values.to_warehouse),
        product_id: Number(values.product_id),
        quantity: Number(values.quantity),
      });
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't create this transfer"));
    }
  }

  async function handleDelete(t) {
    if (!confirm(`Delete transfer #${t.id}?`)) return;
    setDeleting(t.id);
    try {
      await remove(t.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this transfer"));
    } finally {
      setDeleting(null);
    }
  }

  async function advance(t) {
    const step = NEXT_ACTION[t.status];
    if (!step) return;
    setAdvancing(t.id);
    try {
      await api.post(`/stock-transfers/${t.id}/${step.action}`, {
        status: t.status === "Requested" ? "Approved" : t.status === "Approved" ? "Dispatched" : "Received",
      });
      await refresh();
    } catch (err) {
      alert(apiErrorMessage(err, `Couldn't ${step.action} this transfer`));
    } finally {
      setAdvancing(null);
    }
  }

  const originProducts = fromWarehouse
    ? products.filter((p) => p.warehouse_id === Number(fromWarehouse))
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Logistics"
        title="Stock Transfers"
        description="Move inventory between warehouses: requested → approved → dispatched → received."
        action={
          <Button variant="accent" onClick={openCreate} disabled={warehouses.length < 2}>
            <LuPlus size={16} /> New transfer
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
          <EmptyState title="No stock transfers yet" />
        ) : (
          <Table columns={["Transfer", "Route", "Product", "Qty", "Status", "Created", "Actions"]}>
            {data.map((t) => {
              const step = NEXT_ACTION[t.status];
              return (
                <tr key={t.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3 font-mono text-xs text-text-soft">#{t.id}</td>
                  <td className="px-4 py-3 text-text-muted">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      {warehouseName(t.from_warehouse)}
                      <LuArrowRight size={12} className="text-text-soft" />
                      {warehouseName(t.to_warehouse)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text">{productName(t.product_id)}</td>
                  <td className="px-4 py-3 font-mono text-text-muted">{t.quantity}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-text-soft text-xs">
                    {formatDate(t.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {step && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => advance(t)}
                          disabled={advancing === t.id}
                        >
                          {step.label}
                        </Button>
                      )}
                      <IconButton
                        onClick={() => handleDelete(t)}
                        disabled={deleting === t.id}
                        className="hover:text-danger hover:border-danger/40"
                        aria-label="Delete"
                      >
                        <LuTrash2 size={14} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New stock transfer">
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <Field label="From warehouse" error={errors.from_warehouse?.message} required>
              <Select
                error={errors.from_warehouse}
                {...register("from_warehouse", { required: "Required" })}
              >
                <option value="">Select</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.warehouse_name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="To warehouse" error={errors.to_warehouse?.message} required>
              <Select
                error={errors.to_warehouse}
                {...register("to_warehouse", { required: "Required" })}
              >
                <option value="">Select</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.warehouse_name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Product" error={errors.product_id?.message} required>
            {originProducts.length ? (
              <Select
                error={errors.product_id}
                {...register("product_id", { required: "Choose a product" })}
              >
                <option value="">Select a product from the source warehouse</option>
                {originProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — {p.stock_quantity} in stock
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                placeholder="Pick a source warehouse first, or enter a product ID"
                error={errors.product_id}
                {...register("product_id", { required: "Product ID is required" })}
              />
            )}
          </Field>

          <Field label="Quantity" error={errors.quantity?.message} required>
            <Input
              type="number"
              min="1"
              error={errors.quantity}
              {...register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Must be at least 1" },
              })}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create transfer"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
