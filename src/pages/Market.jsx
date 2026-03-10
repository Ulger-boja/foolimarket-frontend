import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Clock, TrendingUp, CheckCircle, Coins, ArrowLeft, Shield } from 'lucide-react';
import { getMarket, placeBet, resolveMarket } from '../api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function Market() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, updateUser } = useAuthStore();
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [betAmount, setBetAmount] = useState(100);
  const [betSide, setBetSide] = useState('YES');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    getMarket(id).then(setMarket).catch(() => setMarket(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!market) return <div className="text-center py-20 text-gray-500">Market not found</div>;

  const totalYes = market.totalYes || 0;
  const totalNo = market.totalNo || 0;
  const total = totalYes + totalNo || 1;
  const yesPct = Math.round((totalYes / total) * 100);
  const noPct = 100 - yesPct;
  const isResolved = market.status === 'RESOLVED';
  const isClosed = market.status === 'CLOSED' || new Date(market.closesAt) < Date.now();
  const canBet = !isResolved && !isClosed && isAuthenticated;
  const isCreator = user?.id === market.userId;

  const handleBet = async () => {
    if (!betAmount || betAmount < 10) return toast.error('Minimum bet is 10 points');
    if (betAmount > (user?.points || 0)) return toast.error('Not enough points');
    setPlacing(true);
    try {
      const { bet, user: updated } = await placeBet(market.id, { side: betSide, amount: betAmount });
      updateUser(updated);
      setMarket(prev => ({
        ...prev,
        totalYes: betSide === 'YES' ? prev.totalYes + betAmount : prev.totalYes,
        totalNo: betSide === 'NO' ? prev.totalNo + betAmount : prev.totalNo,
        bets: [...(prev.bets || []), bet],
        _count: { ...prev._count, bets: (prev._count?.bets || 0) + 1 },
      }));
      toast.success(`Bet ${betAmount} on ${betSide}!`);
      setBetAmount(100);
    } catch (e) {
      toast.error(e.message || 'Failed to place bet');
    } finally { setPlacing(false); }
  };

  const handleResolve = async (outcome) => {
    if (!confirm(`Resolve as ${outcome}? This pays out all winning bets.`)) return;
    try {
      const { market: updated } = await resolveMarket(market.id, outcome);
      setMarket(prev => ({ ...prev, ...updated, status: 'RESOLVED', outcome }));
      toast.success(`Market resolved as ${outcome}!`);
    } catch (e) { toast.error(e.message || 'Failed to resolve'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-white text-sm mb-6 transition">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-[#12122a] rounded-2xl border border-white/5 p-6">
            <h1 className="text-2xl font-bold text-white mb-2">{market.question}</h1>
            {market.description && <p className="text-gray-400 text-sm mb-4">{market.description}</p>}
            
            {market.category && (
              <span className="inline-block text-xs font-medium bg-white/5 text-gray-400 px-2.5 py-1 rounded-lg capitalize mb-4">{market.category}</span>
            )}

            {/* Probability */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold text-primary-400">{yesPct}%</span>
                <span className="text-2xl font-bold text-red-400">{noPct}%</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>Yes · {totalYes.toLocaleString()} pts</span>
                <span>No · {totalNo.toLocaleString()} pts</span>
              </div>
              <div className="h-3 bg-white/5 rounded-full overflow-hidden flex">
                <div className="bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all" style={{ width: `${yesPct}%` }} />
                <div className="bg-gradient-to-r from-red-500/60 to-red-400/60 rounded-full transition-all" style={{ width: `${noPct}%` }} />
              </div>
            </div>

            {isResolved && (
              <div className={`p-4 rounded-xl ${market.outcome === 'YES' ? 'bg-primary-500/10 border border-primary-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                <div className="flex items-center gap-2">
                  <CheckCircle size={20} className={market.outcome === 'YES' ? 'text-primary-400' : 'text-red-400'} />
                  <span className="font-semibold">Resolved: {market.outcome}</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-gray-500 mt-4 pt-4 border-t border-white/5">
              <span className="flex items-center gap-1"><Users size={12} />{market._count?.bets || 0} bets</span>
              <span className="flex items-center gap-1"><TrendingUp size={12} />{(totalYes + totalNo).toLocaleString()} total pts</span>
              <span className="flex items-center gap-1"><Clock size={12} />{isResolved ? 'Resolved' : new Date(market.closesAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Recent bets */}
          <div className="bg-[#12122a] rounded-2xl border border-white/5 p-6">
            <h2 className="font-semibold mb-4">Recent Activity</h2>
            {(market.bets || []).length === 0 ? (
              <p className="text-gray-500 text-sm">No bets yet. Be the first!</p>
            ) : (
              <div className="space-y-2">
                {(market.bets || []).slice(-20).reverse().map((bet, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${bet.side === 'YES' ? 'bg-primary-400' : 'bg-red-400'}`} />
                      <span className="text-sm text-gray-300">{bet.user?.name || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className={bet.side === 'YES' ? 'text-primary-400' : 'text-red-400'}>{bet.side}</span>
                      <span className="text-gray-500">{bet.amount.toLocaleString()} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Bet panel */}
          {canBet && (
            <div className="bg-[#12122a] rounded-2xl border border-white/5 p-5">
              <h3 className="font-semibold mb-3">Place Your Bet</h3>
              <div className="flex gap-2 mb-4">
                <button onClick={() => setBetSide('YES')}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${betSide === 'YES' ? 'bg-primary-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                  Yes {yesPct}%
                </button>
                <button onClick={() => setBetSide('NO')}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${betSide === 'NO' ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                  No {noPct}%
                </button>
              </div>
              <div className="mb-3">
                <label className="text-xs text-gray-500 mb-1 block">Amount</label>
                <div className="relative">
                  <Coins size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-yellow-400" />
                  <input type="number" value={betAmount} onChange={e => setBetAmount(Number(e.target.value))} min={10} max={user?.points || 0}
                    className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-primary-500/50" />
                </div>
              </div>
              <div className="flex gap-2 mb-4">
                {[50, 100, 250, 500].map(a => (
                  <button key={a} onClick={() => setBetAmount(a)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${betAmount === a ? 'bg-white/10 text-white' : 'bg-white/5 text-gray-500 hover:text-white'}`}>
                    {a}
                  </button>
                ))}
              </div>
              <button onClick={handleBet} disabled={placing}
                className="w-full py-3 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white rounded-xl font-semibold transition disabled:opacity-50">
                {placing ? 'Placing...' : `Bet ${betAmount} on ${betSide}`}
              </button>
              <p className="text-[11px] text-gray-600 text-center mt-2">Balance: {(user?.points || 0).toLocaleString()} pts</p>
            </div>
          )}

          {/* Creator resolve panel */}
          {isCreator && !isResolved && isClosed && (
            <div className="bg-[#12122a] rounded-2xl border border-yellow-500/20 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Shield size={16} className="text-yellow-400" />
                <h3 className="font-semibold text-yellow-400">Resolve Market</h3>
              </div>
              <p className="text-xs text-gray-500 mb-3">You created this market. Resolve it to pay out winners.</p>
              <div className="flex gap-2">
                <button onClick={() => handleResolve('YES')} className="flex-1 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition">Yes</button>
                <button onClick={() => handleResolve('NO')} className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition">No</button>
              </div>
            </div>
          )}

          {!isAuthenticated && !isResolved && (
            <div className="bg-[#12122a] rounded-2xl border border-white/5 p-5 text-center">
              <p className="text-gray-400 text-sm mb-3">Sign in to place bets</p>
              <a href="/login" className="text-primary-400 text-sm hover:underline">Login →</a>
            </div>
          )}

          {/* Market info */}
          <div className="bg-[#12122a] rounded-2xl border border-white/5 p-5">
            <h3 className="font-semibold mb-3 text-sm">Market Info</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-gray-500">Created by</span><span>{market.user?.name || 'Unknown'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Created</span><span>{new Date(market.createdAt).toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Closes</span><span>{new Date(market.closesAt).toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Volume</span><span>{(totalYes + totalNo).toLocaleString()} pts</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
