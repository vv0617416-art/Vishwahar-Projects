import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuPencil, LuTrash2 } from "react-icons/lu";
import useResource from "../hooks/useResource";
import { apiErrorMessage } from "../services/api";
import { formatDate } from "../utils/format";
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

export default function Organizations() {
  const { data, loading, error, create, update, remove } = useResource(
    "/organizations"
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
    reset({ organization_name: "", email: "", phone: "", address: "" });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(org) {
    setEditing(org);
    reset({
      organization_name: org.organization_name,
      email: org.email,
      phone: org.phone,
      address: org.address || "",
    });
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
      setFormError(apiErrorMessage(err, "Couldn't save this organization"));
    }
  }

  async function handleDelete(org) {
    if (!confirm(`Delete organization "${org.organization_name}"? This removes all of its data.`))
      return;
    setDeleting(org.id);
    try {
      await remove(org.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't delete this organization"));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Platform"
        title="Organizations"
        description="Company records on this platform. Your registration created the first one."
        action={
          <Button variant="accent" onClick={openCreate}>
            <LuPlus size={16} /> New organization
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
          <EmptyState title="No organizations found" />
        ) : (
          <Table columns={["Organization", "Email", "Phone", "Created", "Actions"]}>
            {data.map((org) => (
              <tr key={org.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-medium text-text">
                  {org.organization_name}
                </td>
                <td className="px-4 py-3 text-text-muted">{org.email}</td>
                <td className="px-4 py-3 text-text-muted">{org.phone}</td>
                <td className="px-4 py-3 text-text-soft text-xs">
                  {formatDate(org.created_at)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <IconButton onClick={() => openEdit(org)} aria-label="Edit">
                      <LuPencil size={14} />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(org)}
                      disabled={deleting === org.id}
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
        title={editing ? "Edit organization" : "New organization"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Organization name" error={errors.organization_name?.message} required>
            <Input
              error={errors.organization_name}
              {...register("organization_name", { required: "Name is required" })}
            />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <Input
              type="email"
              error={errors.email}
              {...register("email", { required: "Email is required" })}
            />
          </Field>
          <Field label="Phone" error={errors.phone?.message} required>
            <Input error={errors.phone} {...register("phone", { required: "Phone is required" })} />
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <Textarea error={errors.address} {...register("address")} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create organization"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
