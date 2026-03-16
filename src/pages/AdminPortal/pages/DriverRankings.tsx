// ─── Driver Performance Rankings (Staff View) ────────────────────────────────
// This internal module allows administrators to audit the driver leaderboard.
// It displays the weighted scores of all drivers, based on the park's 
// proprietary ranking formula (Customer Rating, Experience, etc.).

import React, { useEffect, useState } from 'react';
import { Trophy, Star, Award, Info, TrendingUp } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils';

export default function DriverRankings() {
  // ─── COMPONENT STATE ──────────────────────────────────────────────────────
  
  // rankings: list of drivers sorted by their internal performance score
  const [rankings, setRankings] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);

  /**
   * fetchRankings
   * Pulls the calculated leaderboard data from the analytics engine.
   */
  const fetchRankings = async () => {
    setLoading(true);
    try {
      const data = await api.getRankings();
      setRankings(data.rankings);
    } catch (error) {
      console.error("Failed to fetch rankings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* ─── LEFT COLUMN: LEADERBOARD TABLE ─────────────────────────────────── */}
      <div className="lg:col-span-2 space-y-6">
        <div className="glass-card overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-safari-gold" />
              Administrative Leaderboard
            </h2>
            <span className="text-xs text-slate-500 font-medium">Last Recalculation: Today, 09:00 AM</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Rank</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Driver Profile</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Avg Rating</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Vol. (Safaris)</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Agg. Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  // Loading Indicator
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-safari-gold">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current"></div>
                      </div>
                    </td>
                  </tr>
                ) : rankings.length === 0 ? (
                  // Empty State
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">Data currently unavailable.</td>
                  </tr>
                ) : rankings.map((driver, index) => (
                  <tr key={driver.id} className="hover:bg-slate-50 transition-colors group">
                    {/* Rank Badge: Gold/Silver/Bronze for Top 3 */}
                    <td className="px-6 py-4">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                        index === 0 ? "bg-safari-gold text-safari-dark ring-4 ring-safari-gold/10" : 
                        index === 1 ? "bg-slate-200 text-slate-800" :
                        index === 2 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
                      )}>
                        {index + 1}
                      </div>
                    </td>
                    
                    {/* Driver Identity */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-safari-gold border border-slate-200">
                          {driver.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-sm font-bold text-slate-900 group-hover:text-safari-gold transition-colors">{driver.name || 'Unknown'}</span>
                      </div>
                    </td>
                    
                    {/* Public Rating */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-safari-gold fill-safari-gold" />
                        <span className="text-sm font-bold text-slate-900">{driver.rating}</span>
                      </div>
                    </td>
                    
                    {/* Safari count (volume of experience) */}
                    <td className="px-6 py-4 font-mono text-xs">
                      <span className="text-sm text-slate-700 font-medium px-2 py-0.5 rounded bg-slate-50">{driver.totalSafaris}</span>
                    </td>
                    
                    {/* Calculated Internal Score (0-100) */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-black text-safari-gold">{driver.rankingScore}</span>
                        <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-safari-gold transition-all duration-1000" style={{ width: `${driver.rankingScore}%` }}></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ─── RIGHT COLUMN: FORMULA AUDIT ─────────────────────────────────────── */}
      <div className="space-y-6">
        {/* Breakdown of how the SCORE is determined */}
        <div className="glass-card p-6 border-l-4 border-safari-gold bg-safari-gold/5">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-safari-gold" />
            <h3 className="font-bold text-slate-900">Score Weighting Model</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed font-medium mb-6">
            Ranks are recalculated every 24 hours based on the following weighted variables:
          </p>
          
          <div className="space-y-5">
            {[
              { label: 'Customer Rating (Star average)', weight: 40 },
              { label: 'Completion Rate (No-show penalties)', weight: 30 },
              { label: 'Tenure (Experience multiplier)', weight: 20 },
              { label: 'Fleet Quality (Jeep maintenance)', weight: 10 },
            ].map((weight) => (
              <div key={weight.label} className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-slate-500">{weight.label}</span>
                  <span className="text-safari-gold">{weight.weight}%</span>
                </div>
                <div className="w-full h-1 bg-white border border-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-safari-gold" style={{ width: `${weight.weight}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits for top-tier drivers */}
        <div className="glass-card p-6 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-safari-gold" />
            Elite Tier Benefits
          </h3>
          <ul className="space-y-3">
            {[
              'Priority algorithmic dispatch',
              'Premium Verified Badge on App',
              'Reduced platform commission',
              'First-pick for VIP Guest Safaris'
            ].map((perk) => (
              <li key={perk} className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                <div className="w-1.5 h-1.5 rounded-full bg-safari-gold ring-2 ring-safari-gold/20"></div>
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
