import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as loginApi } from '../api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user, token } = await loginApi(form);
      login(user, token);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-center mb-6">Sign In</h1>
      <form onSubmit={handleSubmit} className="bg-[#12122a] rounded-2xl border border-white/5 p-6 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Email</label>
          <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Password</label>
          <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold transition disabled:opacity-50">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
        <p className="text-center text-sm text-gray-500">Don't have an account? <Link to="/register" className="text-primary-400 hover:underline">Register</Link></p>
      </form>
    </div>
  );
}
