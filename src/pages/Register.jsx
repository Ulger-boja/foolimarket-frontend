import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.length < 2) return toast.error('Name too short');
    if (form.password.length < 6) return toast.error('Password must be 6+ characters');
    setLoading(true);
    try {
      const { user, token } = await registerApi(form);
      login(user, token);
      toast.success(`Welcome ${user.name}! You start with 1,000 points.`);
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-center mb-6">Create Account</h1>
      <form onSubmit={handleSubmit} className="bg-[#12122a] rounded-2xl border border-white/5 p-6 space-y-4">
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Name</label>
          <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Email</label>
          <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Password</label>
          <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={6}
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white rounded-xl font-semibold transition disabled:opacity-50">
          {loading ? 'Creating...' : 'Create Account & Get 1,000 pts'}
        </button>
        <p className="text-center text-sm text-gray-500">Already have an account? <Link to="/login" className="text-primary-400 hover:underline">Sign In</Link></p>
      </form>
    </div>
  );
}
