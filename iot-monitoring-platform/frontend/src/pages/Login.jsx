import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../lib/api';
import { Field } from '../components/ui';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: '', password: '' } });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (v) => {
    setError('');
    try {
      const me = await login(v.email.trim(), v.password);
      toast.success(`Welcome, ${me.name}`);
      nav('/', { replace: true });
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-sm space-y-4 p-6" noValidate>
        <h1 className="text-xl font-semibold">IoT Monitoring - Login</h1>
        {error && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Field id="email" label="Email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="username" className={`input ${errors.email ? 'input-error' : ''}`} {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <input id="password" type="password" autoComplete="current-password" className={`input ${errors.password ? 'input-error' : ''}`} {...register('password', { required: 'Enter your password' })} />
        </Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</button>
      </form>
    </div>
  );
}
