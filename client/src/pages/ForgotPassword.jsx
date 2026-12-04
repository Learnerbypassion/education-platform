import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/authApi';
import toast from 'react-hot-toast';
import { Mail as MailIcon } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await forgotPassword({ email });
      setSent(true);
      toast.success('Password reset email sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-[2rem] border border-slate-200/70 bg-white/80 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
      <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Reset password</h2>
      {sent ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">We sent a password reset link to <span className="font-semibold text-slate-900 dark:text-white">{email}</span>.</p>
          <Link to="/login" className="btn btn-primary w-full">Return to Login</Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Enter your email address and we&apos;ll send you a link to reset your password.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" id="forgot-password-form">
            <div>
              <label htmlFor="reset-email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
              <div className="relative flex items-center">
                <MailIcon size={18} className="pointer-events-none absolute left-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                <input
                  id="reset-email"
                  type="email"
                  style={{ paddingLeft: '2.75rem' }}
                  className="input-field pl-11"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? 'Sending link...' : 'Send Reset Link'}
            </button>
          </form>
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <span>Remember your password?</span>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-3 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition-all shadow-xs cursor-pointer"
            >
              Sign in
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default ForgotPassword;
