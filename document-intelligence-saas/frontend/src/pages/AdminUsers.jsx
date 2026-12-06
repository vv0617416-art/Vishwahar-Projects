import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { fmtDay, useFetch } from '../lib/utils';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Field,
  LoadingBlock,
  Modal,
  PageHeader,
} from '../components/ui';

export default function AdminUsers() {
  const {
    data,
    loading,
    error,
    reload,
  } = useFetch(() => api.get('/users').then((r) => r.data), []);

  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: 'member',
      full_name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (v) => {
    try {
      await api.post('/users', {
        full_name: v.full_name.trim(),
        email: v.email.trim(),
        password: v.password,
        role: v.role,
      });

      toast.success('User created successfully');

      setOpen(false);

      reset({
        role: 'member',
        full_name: '',
        email: '',
        password: '',
      });

      reload(true);
    } catch (e) {
      toast.error(errMsg(e, 'Failed to create user'));
    }
  };

  const closeModal = () => {
    setOpen(false);
    reset({
      role: 'member',
      full_name: '',
      email: '',
      password: '',
    });
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="System administration — all registered accounts."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New user
          </Button>
        }
      />

      {loading && !data ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {u.full_name}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {u.email}
                  </td>

                  <td className="px-4 py-3">
                    <Badge>{u.role}</Badge>
                  </td>

                  <td className="px-4 py-3">
                    {u.is_active ? (
                      <Badge className="bg-emerald-50 text-emerald-700">
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-slate-100 text-slate-600">
                        Inactive
                      </Badge>
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {fmtDay(u.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={open}
        onClose={closeModal}
        title="Create user"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>

            <Button
              onClick={handleSubmit(onSubmit)}
              loading={isSubmitting}
            >
              Create
            </Button>
          </>
        }
      >
        <form
          id="create-user-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <Field
            label="Full name"
            htmlFor="u-name"
            error={errors.full_name?.message}
          >
            <input
              id="u-name"
              className="input"
              autoComplete="name"
              {...register('full_name', {
                required: 'Full name is required',
                minLength: {
                  value: 2,
                  message: 'At least 2 characters',
                },
                maxLength: {
                  value: 150,
                  message: 'Maximum 150 characters',
                },
              })}
            />
          </Field>

          <Field
            label="Email"
            htmlFor="u-email"
            error={errors.email?.message}
          >
            <input
              id="u-email"
              type="email"
              className="input"
              autoComplete="email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: 'Enter a valid email',
                },
              })}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="u-pw"
            error={errors.password?.message}
          >
            <input
              id="u-pw"
              type="password"
              className="input"
              autoComplete="new-password"
              {...register('password', {
                required: 'Password is required',
              })}
            />
          </Field>

          <Field
            label="Role"
            htmlFor="u-role"
          >
            <select
              id="u-role"
              className="input"
              {...register('role', {
                required: 'Role is required',
              })}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </Field>
        </form>
      </Modal>
    </>
  );
}