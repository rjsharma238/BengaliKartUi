import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Reset = () => {
  const { token: routeToken } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    token: routeToken || '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [serverMsg, setServerMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setServerMsg('');

    if (!form.token) {
      setError('Reset token is missing');
      return;
    }
    if (!form.password || !form.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    const res = await resetPassword(form.token, form.password);
    setSubmitting(false);

    if (res.success) {
      setServerMsg(res.data?.message || 'Password reset successful. You can now sign in.');
      // Redirect to login after a short delay
      setTimeout(() => navigate('/auth/login', { replace: true }), 1200);
    } else {
      setError(res.error || 'Failed to reset password');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Reset password</h1>

        {serverMsg && (
          <div className="mb-4 rounded-md bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
            {serverMsg}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          {!routeToken && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reset token</label>
              <input
                type="text"
                name="token"
                value={form.token}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                placeholder="Paste your reset token"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Dev hint: token is returned by the Forgot page response in development.
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm new password</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 rounded-md disabled:opacity-50"
          >
            {submitting ? 'Resetting...' : 'Reset password'}
          </button>

          <div className="text-center mt-4">
            <Link to="/auth/login" className="text-sm text-purple-600 hover:text-purple-700">
              Back to Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Reset;