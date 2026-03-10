import { Link, useLocation } from 'react-router-dom';
import { TrendingUp, Trophy, Plus, User, LogOut, Coins } from 'lucide-react';
import useAuthStore from '../store/authStore';

export default function Navbar() {
  const { pathname } = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const active = (p) => pathname === p ? 'text-primary-400' : 'text-gray-400 hover:text-white';

  return (
    <nav className="sticky top-0 z-50 bg-[#0d0d1a]/90 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <TrendingUp size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg hidden sm:block">FooliMarket</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link to="/" className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${active('/')}`}>Markets</Link>
            <Link to="/leaderboard" className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1 ${active('/leaderboard')}`}>
              <Trophy size={14} /> Leaderboard
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
                <Coins size={14} className="text-yellow-400" />
                <span className="text-sm font-semibold text-yellow-400">{(user?.points || 0).toLocaleString()}</span>
              </div>
              <Link to="/create" className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition">
                <Plus size={14} /> Create
              </Link>
              <Link to="/profile" className={`p-2 rounded-lg transition ${active('/profile')}`}>
                <User size={18} />
              </Link>
              <button onClick={logout} className="p-2 rounded-lg text-gray-400 hover:text-red-400 transition">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link to="/login" className="bg-white/10 hover:bg-white/15 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
