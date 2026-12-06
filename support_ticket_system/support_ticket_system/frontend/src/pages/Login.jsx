
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Ticket, Mail, Lock, LogIn } from 'lucide-react'
import api from '../services/api'

export default function Login() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await api.post('/auth/login', form)
      const token = response.data.access_token

      localStorage.setItem('access_token', token)

      const userResponse = await api.get('/auth/me')
      const user = userResponse.data

      localStorage.setItem('user', JSON.stringify(user))

      toast.success('Login successful!')

      if (user.role === 'admin') {
        navigate('/admin')
      } else if (user.role === 'agent') {
        navigate('/agent')
      } else {
        navigate('/dashboard')
      }
    } catch (error) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')

      const message =
        error.response?.data?.detail ||
        'Unable to login. Check your API Gateway and services.'

      toast.error(
        typeof message === 'string'
          ? message
          : 'Please check your login details.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-blue-700 p-10 text-white md:flex">
          <div className="flex items-center gap-3">
            <Ticket size={34} />
            <span className="text-2xl font-bold">SupportDesk</span>
          </div>

          <div>
            <h1 className="mb-4 text-4xl font-bold leading-tight">
              Welcome back!
            </h1>
            <p className="text-lg text-blue-100">
              Manage support tickets, track progress, and help customers
              from one place.
            </p>
          </div>

          <p className="text-sm text-blue-200">
            Support Ticket Management System
          </p>
        </div>

        <div className="p-8 sm:p-12">
          <div className="mb-8 md:hidden">
            <div className="flex items-center gap-2 text-blue-700">
              <Ticket size={30} />
              <span className="text-2xl font-bold">SupportDesk</span>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-slate-800">
            Sign in
          </h2>
          <p className="mt-2 text-slate-500">
            Enter your account details to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-600">
                <Mail size={19} className="text-slate-400" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-lg px-3 py-3 outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="flex items-center rounded-lg border border-slate-300 px-3 focus-within:border-blue-600">
                <Lock size={19} className="text-slate-400" />
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg px-3 py-3 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn size={19} />
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-blue-700 hover:underline"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
