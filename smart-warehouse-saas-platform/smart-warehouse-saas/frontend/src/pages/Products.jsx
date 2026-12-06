import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  LuPlus,
  LuPencil,
  LuTrash2,
  LuDownload,
  LuQrCode,
} from "react-icons/lu";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/format";
import SecureImage, { downloadSecureFile } from "../components/SecureImage";
import {
  PageHeader,
  Button,
  Card,
  Table,
  Modal,
  Field,
  Input,
  Textarea,
  Select,
  Banner,
  LoadingBlock,
  EmptyState,
  IconButton,
} from "../components/ui";

export default function Products() {
  const { user } = useAuth();
  const isAdmin = user?.role === "organization_admin";
  const { data, loading, error, create, update, remove } = useResource(
    "/products"
  );
  const [warehouses, setWarehouses] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [codesFor, setCodesFor] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    api
      .get("/warehouses")
      .then((res) => setWarehouses(res.data))
      .catch(() => setWarehouses([]));
  }, []);

  function warehouseName(id) {
    const w = warehouses.find((w) => w.id === id);
    return w ? w.warehouse_name : `#${id}`;
  }

  function openCreate() {
    setEditing(null);
    reset({
      warehouse_id: warehouses[0]?.id || "",
      name: "",
      sku: "",
      description: "",
      price: "",
      stock_quantity: 0,
      minimum_stock: 5,
      image_url: "",
    });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    reset({
      warehouse_id: p.warehouse_id,
      name: p.name,
      sku: p.sku,
      description: p.description || "",
      price: p.price,
      stock_quantity: p.stock_quantity,
      minimum_stock: p.minimum_stock,
      image_url: p.image_url || "",
    });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    const payload = {
      ...values,
      warehouse_id: Number(values.warehouse_id),
      price: Number(values.price),
      stock_quantity: Number(values.stock_quantity),
      minimum_stock: Number(values.minimum_stock),
      image_url: values.image_url || null,
      description: values.description || null,
    };
    try {
      if (editing) {
        // SKU/warehouse can't always change server-side rules — send as-is.
        await update(editing.id, payload);
      } else {
        await create(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this product"));
    }
  }

  async function handleDelete(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    setDeleting(p.id);
    try {
      await remove(p.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this product"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Inventory"
        title="Products"
        description="Every SKU you stock, with an auto-generated barcode and QR code."
        action={
          <Button variant="accent" onClick={openCreate} disabled={!warehouses.length}>
            <LuPlus size={16} /> New product
          </Button>
        }
      />

      {error && (
        <div className="mb-4">
          <Banner tone="danger">{error}</Banner>
        </div>
      )}

      {!loading && warehouses.length === 0 && (
        <div className="mb-4">
          <Banner tone="amber">
            {isAdmin
              ? "Create a warehouse first — products need one to belong to."
              : "You're not assigned to a warehouse yet. Ask your organization admin to assign one to your account under Employees — once that's done you'll be able to add products."}
          </Banner>
        </div>
      )}

      <Card>
        {loading ? (
          <LoadingBlock />
        ) : data.length === 0 ? (
          <EmptyState
            title="No products yet"
            description="Add your first product to generate its barcode and QR code."
          />
        ) : (
          <Table columns={["Product", "SKU", "Warehouse", "Price", "Stock", "Codes", "Actions"]}>
            {data.map((p) => {
              const low = p.stock_quantity <= p.minimum_stock;
              return (
                <tr key={p.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3 font-medium text-text">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">
                    {p.sku}
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {warehouseName(p.warehouse_id)}
                  </td>
                  <td className="px-4 py-3 font-mono text-text-muted">
                    {formatCurrency(p.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-mono ${low ? "text-danger font-semibold" : "text-text"}`}
                    >
                      {p.stock_quantity}
                    </span>
                    <span className="text-text-soft text-xs"> / min {p.minimum_stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setCodesFor(p)}
                      className="inline-flex items-center gap-1.5 text-xs text-ink hover:text-amber-deep font-medium"
                    >
                      <LuQrCode size={14} /> View
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <IconButton onClick={() => openEdit(p)} aria-label="Edit">
                        <LuPencil size={14} />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(p)}
                        disabled={deleting === p.id}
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

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit product" : "New product"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Warehouse" error={errors.warehouse_id?.message} required>
            <Select
              error={errors.warehouse_id}
              {...register("warehouse_id", { required: "Choose a warehouse" })}
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.warehouse_name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Product name" error={errors.name?.message} required>
            <Input
              error={errors.name}
              {...register("name", {
                required: "Name is required",
                minLength: { value: 2, message: "Too short" },
              })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="SKU" error={errors.sku?.message} required>
              <Input
                placeholder="Unique code"
                className="font-mono"
                error={errors.sku}
                {...register("sku", {
                  required: "SKU is required",
                  minLength: { value: 2, message: "Too short" },
                })}
              />
            </Field>
            <Field label="Price (₹)" error={errors.price?.message} required>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                error={errors.price}
                {...register("price", {
                  required: "Price is required",
                  min: { value: 0.01, message: "Must be greater than 0" },
                })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Stock quantity"
              error={errors.stock_quantity?.message}
              required
            >
              <Input
                type="number"
                min="0"
                error={errors.stock_quantity}
                {...register("stock_quantity", {
                  required: true,
                  min: { value: 0, message: "Can't be negative" },
                })}
              />
            </Field>
            <Field
              label="Minimum stock"
              hint="Below this, you'll get a low-stock alert"
              error={errors.minimum_stock?.message}
              required
            >
              <Input
                type="number"
                min="0"
                error={errors.minimum_stock}
                {...register("minimum_stock", {
                  required: true,
                  min: { value: 0, message: "Can't be negative" },
                })}
              />
            </Field>
          </div>

          <Field label="Description" error={errors.description?.message}>
            <Textarea error={errors.description} {...register("description")} />
          </Field>

          <Field
            label="Image URL"
            hint="Paste a Cloudinary or other hosted image URL"
            error={errors.image_url?.message}
          >
            <Input placeholder="https://…" {...register("image_url")} />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create product"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Barcode / QR viewer */}
      <Modal
        open={!!codesFor}
        onClose={() => setCodesFor(null)}
        title={codesFor ? `Codes — ${codesFor.name}` : ""}
        width="max-w-md"
      >
        {codesFor && (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="font-mono text-[10px] uppercase tracking-wide text-text-soft mb-2">
                Barcode
              </p>
              <SecureImage
                src={`/products/${codesFor.id}/barcode`}
                alt="Barcode"
                className="w-full h-28 object-contain border border-line rounded-lg bg-white"
              />
              <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full"
                onClick={() =>
                  downloadSecureFile(
                    `/products/${codesFor.id}/barcode/download`,
                    `${codesFor.sku}-barcode.png`
                  )
                }
              >
                <LuDownload size={13} /> Download
              </Button>
            </div>
            <div className="text-center">
              <p className="font-mono text-[10px] uppercase tracking-wide text-text-soft mb-2">
                QR code
              </p>
              <SecureImage
                src={`/products/${codesFor.id}/qrcode`}
                alt="QR code"
                className="w-full h-28 object-contain border border-line rounded-lg bg-white"
              />
              <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full"
                onClick={() =>
                  downloadSecureFile(
                    `/products/${codesFor.id}/qrcode/download`,
                    `${codesFor.sku}-qrcode.png`
                  )
                }
              >
                <LuDownload size={13} /> Download
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
