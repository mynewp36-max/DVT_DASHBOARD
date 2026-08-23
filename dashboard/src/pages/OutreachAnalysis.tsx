import { useMemo, useState } from 'react';
import { 
  PieChart, Activity, AlertCircle, ArrowRight, CheckCircle2, TrendingUp
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Legend
} from 'recharts';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185'];

const Drawer = ({ isOpen, onClose, channelName, allRecords }: any) => {
  if (!isOpen) return null;
  
  const oppRecords = allRecords.filter((r: any) => r.outreach === channelName);
  const totalApps = oppRecords.length;
  
  const oppMap = new Map();
  oppRecords.forEach((r: any) => {
    oppMap.set(r.opportunity, (oppMap.get(r.opportunity) || 0) + 1);
  });
  
  const sortedOpps = Array.from(oppMap.entries()).sort((a,b) => b[1] - a[1]);
  const topOpps = sortedOpps.slice(0, 5);

  return (
    <>
      <div className="fixed inset-0 bg-[#0f172a]/20 backdrop-blur-sm z-50 transition-opacity" onClick={onClose}></div>
      <div className="fixed top-0 right-0 h-full w-[450px] bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out border-l border-gray-100">
        <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gradient-to-br from-indigo-50/50 to-white">
          <div>
            <div className="text-[10px] font-extrabold text-[#7c3aed] uppercase tracking-widest mb-1">Outreach Stage Detail</div>
            <h2 className="text-xl font-sora font-extrabold text-[#0f172a] leading-tight pr-4">{channelName}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
            <Activity size={20} />
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-6">
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="text-[11px] font-extrabold text-[#64748b] mb-1">Total Volume</div>
                 <div className="text-2xl font-manrope font-extrabold text-[#0f172a]">{totalApps.toLocaleString()}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="text-[11px] font-extrabold text-[#64748b] mb-1">Share of Total</div>
                 <div className="text-2xl font-manrope font-extrabold text-[#7c3aed]">{((totalApps / (allRecords.length||1))*100).toFixed(1)}%</div>
              </div>
           </div>

           <div>
             <h3 className="text-sm font-sora font-extrabold text-[#0f172a] mb-3">Top Opportunities</h3>
             <div className="flex flex-col gap-3">
               {topOpps.map((opp, idx) => (
                 <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-md bg-indigo-50 text-indigo-500 flex items-center justify-center text-[10px] font-extrabold">0{idx+1}</div>
                     <div className="text-[12px] font-bold text-[#0f172a] max-w-[200px] truncate" title={opp[0]}>{opp[0]}</div>
                   </div>
                   <div className="font-manrope font-extrabold text-[13px] text-[#64748b]">{opp[1]} apps</div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>
    </>
  );
};

export default function OutreachAnalysis() {
  const { filters, toggleFilter, filteredRecords } = useFilters();
  
  const [drawerChannel, setDrawerChannel] = useState<string | null>(null);

  const stats = useMemo(() => {
    const outMap = new Map();
    const crossMap = new Map();

    filteredRecords.forEach((r: any) => {
      outMap.set(r.outreach, (outMap.get(r.outreach) || 0) + 1);
      
      const bKey = r.category;
      if (bKey) {
        const crossKey = `${r.outreach}|||${bKey}`;
        crossMap.set(crossKey, (crossMap.get(crossKey) || 0) + 1);
      }
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);
    const sortedOuts = sortMap(outMap);
    
    const uniqueCats = Array.from(new Set(filteredRecords.map((r: any) => r.category))).filter(Boolean);
    const topCats = uniqueCats.slice(0, 5);

    const breakdownData = sortedOuts.map(o => {
      const row: any = { Outreach: o.name };
      topCats.forEach(b => {
        row[b as string] = crossMap.get(`${o.name}|||${b}`) || 0;
      });
      return row;
    });

    return {
      totalApps: filteredRecords.length,
      topOut: sortedOuts[0] || {name: 'N/A', value: 0},
      bottomOut: sortedOuts[sortedOuts.length-1] || {name: 'N/A', value: 0},
      avgOut: sortedOuts.length ? Math.round(filteredRecords.length / sortedOuts.length) : 0,
      sortedOuts,
      breakdownData,
      topCats
    };
  }, [filteredRecords]);

  const handleOutreachClick = (outName: string) => {
    toggleFilter('outreach', outName);
    if (filters.outreach !== outName) {
       setDrawerChannel(outName);
    } else {
       setDrawerChannel(null);
    }
  };

  return (
    <div className="flex-1 min-h-screen pb-12 relative">
      <Header title="Outreach Analysis" subtitle="Deep dive into engagement stages and channel conversion." />
      <Drawer isOpen={!!drawerChannel} onClose={() => setDrawerChannel(null)} channelName={drawerChannel} allRecords={filteredRecords} />

      {/* KPI ROW */}
      <div className="grid grid-cols-4 gap-5 mb-6">
        <KpiCard title="Total Influenced Apps" value={stats.totalApps.toLocaleString()} icon={<Activity size={20} />} color="purple" subtext="Current filtered period" />
        <KpiCard title="Top Channel/Stage" value={stats.topOut.name} icon={<CheckCircle2 size={20} />} color="emerald" subtext={`${stats.topOut.value.toLocaleString()} Apps`} />
        <KpiCard title="Average per Channel" value={stats.avgOut.toLocaleString()} icon={<PieChart size={20} />} color="blue" subtext="Across active channels" />
        <KpiCard title="Lowest Volume" value={stats.bottomOut.name} icon={<AlertCircle size={20} />} color="rose" subtext={`${stats.bottomOut.value.toLocaleString()} Apps`} />
      </div>

      {/* MAIN ANALYSIS */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Primary Setting Comparison */}
        <div className="col-span-5 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Stage Performance Ranking</h3>
          </div>
          <div className="flex-1 w-full flex flex-col gap-4 custom-scrollbar overflow-y-auto pr-2">
             {stats.sortedOuts.map((out: any, idx: number) => {
               const isSelected = filters.outreach === out.name;
               return (
               <div key={idx} className="flex items-center gap-3 cursor-pointer group" onClick={() => handleOutreachClick(out.name)}>
                 <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-extrabold transition-colors ${isSelected ? 'bg-[#f43f5e] text-white shadow-md' : 'bg-rose-50 text-[#f43f5e] group-hover:bg-[#f43f5e]/20'}`}>
                   {idx + 1}
                 </div>
                 <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-extrabold mb-1">
                       <span className={`truncate max-w-[180px] ${isSelected ? 'text-[#f43f5e]' : 'text-[#0f172a]'}`} title={out.name}>{out.name}</span>
                       <span className="text-[#64748b] font-manrope text-[12px]">{out.value.toLocaleString()}</span>
                    </div>
                    <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                       <div className={`h-full rounded-full transition-all duration-500 shadow-sm ${isSelected ? 'bg-[#7c3aed]' : 'bg-[#f43f5e]'}`} style={{ width: `${(out.value / (stats.topOut.value||1)) * 100}%` }}></div>
                    </div>
                 </div>
                 <div className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 group-hover:text-[#f43f5e]">
                    <ArrowRight size={14} />
                 </div>
               </div>
             )})}
          </div>
        </div>

        {/* Cross Analysis Matrix */}
        <div className="col-span-7 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Channel × Category Cross-Analysis</h3>
          </div>
          <div className="flex-1 w-full -ml-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats.breakdownData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                 <XAxis dataKey="Outreach" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 700 }} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                 <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.04)'}} />
                 {stats.topCats.map((b, idx) => (
                    <Bar 
                      key={b as string} 
                      dataKey={b as string} 
                      stackId="a"
                      fill={DONUT_COLORS[(idx + 2) % DONUT_COLORS.length]} 
                      radius={[0, 0, 0, 0]} 
                      onClick={(e: any) => { toggleFilter('outreach', e.payload.Outreach); toggleFilter('category', b as string); }}
                    />
                 ))}
                 <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingBottom: '20px' }} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* DYNAMIC INSIGHTS */}
      <div className="mb-4 flex items-center justify-between px-1">
         <h3 className="font-sora font-extrabold text-sm text-[var(--color-textMain)] flex items-center gap-2">
            Outreach Insights
         </h3>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#7c3aed] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><CheckCircle2 size={12}/> Volume Leader</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               The <strong className="text-[#7c3aed]">{stats.topOut.name}</strong> stage currently dominates outreach with <strong>{stats.topOut.value.toLocaleString()}</strong> applications.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#38bdf8] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><TrendingUp size={12}/> Overall Contribution</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               This leading stage accounts for <strong>{((stats.topOut.value / (stats.totalApps||1)) * 100).toFixed(1)}%</strong> of the filtered volume, showing a high concentration of engagement.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#f43f5e] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><AlertCircle size={12}/> Underperforming</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#f43f5e]">{stats.bottomOut.name}</strong> has the lowest application activity. Review targeting or funnel friction for this specific stage.
            </p>
         </div>
      </div>

    </div>
  );
}
