import { useState, useEffect } from 'react';
import { Coins, TrendingUp, BarChart3, Trophy } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { getMe } from '../api';

export default function Profile() {
  const { user, isAuthenticated, updateUser } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) getMe().then(updateUser).catch(() => {});
  }, []);

  if (!isAuthenticated) return <div className="text-center py-20 text-gray-500">Please sign in</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-[#12122a] rounded-2xl border border-white/5 p-6 text-center mb-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center text-white text-2xl font-bold mb-3">
          {(user?.name || '?')[0].toUpperCase()}
        </div>
        <h1 className="text-xl font-bold">{user?.name}</h1>
        <p className="text-gray-500 text-sm">{user?.email}</p>
        <p className="text-xs text-gray-600 mt-1">Joined {new Date(user?.createdAt).toLocaleDateString()}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#12122a] rounded-xl border border-white/5 p-4 text-center">
          <Coins size={20} className="mx-auto text-yellow-400 mb-1" />
          <p className="text-lg font-bold text-yellow-400">{(user?.points || 0).toLocaleString()}</p>
          <p className="text-[10px] text-gray-500">Points</p>
        </div>
        <div className="bg-[#12122a] rounded-xl border border-white/5 p-4 text-center">
          <BarChart3 size={20} className="mx-auto text-primary-400 mb-1" />
          <p className="text-lg font-bold">{user?._count?.bets || 0}</p>
          <p className="text-[10px] text-gray-500">Total Bets</p>
        </div>
        <div className="bg-[#12122a] rounded-xl border border-white/5 p-4 text-center">
          <Trophy size={20} className="mx-auto text-green-400 mb-1" />
          <p className="text-lg font-bold">{user?.wins || 0}</p>
          <p className="text-[10px] text-gray-500">Wins</p>
        </div>
        <div className="bg-[#12122a] rounded-xl border border-white/5 p-4 text-center">
          <TrendingUp size={20} className="mx-auto text-accent-500 mb-1" />
          <p className="text-lg font-bold">{user?._count?.markets || 0}</p>
          <p className="text-[10px] text-gray-500">Markets Created</p>
        </div>
      </div>
    </div>
  );
}
