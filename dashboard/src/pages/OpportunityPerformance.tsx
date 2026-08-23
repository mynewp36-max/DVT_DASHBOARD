import { useMemo, useState } from 'react';
import { 
  BarChart3, Trophy, AlertCircle, MapPin, Briefcase, Users,
  X, ArrowRight, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart as RechartsPieChart, Pie, Cell as PieCell, Legend
} from 'recharts';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185'];

// --- Helper Functions ---
const getWeekNumber = (d: Date) => {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
};

const Drawer = ({ isOpen, onClose, oppName, allRecords }: any) => {
  if (!isOpen) return null;
  
  const oppRecords = allRecords.filter((r: any) => r.opportunity === oppName);
  const totalApps = oppRecords.length;
  
  const catMap = new Map();
  const locMap = new Map();
  const outMap = new Map();
  
  oppRecords.forEach((r: any) => {
    catMap.set(r.category, (catMap.get(r.category) || 0) + 1);
    locMap.set(r.location, (locMap.get(r.location) || 0) + 1);
    outMap.set(r.outreach, (outMap.get(r.outreach) || 0) + 1);
  });
  
  const topCat = Array.from(catMap.entries()).sort((a,b) => b[1] - a[1])[0] || ['N/A', 0];
  const topLoc = Array.from(locMap.entries()).sort((a,b) => b[1] - a[1])[0] || ['N/A', 0];
  const topOut = Array.from(outMap.entries()).sort((a,b) => b[1] - a[1])[0] || ['N/A', 0];

  return (
    <>
      <div className="fixed inset-0 bg-[#0f172a]/20 backdrop-blur-sm z-50 transition-opacity" onClick={onClose}></div>
      <div className="fixed top-0 right-0 h-full w-[450px] bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out border-l border-gray-100">
        <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gradient-to-br from-indigo-50/50 to-white">
          <div>
            <div className="text-[10px] font-extrabold text-[#7c3aed] uppercase tracking-widest mb-1">Opportunity Detail</div>
            <h2 className="text-xl font-sora font-extrabold text-[#0f172a] leading-tight pr-4">{oppName}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-6">
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="text-[11px] font-extrabold text-[#64748b] mb-1">Total Applications</div>
                 <div className="text-2xl font-manrope font-extrabold text-[#0f172a]">{totalApps.toLocaleString()}</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                 <div className="text-[11px] font-extrabold text-[#64748b] mb-1">Share of Total</div>
                 <div className="text-2xl font-manrope font-extrabold text-[#7c3aed]">{((totalApps / (allRecords.length||1))*100).toFixed(1)}%</div>
              </div>
           </div>

           <div>
             <h3 className="text-sm font-sora font-extrabold text-[#0f172a] mb-3">Performance Breakdown</h3>
             <div className="flex flex-col gap-3">
               <div className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center"><Briefcase size={14}/></div>
                   <div>
                     <div className="text-[10px] font-extrabold text-[#64748b] uppercase tracking-widest">Primary Category</div>
                     <div className="text-[13px] font-bold text-[#0f172a]">{topCat[0]}</div>
                   </div>
                 </div>
                 <div className="font-manrope font-extrabold text-sm">{topCat[1]} apps</div>
               </div>
               
               <div className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-emerald-50 text-emerald-500 flex items-center justify-center"><MapPin size={14}/></div>
                   <div>
                     <div className="text-[10px] font-extrabold text-[#64748b] uppercase tracking-widest">Top Location Setup</div>
                     <div className="text-[13px] font-bold text-[#0f172a]">{topLoc[0]}</div>
                   </div>
                 </div>
                 <div className="font-manrope font-extrabold text-sm">{topLoc[1]} apps</div>
               </div>

               <div className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-md bg-rose-50 text-rose-500 flex items-center justify-center"><Activity size={14}/></div>
                   <div>
                     <div className="text-[10px] font-extrabold text-[#64748b] uppercase tracking-widest">Best Outreach Channel</div>
                     <div className="text-[13px] font-bold text-[#0f172a]">{topOut[0]}</div>
                   </div>
                 </div>
                 <div className="font-manrope font-extrabold text-sm">{topOut[1]} apps</div>
               </div>
             </div>
           </div>
        </div>
        
        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <button onClick={onClose} className="w-full py-3 bg-[#0f172a] text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2">
            Close Panel
          </button>
        </div>
      </div>
    </>
  );
};

export default function OpportunityPerformance() {
  const { filters, toggleFilter, filteredRecords } = useFilters();
  
  // Local UI States
  const [topN, setTopN] = useState<number>(10);
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [timeAgg, setTimeAgg] = useState<'Daily'|'Weekly'|'Monthly'>('Monthly');
  const [drawerOpp, setDrawerOpp] = useState<string | null>(null);

  // Dynamic Metrics Calculation
  const stats = useMemo(() => {
    const oppMap = new Map();
    const catMap = new Map();
    const locMap = new Map();
    const outMap = new Map();
    const trendMap = new Map();
    
    // For Cross Analysis: Category x Outreach
    const crossMap = new Map();

    filteredRecords.forEach((r: any) => {
      oppMap.set(r.opportunity, (oppMap.get(r.opportunity) || 0) + 1);
      catMap.set(r.category, (catMap.get(r.category) || 0) + 1);
      locMap.set(r.location, (locMap.get(r.location) || 0) + 1);
      outMap.set(r.outreach, (outMap.get(r.outreach) || 0) + 1);
      
      const crossKey = `${r.category}|||${r.outreach}`;
      crossMap.set(crossKey, (crossMap.get(crossKey) || 0) + 1);
      
      if (r.date) {
        let dateKey = r.date.substring(0, 10); // Daily
        if (timeAgg === 'Monthly') {
          dateKey = r.date.substring(0, 7);
        } else if (timeAgg === 'Weekly') {
          const d = new Date(r.date);
          dateKey = `${d.getFullYear()}-W${getWeekNumber(d).toString().padStart(2,'0')}`;
        }
        trendMap.set(dateKey, (trendMap.get(dateKey) || 0) + 1);
      }
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);

    let sortedOpps = sortMap(oppMap);
    if (sortAsc) sortedOpps = sortedOpps.reverse();
    
    const sortedCats = sortMap(catMap);
    const sortedLocs = sortMap(locMap);
    const sortedOuts = sortMap(outMap);
    
    const totalApps = filteredRecords.length;
    const avgApps = sortedOpps.length ? Math.round(totalApps / sortedOpps.length) : 0;

    const trendData = Array.from(trendMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([Date, Applications]) => ({Date, Applications}));

    // Build Matrix Data (Categories as rows, Outreach as cols)
    const topCategories = sortedCats.slice(0,4).map(c => c.name);
    const topOutreaches = sortedOuts.slice(0,4).map(o => o.name);
    
    const matrixData = topCategories.map(cat => {
      const row: any = { category: cat };
      topOutreaches.forEach(out => {
        row[out] = crossMap.get(`${cat}|||${out}`) || 0;
      });
      return row;
    });

    return {
      totalApps,
      totalOpps: sortedOpps.length,
      topOpp: sortedOpps[sortAsc ? sortedOpps.length-1 : 0] || {name: 'N/A', value: 0},
      bottomOpp: sortedOpps[sortAsc ? 0 : sortedOpps.length-1] || {name: 'N/A', value: 0},
      avgApps,
      topCat: sortedCats[0] || {name: 'N/A', value: 0},
      sortedOpps,
      sortedCats,
      sortedLocs,
      sortedOuts,
      trendData,
      matrixData,
      matrixCols: topOutreaches
    };
  }, [filteredRecords, sortAsc, timeAgg]);

  // Drawer Handler
  const handleOppClick = (oppName: string) => {
    toggleFilter('opportunity', oppName);
    if (filters.opportunity !== oppName) {
       setDrawerOpp(oppName);
    } else {
       setDrawerOpp(null);
    }
  };

  return (
    <div className="flex-1 min-h-screen pb-12 relative">
      <Header title="Opportunity Performance" subtitle="Deep-dive analysis of opportunities, categories, and outreach effectiveness." />
      <Drawer isOpen={!!drawerOpp} onClose={() => setDrawerOpp(null)} oppName={drawerOpp} allRecords={filteredRecords} />

      {/* KPI ROW */}
      <div className="grid grid-cols-6 gap-5 mb-6">
        <KpiCard title="Total Applications" value={stats.totalApps.toLocaleString()} icon={<Users size={20} />} color="purple" subtext="In current view" />
        <KpiCard title="Active Opportunities" value={stats.totalOpps.toLocaleString()} icon={<Briefcase size={20} />} color="blue" subtext="Receiving applications" />
        <KpiCard title="Avg per Opportunity" value={stats.avgApps.toLocaleString()} icon={<BarChart3 size={20} />} color="emerald" subtext="Applications / Opp" />
        <KpiCard title="Top Opportunity" value={stats.topOpp.name.substring(0, 15)} icon={<Trophy size={20} />} color="amber" subtext={`${stats.topOpp.value.toLocaleString()} Applications`} />
        <KpiCard title="Lowest Opportunity" value={stats.bottomOpp.name.substring(0, 15)} icon={<AlertCircle size={20} />} color="rose" subtext={`${stats.bottomOpp.value.toLocaleString()} Applications`} />
        <KpiCard title="Top Category" value={stats.topCat.name} icon={<MapPin size={20} />} color="blue" subtext={`${stats.topCat.value.toLocaleString()} Applications`} />
      </div>

      {/* MAIN ANALYTICS */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Advanced Opportunity Ranking */}
        <div className="col-span-5 glass-card p-6 h-[420px] flex flex-col relative">
          <div className="flex justify-between items-center mb-5">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Performance Ranking</h3>
            <div className="flex gap-2">
               <select 
                 className="text-[10px] font-bold text-[#64748b] bg-gray-50 border border-gray-100 rounded-md px-2 py-1 outline-none cursor-pointer"
                 value={topN} onChange={(e) => setTopN(Number(e.target.value))}
               >
                 <option value={5}>Top 5</option>
                 <option value={10}>Top 10</option>
                 <option value={15}>Top 15</option>
                 <option value={999}>All</option>
               </select>
               <button 
                 onClick={() => setSortAsc(!sortAsc)} 
                 className="text-[10px] font-bold text-[#64748b] bg-gray-50 border border-gray-100 rounded-md px-2 py-1 hover:bg-gray-100"
               >
                 {sortAsc ? 'Ascending ↑' : 'Descending ↓'}
               </button>
            </div>
          </div>
          <div className="flex-1 w-full flex flex-col gap-3 custom-scrollbar overflow-y-auto pr-2">
             {stats.sortedOpps.slice(0, topN).map((opp: any, idx: number) => {
               const isSelected = filters.opportunity === opp.name;
               return (
               <div key={idx} className="flex items-center gap-3 cursor-pointer group hover:bg-[var(--color-glassBg)]/50 p-2 -mx-2 rounded-xl transition-all duration-300 hover:shadow-sm" onClick={() => handleOppClick(opp.name)}>
                 <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-extrabold transition-colors ${isSelected ? 'bg-[#7c3aed] text-white shadow-md' : 'bg-indigo-50 text-[#7c3aed] group-hover:bg-[#7c3aed]/20'}`}>
                   {sortAsc ? stats.sortedOpps.length - idx : idx + 1}
                 </div>
                 <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-extrabold mb-1">
                       <span className={`truncate max-w-[180px] transition-colors duration-300 ${isSelected ? 'text-[#7c3aed]' : 'text-[var(--color-textMain)] group-hover:text-[#7c3aed]'}`} title={opp.name}>{opp.name}</span>
                       <span className="text-[var(--color-textMuted)] font-manrope text-[12px]">{opp.value.toLocaleString()}</span>
                    </div>
                    <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                       <div className={`h-full rounded-full transition-all duration-700 ease-out shadow-sm ${isSelected ? 'bg-[#f43f5e]' : 'bg-[#7c3aed]'}`} style={{ width: `${(opp.value / (stats.topOpp.value||1)) * 100}%` }}></div>
                    </div>
                 </div>
                 <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 text-[var(--color-textMuted)] group-hover:text-[#7c3aed]">
                    <ArrowRight size={14} />
                 </div>
               </div>
             )})}
          </div>
        </div>

        {/* Dynamic Trend Over Time */}
        <div className="col-span-7 glass-card p-6 h-[420px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Application Trend</h3>
            <div className="flex bg-[#f1f5f9] rounded-lg p-1 shadow-inner border border-black/5 gap-1">
              {['Daily', 'Weekly', 'Monthly'].map((agg) => (
                <button 
                  key={agg}
                  onClick={() => setTimeAgg(agg as any)}
                  className={`px-3 py-1 text-[10px] font-extrabold rounded-md shadow-sm transition-colors ${timeAgg === agg ? 'text-white bg-[#0f172a]' : 'text-[#64748b] hover:bg-white'}`}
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
                  <linearGradient id="colorAppsPerf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="Date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} minTickGap={20} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#38bdf8', strokeWidth: 1.5, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="Applications" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#colorAppsPerf)" dot={{ r: 3, fill: '#38bdf8', strokeWidth: 0 }} activeDot={{ r: 8, fill: '#0f172a', stroke: '#38bdf8', strokeWidth: 4, style: { filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.6))' } }} animationDuration={1000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ADVANCED ANALYSIS ROW (3 Columns) */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        
        {/* Category Share (Donut) */}
        <div className="col-span-4 glass-card p-6 h-[360px] flex flex-col relative group">
          <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-2 text-center">Category Share</h3>
          <div className="flex-1 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie 
                  data={stats.sortedCats} innerRadius={65} outerRadius={90} paddingAngle={3} dataKey="value" stroke="none" cornerRadius={4}
                  onClick={(e) => e && toggleFilter('category', e.name as string)}
                  animationDuration={1000}
                >
                  {stats.sortedCats.map((entry: any, index: number) => (
                    <PieCell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} className={filters.category && filters.category !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110'} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-textMain)' }} />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pt-4 pr-[110px]">
               {filters.category ? (
                 <>
                   <span className="text-[24px] font-extrabold text-[#7c3aed] font-manrope leading-none">
                      {((stats.sortedCats.find(c => c.name === filters.category)?.value || 0) / (stats.totalApps||1) * 100).toFixed(1)}%
                   </span>
                   <span className="text-[9px] font-extrabold text-[#64748b] uppercase tracking-widest mt-1 text-center max-w-[80px]">{filters.category}</span>
                 </>
               ) : (
                 <>
                   <span className="text-[24px] font-extrabold text-[#0f172a] font-manrope leading-none">{stats.totalApps.toLocaleString()}</span>
                   <span className="text-[9px] font-extrabold text-[#64748b] uppercase tracking-widest mt-1">Total Apps</span>
                 </>
               )}
            </div>
          </div>
        </div>

        {/* Location Comparison */}
        <div className="col-span-4 glass-card p-6 h-[360px] flex flex-col relative">
          <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-6">Setting: Remote vs On-Site</h3>
          <div className="flex-1 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.sortedLocs} margin={{ top: 20, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 700 }} dy={10} interval={0} angle={-35} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.06)'}} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={60} onClick={(e) => toggleFilter('location', e.name as string)} animationDuration={1000}>
                  {stats.sortedLocs.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[(index + 3) % DONUT_COLORS.length]} className={filters.location && filters.location !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Outreach Contribution */}
        <div className="col-span-4 glass-card p-6 h-[360px] flex flex-col relative">
          <div className="flex justify-between items-center mb-5">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Outreach Effectiveness</h3>
            <span className="text-[10px] font-extrabold text-[#7c3aed] bg-[#7c3aed]/10 px-2 py-1 rounded-md">Funnel Stages</span>
          </div>
          <div className="flex-1 w-full flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2 pb-2">
             {stats.sortedOuts.map((out: any, idx: number) => {
               const isSelected = filters.outreach === out.name;
               const share = ((out.value / (stats.totalApps||1)) * 100).toFixed(1);
               return (
               <div key={idx} className="w-full cursor-pointer group hover:bg-[var(--color-glassBg)]/50 p-2 -mx-2 rounded-xl transition-all duration-300" onClick={() => toggleFilter('outreach', out.name)}>
                  <div className="flex justify-between items-end mb-1">
                     <div className="flex flex-col transition-transform duration-300 group-hover:translate-x-1">
                       <span className={isSelected ? 'text-[#f43f5e] text-[11px] font-extrabold' : 'text-[var(--color-textMuted)] group-hover:text-[var(--color-textMain)] text-[11px] font-extrabold'}>{out.name}</span>
                       <span className="text-[9px] font-bold text-gray-400">{share}% of view</span>
                     </div>
                     <span className={`font-manrope text-sm font-extrabold transition-colors duration-300 ${isSelected ? 'text-[#f43f5e]' : 'text-[var(--color-textMain)] group-hover:text-[#f43f5e]'}`}>{out.value.toLocaleString()}</span>
                  </div>
                  <div className="h-3 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner mt-1">
                     <div className={`h-full rounded-full shadow-sm transition-all duration-700 ease-out ${isSelected ? 'bg-[#f43f5e]' : 'bg-[#fbbf24]'}`} style={{ width: `${(out.value / (stats.sortedOuts[0]?.value||1)) * 100}%` }}></div>
                  </div>
               </div>
             )})}
          </div>
        </div>
      </div>

      {/* ADVANCED CROSS-ANALYSIS (MATRIX) */}
      <div className="glass-card p-6 mb-10 border-l-4 border-l-[#38bdf8]">
         <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-sora font-extrabold text-[14px] text-[#0f172a]">Cross-Analysis: Category × Outreach</h3>
              <p className="text-[11px] font-bold text-[#64748b] mt-1">Discover which outreach stages drive the most volume per category.</p>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-extrabold text-[#64748b]">
               <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#7c3aed]"></div> {stats.matrixCols[0]}</div>
               <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#f43f5e]"></div> {stats.matrixCols[1]}</div>
               <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#38bdf8]"></div> {stats.matrixCols[2]}</div>
               <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#fbbf24]"></div> {stats.matrixCols[3]}</div>
            </div>
         </div>
         <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats.matrixData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                 <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 700 }} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                 <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.04)'}} />
                 <Bar dataKey={stats.matrixCols[0]} fill="#7c3aed" radius={[4, 4, 0, 0]} onClick={(e: any) => {toggleFilter('category', e.payload.category); toggleFilter('outreach', stats.matrixCols[0]);}} />
                 <Bar dataKey={stats.matrixCols[1]} fill="#f43f5e" radius={[4, 4, 0, 0]} onClick={(e: any) => {toggleFilter('category', e.payload.category); toggleFilter('outreach', stats.matrixCols[1]);}} />
                 <Bar dataKey={stats.matrixCols[2]} fill="#38bdf8" radius={[4, 4, 0, 0]} onClick={(e: any) => {toggleFilter('category', e.payload.category); toggleFilter('outreach', stats.matrixCols[2]);}} />
                 <Bar dataKey={stats.matrixCols[3]} fill="#fbbf24" radius={[4, 4, 0, 0]} onClick={(e: any) => {toggleFilter('category', e.payload.category); toggleFilter('outreach', stats.matrixCols[3]);}} />
               </BarChart>
            </ResponsiveContainer>
         </div>
      </div>
      
      {/* DYNAMIC INSIGHTS ROW */}
      <div className="mb-4 flex items-center justify-between mt-8 px-1">
         <h3 className="font-sora font-extrabold text-sm text-[var(--color-textMain)] flex items-center gap-2">
            Dynamic Data Insights
         </h3>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#7c3aed] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><Trophy size={12}/> Top Performer</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#7c3aed]">{stats.topOpp.name}</strong> currently ranks #1 with <strong>{stats.topOpp.value.toLocaleString()}</strong> applications in this view.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#38bdf8] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><MapPin size={12}/> Category Insight</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               The <strong className="text-[#38bdf8]">{stats.topCat.name}</strong> category is driving <strong>{((stats.topCat.value / (stats.totalApps||1)) * 100).toFixed(1)}%</strong> of all applications in the current filtered dataset.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#f43f5e] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><AlertCircle size={12}/> Area for Improvement</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#f43f5e]">{stats.bottomOpp.name}</strong> is generating only <strong>{stats.bottomOpp.value.toLocaleString()}</strong> applications. Consider reviewing its outreach strategy.
            </p>
         </div>
      </div>

    </div>
  );
}
