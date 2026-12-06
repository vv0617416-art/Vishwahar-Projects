
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { fmtDate } from '../lib/utils';
import {
  Async,
  Badge,
  Field,
  FormButtons,
  Modal,
  PageHeader,
  confirmBox,
} from '../components/ui';

const ROLES = ['Admin', 'Operator', 'Viewer'];

function UserForm({ open, onClose, onSaved }) {
  const { user } = useAuth();
  const orgs = useFetch(() => api.organizations(), []);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (open) {
      reset({
        name: '',
        email: '',
        password: '',
        role: 'Operator',
        organization_id: user.organization_id
          ? String(user.organization_id)
          : '',
      });
    }
  }, [open, reset, user.organization_id]);

  const submit = async (v) => {
    try {
      await api.createUser({
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        password: v.password,
        role: v.role,
        organization_id: Number(v.organization_id),
      });

      toast.success('User created');
      onSaved();
      onClose();
    } catch (e) {
      if (e.response?.status === 409) {
        setError('email', { message: errMsg(e) });
      }

      toast.error(errMsg(e));
    }
  };

  const cls = (k) =>
    `input ${errors[k] ? 'input-error' : ''}`;

  return (
    <Modal open={open} onClose={onClose} title="New user">
      <form
        onSubmit={handleSubmit(submit)}
        className="space-y-3"
        noValidate
      >
        <Field
          id="u_name"
          label="Full name"
          error={errors.name?.message}
        >
          <input
            id="u_name"
            className={cls('name')}
            {...register('name', {
              required: 'Enter a name',
              minLength: {
                value: 2,
                message: 'At least 2 characters',
              },
            })}
          />
        </Field>

        <Field
          id="u_email"
          label="Email"
          error={errors.email?.message}
        >
          <input
            id="u_email"
            type="email"
            className={cls('email')}
            {...register('email', {
              required: 'Enter an email',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Enter a valid email',
              },
            })}
          />
        </Field>

        <Field
          id="u_pw"
          label="Password"
          error={errors.password?.message}
        >
          <input
            id="u_pw"
            type="password"
            autoComplete="new-password"
            className={cls('password')}
            {...register('password', {
              required: 'Enter a password',
            })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field id="u_role" label="Role">
            <select
              id="u_role"
              className="input"
              {...register('role')}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="u_org"
            label="Organization"
            error={errors.organization_id?.message}
          >
            <select
              id="u_org"
              className={cls('organization_id')}
              {...register('organization_id', {
                required: 'Choose an organization',
              })}
            >
              <option value="">Select</option>

              {(orgs.data || [])
                .filter((o) => o.is_active)
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
            </select>
          </Field>
        </div>

        <FormButtons
          onCancel={onClose}
          submitting={isSubmitting}
          label="Create user"
        />
      </form>
    </Modal>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const users = useFetch(() => api.users(), []);
  const orgs = useFetch(() => api.organizations(), []);
  const [open, setOpen] = useState(false);

  const org = (id) =>
    orgs.data?.find((o) => o.id === id)?.name || '-';

  const patch = async (u, body, msg) => {
    try {
      await api.updateUser(u.id, body);
      toast.success(msg);
      users.refresh();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const deactivate = async (u) => {
    if (
      !confirmBox(
        `Deactivate ${u.name}? They will no longer be able to sign in.`
      )
    ) {
      return;
    }

    try {
      await api.deactivateUser(u.id);
      toast.success('User deactivated');
      users.refresh();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        actions={
          <button
            className="btn-primary"
            onClick={() => setOpen(true)}
          >
            New user
          </button>
        }
      />

      <div className="card overflow-hidden">
        <Async
          state={users}
          isEmpty={(d) => d.length === 0}
          empty="No users yet."
        >
          {(list) => (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr>
                    <th className="th">User</th>
                    <th className="th">Role</th>
                    <th className="th">Organization</th>
                    <th className="th">Status</th>
                    <th className="th">Created</th>
                    <th className="th">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {list.map((u) => (
                    <tr key={u.id}>
                      <td className="td">
                        {u.name}
                        {u.id === me.id && ' (you)'}

                        <p className="text-xs text-gray-500">
                          {u.email}
                        </p>
                      </td>

                      {/* Role is displayed as read-only text */}
                      <td className="td">
                        <Badge tone="gray">{u.role}</Badge>
                      </td>

                      <td className="td">
                        {org(u.organization_id)}
                      </td>

                      <td className="td">
                        <Badge
                          tone={u.is_active ? 'green' : 'gray'}
                        >
                          {u.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>

                      <td className="td">
                        {fmtDate(u.created_at)}
                      </td>

                      <td className="td">
                        {u.id !== me.id &&
                          (u.is_active ? (
                            <button
                              className="btn-light"
                              onClick={() => deactivate(u)}
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              className="btn-light"
                              onClick={() =>
                                patch(
                                  u,
                                  { is_active: true },
                                  'User reactivated'
                                )
                              }
                            >
                              Reactivate
                            </button>
                          ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </div>

      <UserForm
        open={open}
        onClose={() => setOpen(false)}
        onSaved={users.refresh}
      />
    </>
  );
}
