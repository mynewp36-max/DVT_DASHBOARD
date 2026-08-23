import { useMemo, useState } from 'react';
import { 
  MapPin, Globe2, AlertCircle, Building2, LayoutGrid, Users
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Cell, Legend, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185'];

export default function GeographicInsights() {
  const { filters, toggleFilter, filteredRecords } = useFilters();
  
  const [crossTab, setCrossTab] = useState<'category'|'outreach'>('category');

  const stats = useMemo(() => {
    const locMap = new Map();
    const crossMap = new Map();

    filteredRecords.forEach((r: any) => {
      locMap.set(r.location, (locMap.get(r.location) || 0) + 1);
      
      const bKey = r[crossTab];
      if (bKey) {
        const crossKey = `${r.location}|||${bKey}`;
        crossMap.set(crossKey, (crossMap.get(crossKey) || 0) + 1);
      }
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);
    const sortedLocs = sortMap(locMap);
    
    // Top Bins for the breakdown
    const uniqueBreakdowns = Array.from(new Set(filteredRecords.map((r: any) => r[crossTab]))).filter(Boolean);
    const topBreakdowns = uniqueBreakdowns.slice(0, 5);

    const breakdownData = sortedLocs.map(l => {
      const row: any = { Location: l.name };
      topBreakdowns.forEach(b => {
        row[b as string] = crossMap.get(`${l.name}|||${b}`) || 0;
      });
      return row;
    });
    
    // Data for Radar Chart (Location shape profile)
    const radarData = topBreakdowns.map(b => {
       const row: any = { subject: b };
       sortedLocs.forEach(l => {
         row[l.name] = crossMap.get(`${l.name}|||${b}`) || 0;
       });
       return row;
    });

    return {
      totalApps: filteredRecords.length,
      topLoc: sortedLocs[0] || {name: 'N/A', value: 0},
      bottomLoc: sortedLocs[sortedLocs.length-1] || {name: 'N/A', value: 0},
      sortedLocs,
      breakdownData,
      topBreakdowns,
      radarData
    };
  }, [filteredRecords, crossTab]);

  return (
    <div className="flex-1 min-h-screen pb-12">
      <Header title="Geographic Insights" subtitle="Deep dive into geographic locations and distribution." />

      {/* KPI ROW */}
      <div className="grid grid-cols-4 gap-5 mb-6">
        <KpiCard title="Total Volume" value={stats.totalApps.toLocaleString()} icon={<Users size={20} />} color="purple" subtext="Current filtered period" />
        <KpiCard title="Top Location" value={stats.topLoc.name} icon={<MapPin size={20} />} color="blue" subtext={`${stats.topLoc.value.toLocaleString()} Apps`} />
        <KpiCard title="Concentration Share" value={`${((stats.topLoc.value / (stats.totalApps||1))*100).toFixed(1)}%`} icon={<Globe2 size={20} />} color="emerald" subtext={`In ${stats.topLoc.name}`} />
        <KpiCard title="Lowest Volume" value={stats.bottomLoc.name} icon={<AlertCircle size={20} />} color="rose" subtext={`${stats.bottomLoc.value.toLocaleString()} Apps`} />
      </div>

      {/* MAIN ANALYSIS */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Primary Setting Comparison */}
        <div className="col-span-4 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Location Volume</h3>
          </div>
          <div className="flex-1 w-full -ml-4 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.sortedLocs.slice(0,7)} margin={{ top: 20, right: 10, left: 0, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 700 }} dy={10} interval={0} angle={-35} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.06)'}} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40} onClick={(e) => toggleFilter('location', e.name as string)} animationDuration={1000}>
                  {stats.sortedLocs.slice(0, 7).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[(index + 3) % DONUT_COLORS.length]} className={filters.location && filters.location !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110 transition-opacity duration-300'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cross Analysis Matrix */}
        <div className="col-span-8 glass-card p-6 h-[400px] flex flex-col relative">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a]">Location Cross-Analysis</h3>
            <div className="flex gap-2">
               {['category', 'outreach'].map((tab) => (
                 <button 
                   key={tab}
                   onClick={() => setCrossTab(tab as any)}
                   className={`px-3 py-1 text-[10px] uppercase tracking-widest font-extrabold rounded-md border ${crossTab === tab ? 'bg-indigo-50 border-indigo-100 text-[#7c3aed]' : 'bg-white border-gray-100 text-[#64748b] hover:bg-gray-50'}`}
                 >
                   × {tab}
                 </button>
               ))}
            </div>
          </div>
          <div className="flex-1 w-full -ml-4">
              <ResponsiveContainer width="100%" height="100%">
               <BarChart data={stats.breakdownData} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                 <XAxis dataKey="Location" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 700 }} dy={10} interval={0} angle={-35} textAnchor="end" height={60} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                 <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(124,58,237,0.06)'}} />
                 {stats.topBreakdowns.map((b, idx) => (
                    <Bar 
                      key={b as string} 
                      dataKey={b as string} 
                      fill={DONUT_COLORS[idx % DONUT_COLORS.length]} 
                      radius={[4, 4, 0, 0]} 
                      onClick={(e: any) => { toggleFilter('location', e.payload.Location); toggleFilter(crossTab, b as string); }}
                      animationDuration={1000}
                    />
                 ))}
                 <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, paddingBottom: '20px' }} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* SECONDARY ANALYSIS */}
      <div className="grid grid-cols-12 gap-6 mb-8">
         <div className="col-span-5 glass-card p-6 h-[400px] flex flex-col relative border-l-4 border-l-[#7c3aed]">
           <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-5">Location Profile</h3>
           <p className="text-[11px] font-bold text-[#64748b] mb-4">Radar profile of top locations across dimensions.</p>
           <div className="flex-1 w-full relative -mt-4">
              <ResponsiveContainer width="100%" height="100%">
                 <RadarChart cx="50%" cy="50%" outerRadius="65%" data={stats.radarData}>
                   <PolarGrid stroke="rgba(0,0,0,0.1)" strokeDasharray="3 3" />
                   <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 9, fontWeight: 700 }} />
                   <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                   <RechartsTooltip content={<CustomTooltip />} />
                   {stats.sortedLocs.slice(0, 3).map((loc: any, idx: number) => (
                      <Radar key={idx} name={loc.name} dataKey={loc.name} stroke={DONUT_COLORS[(idx + 3) % DONUT_COLORS.length]} strokeWidth={2} fill={DONUT_COLORS[(idx + 3) % DONUT_COLORS.length]} fillOpacity={0.2} dot={{ r: 3, fill: DONUT_COLORS[(idx + 3) % DONUT_COLORS.length], strokeWidth: 0 }} activeDot={{ r: 6, fill: '#0f172a', stroke: '#fff', strokeWidth: 2, style: { filter: `drop-shadow(0 0 8px ${DONUT_COLORS[(idx + 3) % DONUT_COLORS.length]})` } }} animationDuration={1000} />
                   ))}
                   <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '11px', fontWeight: 700 }} />
                 </RadarChart>
              </ResponsiveContainer>
           </div>
         </div>
         
         <div className="col-span-7 glass-card p-6 h-[400px] flex flex-col relative">
           <h3 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-6">Top Locations by Volume</h3>
           <div className="flex-1 w-full flex flex-col justify-center gap-6 pr-4">
             {stats.sortedLocs.slice(0, 5).map((loc: any, idx: number) => {
               const isSelected = filters.location === loc.name;
               const share = ((loc.value / (stats.totalApps||1)) * 100).toFixed(1);
               return (
               <div key={idx} className="w-full cursor-pointer group hover:bg-[var(--color-glassBg)]/50 p-2.5 -mx-2.5 rounded-xl transition-all duration-300" onClick={() => toggleFilter('location', loc.name)}>
                  <div className="flex justify-between items-end mb-1.5">
                     <div className="flex flex-col transition-transform duration-300 group-hover:translate-x-1">
                       <span className={isSelected ? 'text-[#7c3aed] text-[13px] font-extrabold' : 'text-[#64748b] group-hover:text-[var(--color-textMain)] text-[13px] font-extrabold transition-colors duration-300'}>{loc.name}</span>
                       <span className="text-[10px] font-bold text-[var(--color-textMuted)] mt-0.5">{share}% of total volume</span>
                     </div>
                     <div className="flex items-center gap-2 transition-transform duration-300 group-hover:-translate-x-1">
                        <span className={`font-manrope text-sm font-extrabold ${isSelected ? 'text-[#7c3aed]' : 'text-[var(--color-textMain)] group-hover:text-[#38bdf8] transition-colors duration-300'}`}>{loc.value.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-[var(--color-textMuted)]">Apps</span>
                     </div>
                  </div>
                  <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner mt-1">
                     <div className={`h-full rounded-full shadow-sm transition-all duration-700 ease-out ${isSelected ? 'bg-[#7c3aed]' : 'bg-[#38bdf8]'}`} style={{ width: `${(loc.value / (stats.sortedLocs[0]?.value||1)) * 100}%` }}></div>
                  </div>
               </div>
             )})}
           </div>
         </div>
      </div>

      {/* DYNAMIC INSIGHTS */}
      <div className="mb-4 flex items-center justify-between px-1">
         <h3 className="font-sora font-extrabold text-sm text-[var(--color-textMain)] flex items-center gap-2">
            Geographic Insights
         </h3>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#7c3aed] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><Building2 size={12}/> Volume Leader</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#7c3aed]">{stats.topLoc.name}</strong> currently leads the dataset with <strong>{stats.topLoc.value.toLocaleString()}</strong> applications.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#38bdf8] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><LayoutGrid size={12}/> Concentration Risk</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               The top location accounts for <strong>{((stats.topLoc.value / (stats.totalApps||1)) * 100).toFixed(1)}%</strong> of the filtered volume, indicating a strong preference.
            </p>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] border-l-4 border-l-[#f43f5e] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <h4 className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1"><AlertCircle size={12}/> Underperforming</h4>
            <p className="text-xs text-[var(--color-textMain)] font-semibold leading-snug">
               <strong className="text-[#f43f5e]">{stats.bottomLoc.name}</strong> has the lowest application activity. If strategic, consider investigating barriers to entry.
            </p>
         </div>
      </div>

    </div>
  );
}
