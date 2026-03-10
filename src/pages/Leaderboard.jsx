import { useState, useEffect } from 'react';
import { Trophy, Medal, TrendingUp, Coins } from 'lucide-react';
import { getLeaderboard } from '../api';
import useAuthStore from '../store/authStore';

const PODIUM_COLORS = ['from-yellow-500 to-amber-500', 'from-gray-300 to-gray-400', 'from-amber-600 to-amber-700'];

export default function Leaderboard() {
  const { user } = useAuthStore();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard().then(d => setLeaders(d.leaderboard || []))
      .catch(() => setLeaders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <Trophy size={40} className="mx-auto text-yellow-400 mb-3" />
        <h1 className="text-3xl font-extrabold">Leaderboard</h1>
        <p className="text-gray-500 text-sm mt-1">Top forecasters by points</p>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-[#12122a] rounded-xl animate-pulse" />)}</div>
      ) : leaders.length === 0 ? (
        <p className="text-center text-gray-500 py-10">No users yet. Start betting!</p>
      ) : (
        <div className="space-y-2">
          {leaders.map((entry, i) => {
            const isMe = user?.id === entry.id;
            const rank = i + 1;
            return (
              <div key={entry.id} className={`flex items-center gap-4 p-4 rounded-xl transition ${isMe ? 'bg-primary-900/20 border border-primary-500/20' : 'bg-[#12122a] border border-white/5 hover:border-white/10'}`}>
                {/* Rank */}
                <div className="w-10 text-center shrink-0">
                  {rank <= 3 ? (
                    <div className={`w-8 h-8 mx-auto rounded-full bg-gradient-to-br ${PODIUM_COLORS[rank - 1]} flex items-center justify-center`}>
                      <Medal size={16} className="text-white" />
                    </div>
                  ) : (
                    <span className="text-gray-500 font-bold text-sm">#{rank}</span>
                  )}
                </div>

                {/* Avatar + Name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {(entry.name || '?')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-semibold text-sm truncate ${isMe ? 'text-primary-400' : 'text-white'}`}>
                      {entry.name} {isMe && <span className="text-xs text-primary-500">(you)</span>}
                    </p>
                    <p className="text-[11px] text-gray-500">{entry._count?.bets || 0} bets · {entry.wins || 0} wins</p>
                  </div>
                </div>

                {/* Points */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Coins size={16} className="text-yellow-400" />
                  <span className="font-bold text-yellow-400">{entry.points.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
