import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Button, Field } from '../components/ui';
import { AuthShell } from './Login';

export default function Register() {
  const { user, register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'member' } });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async ({ full_name, email, password, role }) => {
    setSubmitting(true);
    try {
      await registerUser({ full_name, email, password, role });
      toast.success('Account created. Please sign in.');
      navigate('/login');
    } catch (e) {
      toast.error(errMsg(e, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account" subtitle="Start organising and querying your documents"
      footer={<>Already registered? <Link className="font-medium text-brand-600 hover:underline" to="/login">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="full_name" error={errors.full_name?.message}>
          <input id="full_name" className="input" autoComplete="name"
            {...register('full_name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' }, maxLength: { value: 150, message: 'Too long' } })} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input id="email" type="email" className="input" autoComplete="email"
            {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters">
          <input id="password" type="password" className="input" autoComplete="new-password"
            {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' } })} />
        </Field>
        <Field label="Confirm password" htmlFor="confirm" error={errors.confirm?.message}>
          <input id="confirm" type="password" className="input" autoComplete="new-password"
            {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
        </Field>
        <Field label="Account role" htmlFor="role">
          <select id="role" className="input" {...register('role')}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
        <Button type="submit" className="w-full" loading={submitting}>Create account</Button>
      </form>
    </AuthShell>
  );
}
