import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Flame, Clock, CheckCircle, Search, Plus } from 'lucide-react';
import { getMarkets } from '../api';
import MarketCard from '../components/MarketCard';
import useAuthStore from '../store/authStore';

const TABS = [
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'newest', label: 'New', icon: Clock },
  { id: 'resolved', label: 'Resolved', icon: CheckCircle },
];

const CATEGORIES = ['all', 'politics', 'sports', 'crypto', 'entertainment', 'science', 'other'];

export default function Home() {
  const { isAuthenticated } = useAuthStore();
  const [tab, setTab] = useState('trending');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getMarkets({ sort: tab, category: category === 'all' ? undefined : category, search: search || undefined })
      .then(d => setMarkets(d.markets || []))
      .catch(() => setMarkets([]))
      .finally(() => setLoading(false));
  }, [tab, category]);

  useEffect(() => {
    const t = setTimeout(() => {
      getMarkets({ sort: tab, category: category === 'all' ? undefined : category, search: search || undefined })
        .then(d => setMarkets(d.markets || []))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-3 bg-gradient-to-r from-primary-400 via-accent-500 to-primary-400 bg-clip-text text-transparent">
          Predict the Future
        </h1>
        <p className="text-gray-400 max-w-lg mx-auto mb-6">
          Create markets, place bets with play money, and prove you're the best forecaster.
        </p>
        {isAuthenticated && (
          <Link to="/create" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-medium transition">
            <Plus size={18} /> Create a Market
          </Link>
        )}
      </div>

      {/* Search + Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t.id ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search markets..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50" />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition ${category === c ? 'bg-primary-600/20 text-primary-400' : 'bg-white/5 text-gray-500 hover:text-gray-300'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#12122a] rounded-2xl border border-white/5 p-5 animate-pulse">
              <div className="h-5 bg-white/5 rounded w-3/4 mb-3" />
              <div className="h-2 bg-white/5 rounded-full mb-3" />
              <div className="h-4 bg-white/5 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : markets.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">No markets yet. Be the first!</p>
          {isAuthenticated && (
            <Link to="/create" className="text-primary-400 hover:underline text-sm">Create a market →</Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {markets.map(m => <MarketCard key={m.id} market={m} />)}
        </div>
      )}
    </div>
  );
}
