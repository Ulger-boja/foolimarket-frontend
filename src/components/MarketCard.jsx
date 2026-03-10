import { Link } from 'react-router-dom';
import { Users, Clock, TrendingUp, CheckCircle } from 'lucide-react';

function timeLeft(date) {
  const diff = new Date(date) - Date.now();
  if (diff <= 0) return 'Ended';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  if (d > 0) return `${d}d ${h}h left`;
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m left`;
}

export default function MarketCard({ market }) {
  const totalYes = market.totalYes || 0;
  const totalNo = market.totalNo || 0;
  const total = totalYes + totalNo || 1;
  const yesPct = Math.round((totalYes / total) * 100);
  const noPct = 100 - yesPct;
  const isResolved = market.status === 'RESOLVED';
  const isClosed = market.status === 'CLOSED' || new Date(market.closesAt) < Date.now();

  const CATEGORY_COLORS = {
    politics: 'bg-blue-500/10 text-blue-400',
    sports: 'bg-green-500/10 text-green-400',
    crypto: 'bg-yellow-500/10 text-yellow-400',
    entertainment: 'bg-pink-500/10 text-pink-400',
    science: 'bg-purple-500/10 text-purple-400',
    other: 'bg-gray-500/10 text-gray-400',
  };

  return (
    <Link to={`/market/${market.id}`} className="block bg-[#12122a] rounded-2xl border border-white/5 p-5 hover:border-white/10 hover:bg-[#15153a] transition-all group">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-semibold text-white group-hover:text-primary-400 transition leading-snug">{market.question}</h3>
        {isResolved && (
          <span className="shrink-0 flex items-center gap-1 text-xs font-medium bg-primary-500/10 text-primary-400 px-2 py-1 rounded-lg">
            <CheckCircle size={12} /> {market.outcome === 'YES' ? 'Yes' : 'No'}
          </span>
        )}
      </div>

      {market.category && (
        <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-md mb-3 capitalize ${CATEGORY_COLORS[market.category] || CATEGORY_COLORS.other}`}>
          {market.category}
        </span>
      )}

      {/* Probability bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-primary-400 font-semibold">{yesPct}% Yes</span>
          <span className="text-red-400 font-semibold">{noPct}% No</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden flex">
          <div className="bg-primary-500 rounded-full transition-all" style={{ width: `${yesPct}%` }} />
          <div className="bg-red-500/60 rounded-full transition-all" style={{ width: `${noPct}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1"><Users size={12} />{market._count?.bets || 0} bets</span>
        <span className="flex items-center gap-1"><TrendingUp size={12} />{(totalYes + totalNo).toLocaleString()} pts</span>
        <span className="flex items-center gap-1">
          <Clock size={12} />
          {isResolved ? 'Resolved' : isClosed ? 'Closed' : timeLeft(market.closesAt)}
        </span>
      </div>
    </Link>
  );
}
