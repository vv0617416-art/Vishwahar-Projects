import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuTrash2, LuCheck } from "react-icons/lu";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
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

export default function PurchaseOrders() {
  const { user } = useAuth();
  const canCreate = ["organization_admin", "warehouse_manager"].includes(
    user?.role
  );
  const canSend = ["organization_admin", "supplier"].includes(user?.role);
  const canReceive = ["organization_admin", "warehouse_manager"].includes(
    user?.role
  );

  const { data, loading, error, create, remove, refresh } = useResource(
    "/purchase-orders"
  );
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [confirmFor, setConfirmFor] = useState(null);
  const [confirmError, setConfirmError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const confirmForm = useForm();

  useEffect(() => {
    api.get("/suppliers").then((r) => setSuppliers(r.data)).catch(() => setSuppliers([]));
    api.get("/warehouses").then((r) => setWarehouses(r.data)).catch(() => setWarehouses([]));
    api.get("/products").then((r) => setProducts(r.data)).catch(() => setProducts([]));
  }, []);

  function supplierName(id) {
    const s = suppliers.find((s) => s.id === id);
    return s ? s.supplier_name : `Supplier #${id}`;
  }
  function warehouseName(id) {
    const w = warehouses.find((w) => w.id === id);
    return w ? w.warehouse_name : `Warehouse #${id}`;
  }

  function openCreate() {
    reset({ supplier_id: "", warehouse_id: "", total_amount: "", expected_delivery_date: "" });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    try {
      await create({
        supplier_id: Number(values.supplier_id),
        warehouse_id: Number(values.warehouse_id),
        total_amount: Number(values.total_amount),
        expected_delivery_date: values.expected_delivery_date
          ? new Date(values.expected_delivery_date).toISOString()
          : null,
      });
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't create this purchase order"));
    }
  }

  async function handleDelete(po) {
    if (!confirm(`Delete purchase order #${po.id}?`)) return;
    setDeleting(po.id);
    try {
      await remove(po.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this purchase order"));
    } finally {
      setDeleting(null);
    }
  }

  async function handleSend(po) {
    try {
      await api.post(`/purchase-orders/${po.id}/send`);
      await refresh();
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't mark this purchase order as sent"));
    }
  }

  function openConfirm(po) {
    setConfirmFor(po);
    setConfirmError("");
    confirmForm.reset({ product_id: "", quantity: "" });
  }

  async function onConfirmShipment(values) {
    setConfirmError("");
    try {
      await api.post(`/purchase-orders/${confirmFor.id}/confirm`, {
        product_id: Number(values.product_id),
        quantity: Number(values.quantity),
      });
      setConfirmFor(null);
      await refresh();
    } catch (err) {
      setConfirmError(apiErrorMessage(err, "Couldn't confirm this shipment"));
    }
  }

  const warehouseProducts = confirmFor
    ? products.filter((p) => p.warehouse_id === confirmFor.warehouse_id)
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Purchasing"
        title="Purchase Orders"
        description="Orders sent to suppliers to restock a warehouse."
        action={
          canCreate && (
            <Button variant="accent" onClick={openCreate}>
              <LuPlus size={16} /> New purchase order
            </Button>
          )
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
          <EmptyState title="No purchase orders yet" />
        ) : (
          <Table
            columns={[
              "PO",
              "Supplier",
              "Warehouse",
              "Amount",
              "Status",
              "Expected",
              "Actions",
            ]}
          >
            {data.map((po) => (
              <tr key={po.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-mono text-xs text-text-soft">
                  #{po.id}
                </td>
                <td className="px-4 py-3 text-text">{supplierName(po.supplier_id)}</td>
                <td className="px-4 py-3 text-text-muted">
                  {warehouseName(po.warehouse_id)}
                </td>
                <td className="px-4 py-3 font-mono text-text-muted">
                  {formatCurrency(po.total_amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={po.status} />
                </td>
                <td className="px-4 py-3 text-text-soft text-xs">
                  {formatDate(po.expected_delivery_date)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {po.status === "Draft" && canSend && (
                      <Button size="sm" variant="outline" onClick={() => handleSend(po)}>
                        <LuCheck size={13} /> Mark as sent
                      </Button>
                    )}
                    {po.status === "Sent" && canReceive && (
                      <Button size="sm" variant="outline" onClick={() => openConfirm(po)}>
                        <LuCheck size={13} /> Receive stock
                      </Button>
                    )}
                    {canCreate && (
                      <IconButton
                        onClick={() => handleDelete(po)}
                        disabled={deleting === po.id}
                        className="hover:text-danger hover:border-danger/40"
                        aria-label="Delete"
                      >
                        <LuTrash2 size={14} />
                      </IconButton>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New purchase order">
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Supplier" error={errors.supplier_id?.message} required>
            {suppliers.length ? (
              <Select
                error={errors.supplier_id}
                {...register("supplier_id", { required: "Choose a supplier" })}
              >
                <option value="">Select a supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.supplier_name}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                placeholder="Supplier ID"
                error={errors.supplier_id}
                {...register("supplier_id", { required: "Supplier ID is required" })}
              />
            )}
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

          <Field label="Expected delivery date" error={errors.expected_delivery_date?.message}>
            <Input type="date" {...register("expected_delivery_date")} />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create purchase order"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!confirmFor}
        onClose={() => setConfirmFor(null)}
        title={confirmFor ? `Receive stock — PO #${confirmFor.id}` : ""}
        width="max-w-sm"
      >
        {confirmError && (
          <div className="mb-4">
            <Banner tone="danger">{confirmError}</Banner>
          </div>
        )}
        <p className="text-sm text-text-muted mb-4">
          The supplier marked this order as sent. Recording it here adds the
          received quantity straight to your warehouse stock.
        </p>
        <form
          onSubmit={confirmForm.handleSubmit(onConfirmShipment)}
          className="space-y-4"
          noValidate
        >
          <Field
            label="Product"
            error={confirmForm.formState.errors.product_id?.message}
            required
          >
            {warehouseProducts.length ? (
              <Select
                error={confirmForm.formState.errors.product_id}
                {...confirmForm.register("product_id", { required: "Choose a product" })}
              >
                <option value="">Select a product</option>
                {warehouseProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                type="number"
                placeholder="Product ID"
                error={confirmForm.formState.errors.product_id}
                {...confirmForm.register("product_id", { required: "Product ID is required" })}
              />
            )}
          </Field>
          <Field
            label="Quantity received"
            error={confirmForm.formState.errors.quantity?.message}
            required
          >
            <Input
              type="number"
              min="1"
              error={confirmForm.formState.errors.quantity}
              {...confirmForm.register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Must be at least 1" },
              })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setConfirmFor(null)}>
              Cancel
            </Button>
            <Button
              variant="accent"
              type="submit"
              disabled={confirmForm.formState.isSubmitting}
            >
              Confirm & update stock
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
