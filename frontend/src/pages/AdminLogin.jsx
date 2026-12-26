import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useSEO } from '../hooks/useSEO.js';
import BrandLogo from '../components/BrandLogo.jsx';

export default function AdminLogin() {
  useSEO('Administrator Sign In');
  const { admin, loading, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  if (!loading && admin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      notify('Welcome back.', 'success');
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (error) {
      setServerError(error.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-navy-dark">
      <div className="container-x flex items-center justify-between py-6">
        <BrandLogo light />
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-gold">
          <ArrowLeft size={16} /> Back to website
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="w-full max-w-md rounded-2xl bg-ivory p-8 shadow-soft sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-gold">
            <Lock size={24} />
          </span>
          <h1 className="mt-6 text-center text-3xl font-semibold text-navy">Administrator Sign In</h1>
          <p className="mt-2 text-center text-sm text-charcoal/65">Restricted access for guesthouse management.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <div>
              <label className="input-label" htmlFor="admin-email">Email address</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                className="input-field"
                {...register('email', { required: 'Email is required.' })}
              />
              {errors.email && <p className="input-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="input-label" htmlFor="admin-password">Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input-field pr-11"
                  {...register('password', { required: 'Password is required.' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-navy"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="input-error">{errors.password.message}</p>}
            </div>
            {serverError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{serverError}</p>
            )}
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : 'Sign In'}
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-charcoal/55">
            Public visitors cannot access management data or customer information.
          </p>
        </div>
      </div>
    </div>
  );
}
