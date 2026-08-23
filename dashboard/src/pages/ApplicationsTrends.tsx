import { useMemo, useState } from 'react';
import { 
  TrendingUp, Calendar, ArrowUpRight, BarChart3, Activity, Clock
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185'];

const getWeekNumber = (d: Date) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
};

export default function ApplicationsTrends() {
  const { filters, filteredRecords } = useFilters();
  
  const [timeAgg, setTimeAgg] = useState<'Daily'|'Weekly'|'Monthly'>('Monthly');
  const [breakdownTab, setBreakdownTab] = useState<'category'|'location'|'outreach'>('category');

  const stats = useMemo(() => {
    const trendMap = new Map();
    const breakdownMap = new Map();
    const itemMap = new Map();

    // To calculate Top Movers, we need volume over time, but for simplicity we'll just track total volume and rank them.
    filteredRecords.forEach((r: any) => {
      let dateKey = r.date.substring(0, 10);
      if (timeAgg === 'Monthly') {
        dateKey = r.date.substring(0, 7);
      } else if (timeAgg === 'Weekly') {
        const d = new Date(r.date);
        dateKey = `${d.getFullYear()}-W${getWeekNumber(d).toString().padStart(2,'0')}`;
      }
      
      trendMap.set(dateKey, (trendMap.get(dateKey) || 0) + 1);
      
      const bKey = r[breakdownTab];
      if (bKey) {
        const bMapKey = `${dateKey}|||${bKey}`;
        breakdownMap.set(bMapKey, (breakdownMap.get(bMapKey) || 0) + 1);
      }

      // Track items for Top Movers
      itemMap.set(r.opportunity, (itemMap.get(r.opportunity) || 0) + 1);
    });

    const trendData = Array.from(trendMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([Date, Applications]) => ({Date, Applications}));
    
    // Top Bins for the breakdown
    const uniqueBreakdowns = Array.from(new Set(filteredRecords.map((r: any) => r[breakdownTab]))).filter(Boolean);
    const topBreakdowns = uniqueBreakdowns.slice(0, 4);

    const breakdownData = trendData.map(t => {
      const row: any = { Date: t.Date };
      topBreakdowns.forEach(b => {
        row[b as string] = breakdownMap.get(`${t.Date}|||${b}`) || 0;
      });
      return row;
    });

    const topMovers = Array.from(itemMap.entries())
      .map(([name, val]) => ({ name, value: val }))
      .sort((a,b) => b.value - a.value)
      .slice(0, 5);

    const peakPeriod = trendData.length ? [...trendData].sort((a,b) => b.Applications - a.Applications)[0] : { Date: 'N/A', Applications: 0 };
    const avgApps = trendData.length ? Math.round(filteredRecords.length / trendData.length) : 0;

    return {
      totalApps: filteredRecords.length,
      trendData,
      breakdownData,
      topBreakdowns,
      topMovers,
      peakPeriod,
      avgApps
    };
  }, [filteredRecords, timeAgg, breakdownTab]);

  return (
    <div className="flex-1 min-h-screen pb-12">
      <Header title="Applications & Trends" subtitle="Time-series analysis and application momentum." />

      {/* KPI ROW */}
      <div className="grid grid-cols-5 gap-5 mb-6">
        <KpiCard title="Total Volume" value={stats.totalApps.toLocaleString()} icon={<Activity size={20} />} color="purple" subtext="Current filtered period" />
        <KpiCard title="Peak Period" value={stats.peakPeriod.Date} icon={<TrendingUp size={20} />} color="blue" subtext={`${stats.peakPeriod.Applications.toLocaleString()} Apps`} />
        <KpiCard title="Avg per Period" value={stats.avgApps.toLocaleString()} icon={<BarChart3 size={20} />} color="emerald" subtext={`Using ${timeAgg} aggregation`} />
        <KpiCard title="Top Mover" value={stats.topMovers[0]?.name.substring(0, 15) || 'N/A'} icon={<ArrowUpRight size={20} />} color="amber" subtext={`${stats.topMovers[0]?.value.toLocaleString()} Apps`} />
        <KpiCard title="Active Filters" value={Object.values(filters).filter(Boolean).length.toString()} icon={<Calendar size={20} />} color="rose" subtext="Applied across dashboard" />
      </div>

      {/* MAIN TREND & BRUSH */}
      <div className="glass-card p-6 h-[460px] flex flex-col relative mb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-sora font-extrabold text-[14px] text-[#0f172a]">Master Application Trend</h3>
          <div className="flex bg-[#f1f5f9] rounded-lg p-1 shadow-inner border border-black/5 gap-1">
            {['Daily', 'Weekly', 'Monthly'].map((agg) => (
              <button 
                key={agg}
                onClick={() => setTimeAgg(agg as any)}
                className={`px-3 py-1.5 text-[10px] font-extrabold rounded-md shadow-sm transition-colors ${timeAgg === agg ? 'text-white bg-[#0f172a]' : 'text-[#64748b] hover:bg-white'}`}
              >
                {agg}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 w-full -ml-4 relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMasterTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
              <XAxis dataKey="Date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
              <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#7c3aed', strokeWidth: 1.5, strokeDasharray: '4 4' }} />
              <Area type="monotone" dataKey="Applications" stroke="#7c3aed" strokeWidth={2} fillOpacity={1} fill="url(#colorMasterTrend)" dot={{ r: 3, fill: '#7c3aed', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#0f172a', stroke: '#7c3aed', strokeWidth: 4, style: { filter: 'drop-shadow(0 0 8px rgba(124,58,237,0.6))' } }} animationDuration={1000} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECONDARY ANALYSIS */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        
        {/* Trend Breakdown (Stacked Bar) */}
        <div className="col-span-8 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Dimension Breakdown Over Time</h3>
            <div className="flex gap-2">
               {['category', 'location', 'outreach'].map((tab) => (
                 <button 
                   key={tab}
                   onClick={() => setBreakdownTab(tab as any)}
                   className={`px-3 py-1 text-[10px] uppercase tracking-widest font-extrabold rounded-md border ${breakdownTab === tab ? 'bg-indigo-50 border-indigo-100 text-[#7c3aed]' : 'bg-white border-gray-100 text-[#64748b] hover:bg-gray-50'}`}
                 >
                   {tab}
                 </button>
               ))}
            </div>
          </div>
          <div className="flex-1 w-full -ml-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats.breakdownData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                 <XAxis dataKey="Date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} minTickGap={20} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                 <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.06)'}} />
                 {stats.topBreakdowns.map((b, idx) => (
                    <Bar key={b as string} dataKey={b as string} stackId="a" fill={DONUT_COLORS[idx % DONUT_COLORS.length]} animationDuration={1000} />
                 ))}
                 <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingBottom: '20px' }} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Top Movers */}
        <div className="col-span-4 glass-card p-6 h-[400px] flex flex-col relative">
          <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-5">Momentum & Top Movers</h3>
          <p className="text-[11px] font-bold text-[#64748b] mb-4">Highest volume drivers in the current filtered period.</p>
          <div className="flex-1 w-full flex flex-col gap-3 custom-scrollbar overflow-y-auto pr-2">
             {stats.topMovers.map((opp: any, idx: number) => (
               <div key={idx} className="flex items-center gap-3 group bg-[var(--color-glassBg)] border border-gray-100 p-2.5 rounded-xl hover:border-indigo-200 hover:shadow-md transition-all duration-300 hover:translate-x-1 cursor-default">
                 <div className="w-8 h-8 rounded-lg bg-[#f8fafc] group-hover:bg-[#7c3aed]/10 flex items-center justify-center text-[10px] font-extrabold text-[#64748b] group-hover:text-[#7c3aed] transition-colors duration-300">
                   0{idx + 1}
                 </div>
                 <div className="flex-1">
                    <div className="text-[11px] font-extrabold text-[var(--color-textMain)] group-hover:text-[#7c3aed] transition-colors duration-300 mb-0.5 truncate max-w-[150px]" title={opp.name}>{opp.name}</div>
                    <div className="text-[var(--color-textMuted)] font-manrope font-bold text-[10px]">{opp.value.toLocaleString()} Applications</div>
                 </div>
                 <div className="text-emerald-500 bg-emerald-50 px-2 py-1 rounded flex items-center gap-1 text-[10px] font-extrabold">
                   <TrendingUp size={10} /> Lead
                 </div>
               </div>
             ))}
          </div>
        </div>

      </div>

      {/* DYNAMIC INSIGHTS */}
      <div className="mb-4 flex items-center justify-between px-1">
        <h3 className="font-sora font-extrabold text-sm text-[#0f172a] flex items-center gap-2">
          Trend Insights
        </h3>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#7c3aed] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><TrendingUp size={12}/> Peak Activity</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               The period of <strong className="text-[#7c3aed]">{stats.peakPeriod.Date}</strong> recorded the highest activity with <strong>{stats.peakPeriod.Applications.toLocaleString()}</strong> applications.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#38bdf8] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><Clock size={12}/> Momentum Driver</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#38bdf8]">{stats.topMovers[0]?.name}</strong> shows the strongest volume momentum in the current filtered dataset.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#fbbf24] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><Activity size={12}/> Filter Impact</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               You currently have <strong>{Object.values(filters).filter(Boolean).length}</strong> active filters shaping this trend. The overall average is <strong>{stats.avgApps.toLocaleString()}</strong> apps per {timeAgg.toLowerCase()}.
            </p>
         </div>
      </div>
    </div>
  );
}
