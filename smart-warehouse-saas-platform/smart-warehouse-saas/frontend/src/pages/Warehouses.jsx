import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuPencil, LuTrash2 } from "react-icons/lu";
import useResource from "../hooks/useResource";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../services/api";
import {
  PageHeader,
  Button,
  Card,
  Table,
  Modal,
  Field,
  Input,
  Textarea,
  Banner,
  LoadingBlock,
  EmptyState,
  IconButton,
} from "../components/ui";

export default function Warehouses() {
  const { user } = useAuth();
  const isAdmin = user?.role === "organization_admin";
  const { data, loading, error, create, update, remove } = useResource(
    "/warehouses"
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
    reset({ warehouse_name: "", address: "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(w) {
    setEditing(w);
    reset({ warehouse_name: w.warehouse_name, address: w.address });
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
      setFormError(apiErrorMessage(err, "Couldn't save this warehouse"));
    }
  }

  async function handleDelete(w) {
    if (!confirm(`Delete "${w.warehouse_name}"? This can't be undone.`)) return;
    setDeleting(w.id);
    try {
      await remove(w.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this warehouse"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Facilities"
        title="Warehouses"
        description={
          isAdmin
            ? "Every storage location your organization operates out of."
            : "The warehouse assigned to you."
        }
        action={
          isAdmin && (
            <Button variant="accent" onClick={openCreate}>
              <LuPlus size={16} /> New warehouse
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
          <EmptyState
            title="No warehouses yet"
            description="Add your first warehouse to start stocking products."
            action={
              isAdmin && (
                <Button variant="accent" size="sm" onClick={openCreate}>
                  <LuPlus size={14} /> New warehouse
                </Button>
              )
            }
          />
        ) : (
          <Table columns={["Warehouse", "Address", "ID", isAdmin ? "Actions" : ""]}>
            {data.map((w) => (
              <tr key={w.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-medium text-text">
                  {w.warehouse_name}
                </td>
                <td className="px-4 py-3 text-text-muted">{w.address}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-soft">
                  #{w.id}
                </td>
                <td className="px-4 py-3">
                  {isAdmin && (
                    <div className="flex gap-1.5">
                      <IconButton onClick={() => openEdit(w)} aria-label="Edit">
                        <LuPencil size={14} />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(w)}
                        disabled={deleting === w.id}
                        className="hover:text-danger hover:border-danger/40"
                        aria-label="Delete"
                      >
                        <LuTrash2 size={14} />
                      </IconButton>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit warehouse" : "New warehouse"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Warehouse name" error={errors.warehouse_name?.message} required>
            <Input
              placeholder="Chennai Distribution Center"
              error={errors.warehouse_name}
              {...register("warehouse_name", {
                required: "Name is required",
                minLength: { value: 2, message: "Too short" },
              })}
            />
          </Field>
          <Field label="Address" error={errors.address?.message} required>
            <Textarea
              placeholder="Full street address"
              error={errors.address}
              {...register("address", {
                required: "Address is required",
                minLength: { value: 3, message: "Too short" },
              })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create warehouse"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
