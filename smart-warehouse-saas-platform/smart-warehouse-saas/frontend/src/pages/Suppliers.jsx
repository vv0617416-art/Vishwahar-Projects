import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuPencil, LuTrash2, LuMail, LuPhone } from "react-icons/lu";
import useResource from "../hooks/useResource";
import { apiErrorMessage } from "../services/api";
import {
  PageHeader,
  Button,
  Card,
  Table,
  Modal,
  Field,
  Input,
  Banner,
  LoadingBlock,
  EmptyState,
  IconButton,
} from "../components/ui";

export default function Suppliers() {
  const { data, loading, error, create, update, remove } = useResource(
    "/suppliers"
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  function openCreate() {
    setEditing(null);
    reset({ supplier_name: "", email: "", phone: "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditing(s);
    reset({ supplier_name: s.supplier_name, email: s.email, phone: s.phone || "" });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    try {
      if (editing) await update(editing.id, values);
      else await create(values);
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this supplier"));
    }
  }

  async function handleDelete(s) {
    if (!confirm(`Remove supplier "${s.supplier_name}"?`)) return;
    setDeleting(s.id);
    try {
      await remove(s.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this supplier"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Vendors"
        title="Suppliers"
        description="The vendors you buy stock from — used on every purchase order."
        action={
          <Button variant="accent" onClick={openCreate}>
            <LuPlus size={16} /> New supplier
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
          <EmptyState
            title="No suppliers yet"
            description="Add a supplier before creating your first purchase order."
            action={
              <Button variant="accent" size="sm" onClick={openCreate}>
                <LuPlus size={14} /> New supplier
              </Button>
            }
          />
        ) : (
          <Table columns={["Supplier", "Email", "Phone", "ID", "Actions"]}>
            {data.map((s) => (
              <tr key={s.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-medium text-text">{s.supplier_name}</td>
                <td className="px-4 py-3 text-text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <LuMail size={13} className="text-text-soft" /> {s.email}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {s.phone ? (
                    <span className="inline-flex items-center gap-1.5">
                      <LuPhone size={13} className="text-text-soft" /> {s.phone}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text-soft">#{s.id}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <IconButton onClick={() => openEdit(s)} aria-label="Edit">
                      <LuPencil size={14} />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(s)}
                      disabled={deleting === s.id}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit supplier" : "New supplier"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Supplier name" error={errors.supplier_name?.message} required>
            <Input
              placeholder="Global Parts Co."
              error={errors.supplier_name}
              {...register("supplier_name", {
                required: "Name is required",
                minLength: { value: 2, message: "Too short" },
              })}
            />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <Input
              type="email"
              placeholder="contact@supplier.com"
              error={errors.email}
              {...register("email", { required: "Email is required" })}
            />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <Input
              placeholder="+91 98765 43210"
              error={errors.phone}
              {...register("phone")}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create supplier"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
