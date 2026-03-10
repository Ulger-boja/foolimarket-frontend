import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMarket } from '../api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const CATEGORIES = ['politics', 'sports', 'crypto', 'entertainment', 'science', 'other'];

export default function CreateMarket() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [form, setForm] = useState({ question: '', description: '', category: 'other', closesAt: '' });
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthenticated) { navigate('/login'); return null; }

  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.question.length < 10) return toast.error('Question too short');
    if (!form.closesAt) return toast.error('Set a closing date');
    setSubmitting(true);
    try {
      const market = await createMarket(form);
      toast.success('Market created!');
      navigate(`/market/${market.id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to create');
    } finally { setSubmitting(false); }
  };

  // Default closing date: 7 days from now
  const minDate = new Date().toISOString().split('T')[0];
  const defaultDate = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Create a Market</h1>
      <form onSubmit={handleSubmit} className="bg-[#12122a] rounded-2xl border border-white/5 p-6 space-y-5">
        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Question *</label>
          <input type="text" value={form.question} onChange={e => update('question', e.target.value)} placeholder="Will Bitcoin reach $100K by 2027?"
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50" maxLength={200} />
          <p className="text-[11px] text-gray-600 mt-1">Must be a yes/no question</p>
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Description</label>
          <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={3} placeholder="Add context, resolution criteria..."
            className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-primary-500/50 resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Category</label>
            <select value={form.category} onChange={e => update('category', e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50 capitalize">
              {CATEGORIES.map(c => <option key={c} value={c} className="bg-[#12122a]">{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1.5 block">Closes on *</label>
            <input type="date" value={form.closesAt || defaultDate} onChange={e => update('closesAt', e.target.value)} min={minDate}
              className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
          </div>
        </div>
        <button type="submit" disabled={submitting}
          className="w-full py-3 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white rounded-xl font-semibold transition disabled:opacity-50">
          {submitting ? 'Creating...' : 'Create Market'}
        </button>
      </form>
    </div>
  );
}
