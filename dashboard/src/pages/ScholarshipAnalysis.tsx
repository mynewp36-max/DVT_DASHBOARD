import { useMemo } from 'react';
import { 
  GraduationCap, DollarSign, Award, ArrowUpRight, BarChart3, AlertCircle
} from 'lucide-react';
import {
  PieChart as RechartsPieChart, Pie, Cell as PieCell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185'];

export default function ScholarshipAnalysis() {
  const { filters, toggleFilter, filteredRecords } = useFilters();

  const stats = useMemo(() => {
    let totalMicroscholarship = 0;
    let recordsWithMicroscholarship = 0;
    
    const catMap = new Map();
    const oppMap = new Map();
    const crossMap = new Map();

    filteredRecords.forEach((r: any) => {
      const amt = r.microscholarship || 0;
      totalMicroscholarship += amt;
      if (amt > 0) recordsWithMicroscholarship++;
      
      catMap.set(r.category, (catMap.get(r.category) || 0) + amt);
      oppMap.set(r.opportunity, (oppMap.get(r.opportunity) || 0) + amt);
      
      const bKey = r.outreach;
      if (bKey) {
        const crossKey = `${r.category}|||${bKey}`;
        crossMap.set(crossKey, (crossMap.get(crossKey) || 0) + amt);
      }
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);
    const sortedCats = sortMap(catMap);
    const sortedOpps = sortMap(oppMap);
    
    const uniqueOuts = Array.from(new Set(filteredRecords.map((r: any) => r.outreach))).filter(Boolean);
    const topOuts = uniqueOuts.slice(0, 4);

    const breakdownData = sortedCats.map(c => {
      const row: any = { Category: c.name };
      topOuts.forEach(b => {
        row[b as string] = crossMap.get(`${c.name}|||${b}`) || 0;
      });
      return row;
    });

    return {
      totalMicroscholarship,
      recordsWithMicroscholarship,
      avgMicroscholarship: recordsWithMicroscholarship > 0 ? Math.round(totalMicroscholarship / recordsWithMicroscholarship) : 0,
      topCat: sortedCats[0] || {name: 'N/A', value: 0},
      topOpp: sortedOpps[0] || {name: 'N/A', value: 0},
      sortedCats,
      sortedOpps,
      breakdownData,
      topOuts
    };
  }, [filteredRecords]);

  return (
    <div className="flex-1 min-h-screen pb-12 relative">
      <Header title="Scholarship Analysis" subtitle="Financial metrics and funding distribution." />

      {/* KPI ROW */}
      <div className="grid grid-cols-5 gap-5 mb-6">
        <KpiCard title="Total Microscholarship Funding" value={`$${(stats.totalMicroscholarship).toLocaleString()}`} icon={<DollarSign size={20} />} color="purple" subtext="In current view" />
        <KpiCard title="Funded Records" value={stats.recordsWithMicroscholarship.toLocaleString()} icon={<GraduationCap size={20} />} color="blue" subtext="Applications with funding > $0" />
        <KpiCard title="Avg Funding per Record" value={`$${stats.avgMicroscholarship.toLocaleString()}`} icon={<BarChart3 size={20} />} color="emerald" subtext="Of funded records" />
        <KpiCard title="Top Category" value={stats.topCat.name} icon={<Award size={20} />} color="amber" subtext={`$${stats.topCat.value.toLocaleString()}`} />
        <KpiCard title="Top Funded Opportunity" value={stats.topOpp.name.substring(0, 15)} icon={<ArrowUpRight size={20} />} color="rose" subtext={`$${stats.topOpp.value.toLocaleString()}`} />
      </div>

      {/* MAIN ANALYSIS */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Category Share (Donut) */}
        <div className="col-span-4 glass-card p-6 h-[400px] flex flex-col relative group">
          <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-2 text-center">Funding by Category</h3>
          <div className="flex-1 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie 
                  data={stats.sortedCats} innerRadius={70} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none" cornerRadius={4}
                  onClick={(e) => e && toggleFilter('category', e.name as string)}
                >
                  {stats.sortedCats.map((entry: any, index: number) => (
                    <PieCell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} className={filters.category && filters.category !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110'} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip prefix="$" />} />
                <Legend verticalAlign="bottom" align="center" layout="horizontal" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-textMain)', paddingTop: '10px' }} />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
               {filters.category ? (
                 <>
                   <span className="text-[20px] font-extrabold text-[#7c3aed] font-manrope leading-none">
                      {((stats.sortedCats.find(c => c.name === filters.category)?.value || 0) / (stats.totalMicroscholarship||1) * 100).toFixed(1)}%
                   </span>
                   <span className="text-[9px] font-extrabold text-[#64748b] uppercase tracking-widest mt-1 text-center max-w-[80px]">{filters.category}</span>
                 </>
               ) : (
                 <>
                   <span className="text-[20px] font-extrabold text-[var(--color-textMain)] font-manrope leading-none">${stats.totalMicroscholarship >= 1000000 ? (stats.totalMicroscholarship/1000000).toFixed(2) + 'M' : stats.totalMicroscholarship.toLocaleString()}</span>
                   <span className="text-[9px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mt-1">Total Funding</span>
                 </>
               )}
            </div>
          </div>
        </div>

        {/* Cross Analysis Matrix */}
        <div className="col-span-8 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Funding Cross-Analysis: Category × Outreach Stage</h3>
          </div>
          <div className="flex-1 w-full -ml-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats.breakdownData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                 <XAxis dataKey="Category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 700 }} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `$${(val/1000).toFixed(1)}k` : `$${val}`} />
                 <RechartsTooltip content={<CustomTooltip prefix="$" />} cursor={{fill: 'rgba(124,58,237,0.04)'}} />
                 {stats.topOuts.map((b, idx) => (
                    <Bar 
                      key={b as string} 
                      dataKey={b as string} 
                      fill={DONUT_COLORS[(idx + 4) % DONUT_COLORS.length]} 
                      radius={[4, 4, 0, 0]} 
                      onClick={(e: any) => { toggleFilter('category', e.payload.Category); toggleFilter('outreach', b as string); }}
                    />
                 ))}
                 <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingBottom: '20px' }} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* SECONDARY ANALYSIS */}
      <div className="glass-card p-6 h-[300px] flex flex-col relative mb-8">
         <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-5">Opportunity Funding Leaderboard</h3>
         <div className="flex-1 w-full flex flex-col gap-4 custom-scrollbar overflow-y-auto pr-2">
           {stats.sortedOpps.slice(0, 10).map((opp: any, idx: number) => {
             const isSelected = filters.opportunity === opp.name;
             return (
             <div key={idx} className="flex items-center gap-4 cursor-pointer group" onClick={() => toggleFilter('opportunity', opp.name)}>
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-extrabold transition-colors ${isSelected ? 'bg-[#7c3aed] text-white shadow-md' : 'bg-emerald-50 text-emerald-600 group-hover:bg-[#7c3aed]/20'}`}>
                 {idx + 1}
               </div>
               <div className="flex-1">
                  <div className="flex justify-between text-[11px] font-extrabold mb-1">
                     <span className={`truncate max-w-[300px] ${isSelected ? 'text-[#7c3aed]' : 'text-[#0f172a]'}`} title={opp.name}>{opp.name}</span>
                     <span className="text-emerald-600 font-manrope text-[13px]">${opp.value.toLocaleString()}</span>
                  </div>
                  <div className="h-2.5 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                     <div className={`h-full rounded-full transition-all duration-500 shadow-sm ${isSelected ? 'bg-[#7c3aed]' : 'bg-emerald-400'}`} style={{ width: `${(opp.value / (stats.topOpp.value||1)) * 100}%` }}></div>
                  </div>
               </div>
             </div>
           )})}
         </div>
      </div>

      {/* DYNAMIC INSIGHTS */}
      <div className="mb-4 flex items-center justify-between px-1">
         <h3 className="font-sora font-extrabold text-sm text-[var(--color-textMain)] flex items-center gap-2">
            Funding Insights
         </h3>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#7c3aed] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><Award size={12}/> Category Concentration</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               The <strong className="text-[#7c3aed]">{stats.topCat.name}</strong> category commands <strong>{((stats.topCat.value / (stats.totalMicroscholarship||1)) * 100).toFixed(1)}%</strong> of all funding in the current view.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#38bdf8] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><ArrowUpRight size={12}/> Top Beneficiary</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#38bdf8]">{stats.topOpp.name}</strong> has received the highest total microscholarship value of <strong>${stats.topOpp.value.toLocaleString()}</strong>.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#fbbf24] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><AlertCircle size={12}/> Funding Coverage</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               Of the {filteredRecords.length.toLocaleString()} total applications in this view, <strong>{stats.recordsWithMicroscholarship.toLocaleString()}</strong> resulted in funding greater than $0.
            </p>
         </div>
      </div>

    </div>
  );
}
