import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { LuPlus, LuPencil, LuTrash2 } from "react-icons/lu";
import useResource from "../hooks/useResource";
import api, { apiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { roleLabel, formatDate } from "../utils/format";
import {
  PageHeader,
  Button,
  Card,
  Table,
  Modal,
  Field,
  Input,
  Select,
  Banner,
  LoadingBlock,
  EmptyState,
  IconButton,
} from "../components/ui";

const ROLE_OPTIONS = ["warehouse_manager", "sales_executive", "supplier"];

export default function Employees() {
  const { user: currentUser } = useAuth();
  const { data, loading, error, create, update, remove } = useResource("/users");
  const [warehouses, setWarehouses] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const role = watch("role");

  useEffect(() => {
    api
      .get("/warehouses")
      .then((res) => setWarehouses(res.data))
      .catch(() => setWarehouses([]));
  }, []);

  function openCreate() {
    setEditing(null);
    reset({
      full_name: "",
      email: "",
      password: "",
      role: "warehouse_manager",
      warehouse_id: "",
    });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(emp) {
    setEditing(emp);
    reset({
      full_name: emp.full_name,
      email: emp.email,
      role: emp.role,
      warehouse_id: emp.warehouse_id || "",
    });
    setFormError("");
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError("");
    const payload = {
      full_name: values.full_name,
      email: values.email,
      role: values.role,
      warehouse_id:
        values.role === "warehouse_manager" && values.warehouse_id
          ? Number(values.warehouse_id)
          : null,
    };
    if (!editing) payload.password = values.password;

    try {
      if (editing) await update(editing.id, payload);
      else await create(payload);
      setModalOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't save this employee"));
    }
  }

  async function handleDelete(emp) {
    if (emp.id === currentUser.id) {
      alert("You can't delete your own account.");
      return;
    }
    if (!confirm(`Remove ${emp.full_name} from your organization?`)) return;
    setDeleting(emp.id);
    try {
      await remove(emp.id);
    } catch (err) {
      alert(apiErrorMessage(err, "Couldn't remove this employee"));
    } finally {
      setDeleting(null);
    }
  }

  function warehouseName(id) {
    const w = warehouses.find((w) => w.id === id);
    return w ? w.warehouse_name : "—";
  }

  return (
    <div>
      <PageHeader
        eyebrow="Team"
        title="Employees"
        description="Everyone on your team, and the role that decides what they can do."
        action={
          <Button variant="accent" onClick={openCreate}>
            <LuPlus size={16} /> Add employee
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
            title="No employees yet"
            description="Invite warehouse managers, sales executives or suppliers."
            action={
              <Button variant="accent" size="sm" onClick={openCreate}>
                <LuPlus size={14} /> Add employee
              </Button>
            }
          />
        ) : (
          <Table columns={["Name", "Email", "Role", "Warehouse", "Joined", "Actions"]}>
            {data.map((emp) => (
              <tr key={emp.id} className="hover:bg-paper/60">
                <td className="px-4 py-3 font-medium text-text">{emp.full_name}</td>
                <td className="px-4 py-3 text-text-muted">{emp.email}</td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono uppercase tracking-wide text-text-muted">
                    {roleLabel(emp.role)}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {emp.warehouse_id ? warehouseName(emp.warehouse_id) : "—"}
                </td>
                <td className="px-4 py-3 text-text-soft text-xs">
                  {formatDate(emp.created_at)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <IconButton onClick={() => openEdit(emp)} aria-label="Edit">
                      <LuPencil size={14} />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(emp)}
                      disabled={deleting === emp.id}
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
        title={editing ? "Edit employee" : "Add employee"}
      >
        {formError && (
          <div className="mb-4">
            <Banner tone="danger">{formError}</Banner>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Full name" error={errors.full_name?.message} required>
            <Input
              error={errors.full_name}
              {...register("full_name", { required: "Name is required" })}
            />
          </Field>
          <Field label="Email" error={errors.email?.message} required>
            <Input
              type="email"
              error={errors.email}
              {...register("email", { required: "Email is required" })}
            />
          </Field>
          {!editing && (
            <Field label="Temporary password" error={errors.password?.message} required>
              <Input
                type="password"
                placeholder="At least 6 characters"
                error={errors.password}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Use at least 6 characters" },
                })}
              />
            </Field>
          )}
          <Field label="Role" error={errors.role?.message} required>
            <Select error={errors.role} {...register("role", { required: true })}>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </Select>
          </Field>
          {role === "warehouse_manager" && (
            <Field
              label="Assigned warehouse"
              error={errors.warehouse_id?.message}
              required
            >
              <Select
                error={errors.warehouse_id}
                {...register("warehouse_id", {
                  required: "Warehouse managers need a warehouse",
                })}
              >
                <option value="">Select a warehouse</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.warehouse_name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : editing ? "Save changes" : "Add employee"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
