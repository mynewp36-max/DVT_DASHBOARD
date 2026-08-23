import { useMemo, useState } from 'react';
import { 
  TrendingUp, GraduationCap, Lightbulb,
  Users, Briefcase, Trophy, AlertCircle, MapPin, Mail, ArrowUpRight, Search, ZoomIn, ZoomOut, Maximize
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell as PieCell, Legend,
  FunnelChart, Funnel, LabelList, Cell
} from 'recharts';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';

import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import CustomTooltip from '../components/CustomTooltip';
import { useFilters } from '../context/FilterContext';

const DONUT_COLORS = ['#7c3aed', '#f43f5e', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa', '#fb7185', '#60a5fa', '#fcd34d', '#c084fc', '#818cf8', '#f87171'];

const InsightCard = ({ type, title, desc, icon, colorIdx }: any) => (
  <div className="glass-card p-3.5 flex gap-3 items-center group glass-card-hover !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] hover:border-indigo-500/30 transition-all duration-300">
    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300" style={{ backgroundColor: `${DONUT_COLORS[colorIdx]}15`, color: DONUT_COLORS[colorIdx] }}>
      {icon}
    </div>
    <div className="flex-1">
      <h4 className="text-[9px] uppercase font-extrabold text-[var(--color-textMuted)] tracking-widest mb-0.5">{type}</h4>
      <p className="text-[11px] text-[var(--color-textMain)] font-semibold leading-tight">
        <span className="font-extrabold" style={{ color: DONUT_COLORS[colorIdx] }}>{title}</span> {desc}
      </p>
    </div>
  </div>
);

const getCountryFromLocation = (loc: string) => {
  if (loc.includes('(USA)')) return 'United States of America';
  if (loc.includes('(India)')) return 'India';
  return null;
}

export default function Overview() {
  const { filters, toggleFilter, filteredRecords } = useFilters();
  
  const [timeView, setTimeView] = useState<'Daily'|'Weekly'|'Monthly'>('Monthly');
  const [mapTooltip, setMapTooltip] = useState<any>(null);
  const [position, setPosition] = useState({ coordinates: [0, 20], zoom: 1 });
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [locSearch, setLocSearch] = useState('');

  const stats = useMemo(() => {
    const oppMap = new Map();
    const catMap = new Map();
    const locMap = new Map();
    const outMap = new Map();
    const trendMap = new Map();
    const dailyMap = new Map();
    const weeklyMap = new Map();
    const countryMap = new Map();
    let totalMicroscholarships = 0;

    filteredRecords.forEach((r: any) => {
      oppMap.set(r.opportunity, (oppMap.get(r.opportunity) || 0) + 1);
      catMap.set(r.category, (catMap.get(r.category) || 0) + 1);
      locMap.set(r.location, (locMap.get(r.location) || 0) + 1);
      outMap.set(r.outreach, (outMap.get(r.outreach) || 0) + 1);
      totalMicroscholarships += r.microscholarship || 0;
      
      const country = getCountryFromLocation(r.location);
      if (country) {
         countryMap.set(country, (countryMap.get(country) || 0) + 1);
      }
      
      if (r.date) {
        const dateStr = r.date.substring(0, 10);
        const month = r.date.substring(0, 7);
        trendMap.set(month, (trendMap.get(month) || 0) + 1);
        dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
        
        const d = new Date(r.date);
        const week = `${d.getFullYear()}-W${Math.ceil((d.getDate() + 6 - d.getDay()) / 7)}`;
        weeklyMap.set(week, (weeklyMap.get(week) || 0) + 1);
      }
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);

    const sortedOpps = sortMap(oppMap);
    const sortedCats = sortMap(catMap);
    const sortedLocs = sortMap(locMap);
    const sortedOuts = sortMap(outMap);
    
    let activeTimeMap = trendMap;
    if (timeView === 'Daily') activeTimeMap = dailyMap;
    if (timeView === 'Weekly') activeTimeMap = weeklyMap;
    
    const trendData = Array.from(activeTimeMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([Date, Applications]) => ({Date, Applications}));
    const sparklineData = Array.from(trendMap.entries()).sort((a,b) => a[0].localeCompare(b[0])).map(([,v]) => ({value: v}));

    const microscholarshipByCat = new Map();
    filteredRecords.forEach((r: any) => {
       if (r.microscholarship) {
         microscholarshipByCat.set(r.category, (microscholarshipByCat.get(r.category) || 0) + r.microscholarship);
       }
    });

    return {
      totalApps: filteredRecords.length,
      totalOpps: sortedOpps.length,
      topOpp: sortedOpps[0] || {name: 'N/A', value: 0},
      bottomOpp: sortedOpps[sortedOpps.length-1] || {name: 'N/A', value: 0},
      topCat: sortedCats[0] || {name: 'N/A', value: 0},
      topLoc: sortedLocs[0] || {name: 'N/A', value: 0},
      topOutreach: sortedOuts[0] || {name: 'N/A', value: 0},
      sortedOpps, sortedCats, sortedLocs, sortedOuts, trendData,
      microscholarshipByCat: sortMap(microscholarshipByCat),
      totalMicroscholarships,
      countryMap,
      sparklineData
    };
  }, [filteredRecords, timeView]);

  const handleZoomIn = () => {
    if (position.zoom >= 4) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom * 2 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom / 2 }));
  };

  const handleReset = () => {
    setPosition({ coordinates: [0, 20], zoom: 1 });
  };
  
  const mapMaxVal = Math.max(...Array.from(stats.countryMap.values())) || 1;

  const getMapColor = (val: number) => {
     if (val === 0) return '#e2e8f0';
     const intensity = val / mapMaxVal;
     if (intensity < 0.1) return '#c7d2fe';
     if (intensity < 0.3) return '#a5b4fc';
     if (intensity < 0.6) return '#818cf8';
     if (intensity < 0.8) return '#6366f1';
     return '#4f46e5';
  };

  const searchedLocations = stats.sortedLocs.filter(l => l.name.toLowerCase().includes(locSearch.toLowerCase()));

  return (
    <div className="flex-1 min-h-screen pb-12">
      <Header title="Opportunity Intelligence Dashboard" subtitle="Real-time insights into applications, outreach, locations & scholarships" />

      {/* QUICK FILTERS REMOVED AND MOVED TO SIDEBAR */}

      {/* KPI ROW */}
      <div className="grid grid-cols-6 gap-5 mb-6">
        <KpiCard title="Total Applications" value={stats.totalApps.toLocaleString()} icon={<Users size={20} />} color="purple" />
        <KpiCard title="Total Opportunities" value={stats.totalOpps.toLocaleString()} icon={<Briefcase size={20} />} color="blue" />
        <KpiCard title="Highest Sign-Up Opportunity" value={stats.topOpp.name} icon={<Trophy size={20} />} color="amber" subtext={`${stats.topOpp.value.toLocaleString()} Apps`} />
        <KpiCard title="Lowest Sign-Up Opportunity" value={stats.bottomOpp.name} icon={<AlertCircle size={20} />} color="rose" subtext={`${stats.bottomOpp.value.toLocaleString()} Apps`} />
        <KpiCard title="Top Location" value={stats.topLoc.name} icon={<MapPin size={20} />} color="emerald" subtext={`${stats.topLoc.value.toLocaleString()} Apps`} />
        <KpiCard title="Best Outreach Channel" value={stats.topOutreach.name} icon={<Mail size={20} />} color="purple" subtext={`${stats.topOutreach.value.toLocaleString()} Apps`} />
      </div>

      {/* FIRST ROW - MAP AND TRENDS */}
      <div className="grid grid-cols-12 gap-6 mb-6 h-[460px]">
        {/* Applications Over Time */}
        <div className="col-span-6 glass-card p-6 flex flex-col relative h-full">
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest">Applications Over Time</h3>
            <div className="flex bg-[var(--color-background)] p-1 rounded-full border border-gray-100">
               {['Daily', 'Weekly', 'Monthly'].map(tv => (
                 <button key={tv} onClick={() => setTimeView(tv as any)} className={`px-3 py-1 text-[10px] font-extrabold rounded-full transition-all ${timeView === tv ? 'bg-[#7c3aed] text-white shadow-sm' : 'text-[var(--color-textMuted)] hover:text-[var(--color-textMain)]'}`}>{tv}</button>
               ))}
            </div>
          </div>
          <div className="flex-1 w-full -ml-4 -mb-2 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAppsOverview" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                <XAxis dataKey="Date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dy={10} minTickGap={30} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: '#c084fc', strokeWidth: 2, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="Applications" stroke="#7c3aed" strokeWidth={2} fillOpacity={1} fill="url(#colorAppsOverview)" dot={{ r: 3, fill: '#7c3aed', strokeWidth: 0 }} activeDot={{ r: 7, fill: '#f43f5e', stroke: '#fff', strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Applications by Location (Map) */}
        <div className="col-span-3 glass-card p-6 flex flex-col relative h-full">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest">Applications By Location</h3>
          </div>
          <div className="flex-1 relative w-full h-full bg-[var(--color-background)]/50 rounded-2xl overflow-hidden mt-2 border border-gray-50/50">
             
             <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
                <button onClick={handleZoomIn} className="w-8 h-8 bg-[var(--color-glassBg)] border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-[#7c3aed] hover:shadow-md transition-all"><ZoomIn size={14}/></button>
                <button onClick={handleZoomOut} className="w-8 h-8 bg-[var(--color-glassBg)] border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-[#7c3aed] hover:shadow-md transition-all"><ZoomOut size={14}/></button>
                <button onClick={handleReset} className="w-8 h-8 bg-[var(--color-glassBg)] border border-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-[#7c3aed] hover:shadow-md transition-all"><Maximize size={14}/></button>
             </div>
             
             <div className="absolute left-4 bottom-4 flex flex-col items-center z-10">
                <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] mb-1">High</span>
                <div className="w-2 h-20 bg-gradient-to-b from-[#6366f1] to-[#e0e7ff] rounded-full shadow-inner"></div>
                <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] mt-1">Low</span>
             </div>

             <ComposableMap projectionConfig={{ scale: 155 }} style={{ width: "100%", height: "100%", transform: "translateY(5%)" }}>
                <ZoomableGroup zoom={position.zoom} center={position.coordinates as [number, number]} onMoveEnd={setPosition}>
                  <Geographies geography="/features.json">
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const countryName = geo.properties.name;
                        const dValue = stats.countryMap.get(countryName) || 0;
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            fill={getMapColor(dValue)}
                            stroke="#ffffff"
                            strokeWidth={0.5}
                            onMouseEnter={(e) => {
                               if (dValue > 0) {
                                  const percentage = ((dValue / stats.totalApps) * 100).toFixed(1);
                                  setMapTooltip({ name: countryName, value: dValue, percentage, x: e.clientX, y: e.clientY });
                               }
                            }}
                            onMouseLeave={() => setMapTooltip(null)}
                            onMouseMove={(e) => {
                               if (dValue > 0) {
                                  const percentage = ((dValue / stats.totalApps) * 100).toFixed(1);
                                  setMapTooltip({ name: countryName, value: dValue, percentage, x: e.clientX, y: e.clientY });
                               }
                            }}
                            onClick={() => {
                               if (dValue > 0) {
                                 // Simple interaction map
                                 // In a robust scenario we'd map "USA" back to actual locations.
                               }
                            }}
                            style={{
                              default: { outline: "none" },
                              hover: { fill: dValue > 0 ? "#7c3aed" : "#f1f5f9", outline: "none", cursor: dValue > 0 ? 'pointer' : 'default' },
                              pressed: { fill: "#6d28d9", outline: "none" },
                            }}
                          />
                        );
                      })
                    }
                  </Geographies>
                </ZoomableGroup>
              </ComposableMap>
          </div>
          
          {mapTooltip && (
             <div className="fixed bg-[var(--color-glassBg)]/95 backdrop-blur-md px-4 py-3 rounded-xl shadow-xl border border-gray-100 z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full ml-4 mt-[-10px]" style={{ left: mapTooltip.x, top: mapTooltip.y }}>
                <div className="text-sm font-bold text-[var(--color-textMain)]">{mapTooltip.name}</div>
                <div className="text-[12px] font-extrabold text-[#7c3aed] mt-1">{mapTooltip.value.toLocaleString()} <span className="text-[var(--color-textMuted)]">Applications</span> ({mapTooltip.percentage}%)</div>
             </div>
          )}
        </div>

        {/* Top Locations by Applications */}
        <div className="col-span-3 glass-card p-6 flex flex-col relative h-full">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest">Top Locations By Applications</h3>
            <button onClick={() => setShowAllLocations(true)} className="text-[10px] font-extrabold text-[#7c3aed] hover:text-[#6d28d9] flex items-center gap-1 bg-[#7c3aed]/5 px-2 py-1 rounded-md">View All <ArrowUpRight size={12}/></button>
          </div>
          <div className="flex-1 w-full -ml-2 custom-scrollbar overflow-y-auto pr-2">
            <div className="flex flex-col gap-4">
               {stats.sortedLocs.slice(0, 6).map((loc: any, idx: number) => (
                 <div key={idx} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter('location', loc.name)}>
                   <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-extrabold transition-colors ${filters.location === loc.name ? 'bg-[#7c3aed] text-white shadow-sm' : 'bg-[#f1f5f9] text-[var(--color-textMuted)] group-hover:bg-[#7c3aed] group-hover:text-white'}`}>0{idx+1}</div>
                   <div className="flex-1">
                      <div className="flex justify-between items-end mb-1.5">
                         <span className="text-[var(--color-textMain)] text-[12px] font-extrabold truncate max-w-[200px]" title={loc.name}>{loc.name}</span>
                         <span className="text-[var(--color-textMain)] font-manrope text-[13px] font-bold">{loc.value.toLocaleString()}</span>
                      </div>
                      <div className="h-2.5 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                         <div className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-[#7c3aed] to-[#38bdf8]" style={{ width: `${(loc.value / (stats.sortedLocs[0]?.value || 1)) * 100}%` }}></div>
                      </div>
                   </div>
                 </div>
               ))}
               
               {stats.sortedLocs.length > 6 && (
                 <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-extrabold bg-[#f1f5f9] text-[var(--color-textMuted)]">+</div>
                    <div className="flex-1">
                       <div className="flex justify-between items-end mb-1.5">
                          <span className="text-[var(--color-textMuted)] text-[12px] font-extrabold">Other Locations</span>
                          <span className="text-[var(--color-textMuted)] font-manrope text-[13px] font-bold">{stats.sortedLocs.slice(6).reduce((sum, l) => sum + l.value, 0).toLocaleString()}</span>
                       </div>
                       <div className="h-2.5 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                          <div className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-[#38bdf8] to-[#34d399]" style={{ width: `${(stats.sortedLocs.slice(6).reduce((sum, l) => sum + l.value, 0) / (stats.totalApps || 1)) * 100}%` }}></div>
                       </div>
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>

      {/* SECOND ANALYTICS ROW */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        {/* Category Flow Visualization */}
        <div className="glass-card p-6 h-[320px] flex flex-col relative">
          <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest mb-2">Outreach Channel Funnel</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart margin={{ top: 20, right: 80, bottom: 20, left: 20 }}>
                <RechartsTooltip content={<CustomTooltip />} />
                <Funnel dataKey="value" data={stats.sortedOuts.slice(0, 5)} isAnimationActive={false}>
                  <LabelList position="right" fill="var(--color-textMain)" stroke="none" dataKey="name" fontSize={11} fontWeight={700} offset={20} />
                  {stats.sortedOuts.slice(0, 5).map((entry: any, index: number) => (
                     <Cell key={`cell-${index}`} fill={`url(#funnelGradient-${index})`} className="focus:outline-none" style={{ outline: 'none' }} onClick={() => toggleFilter('outreach', entry.name)} cursor="pointer" />
                  ))}
                </Funnel>
                <defs>
                  {stats.sortedOuts.slice(0, 5).map((_: any, index: number) => (
                    <linearGradient key={`gradient-${index}`} id={`funnelGradient-${index}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={0.8}/>
                      <stop offset="100%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={1}/>
                    </linearGradient>
                  ))}
                </defs>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Applications by Category (Donut) */}
        <div className="glass-card p-6 h-[320px] flex flex-col relative">
          <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest mb-2 text-center">App Distribution</h3>
          <div className="flex-1 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <defs>
                  {stats.sortedCats.map((_: any, index: number) => (
                    <linearGradient key={`gradient-${index}`} id={`donutGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={1}/>
                      <stop offset="100%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={0.7}/>
                    </linearGradient>
                  ))}
                </defs>
                <Pie data={stats.sortedCats} innerRadius={70} outerRadius={90} paddingAngle={4} dataKey="value" stroke="none" cornerRadius={4} onClick={(e) => e && toggleFilter('category', e.name as string)}>
                  {stats.sortedCats.map((entry: any, index: number) => (
                    <PieCell key={`cell-${index}`} fill={`url(#donutGradient-${index})`} style={{ outline: 'none' }} className={`focus:outline-none ${filters.category && filters.category !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110'}`} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-textMain)' }} />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pr-[105px] pt-4">
               <span className="text-[24px] font-extrabold text-[var(--color-textMain)] font-manrope leading-none">{stats.totalApps.toLocaleString()}</span>
               <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mt-1">Total</span>
            </div>
          </div>
        </div>
        
        {/* Microscholarships by Category (Donut) */}
        <div className="glass-card p-6 h-[320px] flex flex-col relative group">
          <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest mb-2 text-center">Microscholarships</h3>
          <div className="flex-1 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <defs>
                  {stats.microscholarshipByCat.map((_: any, index: number) => (
                    <linearGradient key={`gradient-${index}`} id={`microGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={1}/>
                      <stop offset="100%" stopColor={DONUT_COLORS[index % DONUT_COLORS.length]} stopOpacity={0.7}/>
                    </linearGradient>
                  ))}
                </defs>
                <Pie data={stats.microscholarshipByCat} innerRadius={70} outerRadius={90} paddingAngle={4} dataKey="value" stroke="none" cornerRadius={4} onClick={(e) => e && toggleFilter('category', e.name as string)}>
                  {stats.microscholarshipByCat.map((entry: any, index: number) => (
                    <PieCell key={`cell-${index}`} fill={`url(#microGradient-${index})`} style={{ outline: 'none' }} className={`focus:outline-none ${filters.category && filters.category !== entry.name ? 'opacity-30' : 'cursor-pointer hover:brightness-110'}`} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip prefix="$" />} />
                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-textMain)' }} />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pr-[105px] pt-4">
             {filters.category ? (
               <>
                 <span className="text-[24px] font-extrabold text-[#7c3aed] font-manrope leading-none">
                    {((stats.microscholarshipByCat.find(c => c.name === filters.category)?.value || 0) / (stats.totalMicroscholarships||1) * 100).toFixed(1)}%
                 </span>
                 <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mt-1 text-center max-w-[80px]">{filters.category}</span>
               </>
             ) : (
               <>
                 <span className="text-[24px] font-extrabold text-[var(--color-textMain)] font-manrope leading-none">${(stats.totalMicroscholarships/1000000).toFixed(2)}M</span>
                 <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mt-1">Total Value</span>
               </>
             )}
            </div>
          </div>
        </div>

        {/* Top Opportunities (Ranked Bars) */}
        <div className="glass-card p-6 h-[320px] flex flex-col relative">
           <h3 className="font-sora font-extrabold text-[12px] uppercase text-[var(--color-textMain)] tracking-widest mb-5">Applications by Category</h3>
           <div className="flex-1 w-full flex flex-col gap-4 justify-center">
             {stats.sortedCats.slice(0, 5).map((cat: any, idx: number) => (
               <div key={idx} className="flex items-center gap-3 cursor-pointer group" onClick={() => toggleFilter('category', cat.name)}>
                 <div className={`w-7 h-7 rounded-lg border flex items-center justify-center text-[10px] font-extrabold transition-colors ${filters.category === cat.name ? 'bg-[#7c3aed] text-white' : 'bg-indigo-50 border-indigo-100 text-[#7c3aed] group-hover:bg-[#7c3aed]/20'}`}>0{idx+1}</div>
                 <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-extrabold mb-1.5">
                       <span className="text-[var(--color-textMain)] truncate max-w-[130px]" title={cat.name}>{cat.name}</span>
                       <span className="text-[var(--color-textMuted)] font-manrope">{cat.value}</span>
                    </div>
                    <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden">
                       <div className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#38bdf8]" style={{ width: `${(cat.value / (stats.sortedCats[0]?.value||1)) * 100}%` }}></div>
                    </div>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>

      {/* INSIGHTS ROW */}
      <div className="mb-4 flex items-center justify-between mt-10 px-1">
        <h3 className="font-sora font-extrabold text-sm text-[var(--color-textMain)] flex items-center gap-2">
          Insights & Recommendations
        </h3>
      </div>
      <div className="grid grid-cols-6 gap-4 mb-6">
        <InsightCard type="Trend" title="High Volume" desc={`with ${stats.totalApps.toLocaleString()} apps.`} icon={<TrendingUp size={18} />} colorIdx={0} />
        <InsightCard type="Location" title={`${stats.topLoc.name}`} desc={`leads with ${stats.topLoc.value.toLocaleString()} signups.`} icon={<MapPin size={18} />} colorIdx={4} />
        <InsightCard type="Stage" title={`${stats.topOutreach.name}`} desc={`is highly effective.`} icon={<Mail size={18} />} colorIdx={2} />
        <InsightCard type="Top Opp" title={stats.topOpp.name.substring(0, 15)} desc={`tops with ${stats.topOpp.value.toLocaleString()} apps.`} icon={<Trophy size={18} />} colorIdx={7} />
        <InsightCard type="Category" title={`${stats.topCat.name}`} desc={`has ${stats.topCat.value.toLocaleString()} apps.`} icon={<GraduationCap size={18} />} colorIdx={3} />
        <InsightCard type="Rec" title="Scale up" desc={`successful funnels in ${stats.topCat.name}.`} icon={<Lightbulb size={18} />} colorIdx={5} />
      </div>
      
      {/* View All Locations Modal */}
      {showAllLocations && (
         <>
           <div className="fixed inset-0 bg-[#0f172a]/20 backdrop-blur-sm z-[100]" onClick={() => setShowAllLocations(false)}></div>
           <div className="fixed top-[10%] left-1/2 -translate-x-1/2 w-full max-w-2xl bg-[var(--color-glassBg)] rounded-2xl shadow-2xl z-[101] flex flex-col border border-gray-100 max-h-[80vh] overflow-hidden">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-indigo-50/50 to-white">
               <div>
                  <h2 className="text-xl font-sora font-extrabold text-[var(--color-textMain)]">All Locations</h2>
                  <p className="text-[12px] font-bold text-[var(--color-textMuted)] mt-1">Detailed breakdown of all geographic regions and settings.</p>
               </div>
               <button onClick={() => setShowAllLocations(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">✕</button>
             </div>
             
             <div className="p-4 border-b border-gray-50 flex items-center gap-3">
               <div className="relative flex-1">
                 <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                 <input 
                   type="text" 
                   placeholder="Search locations..." 
                   value={locSearch}
                   onChange={(e) => setLocSearch(e.target.value)}
                   className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                 />
               </div>
             </div>
             
             <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  {searchedLocations.map((loc: any, idx: number) => {
                     const isSelected = filters.location === loc.name;
                     return (
                     <div key={idx} className="flex items-center gap-4 cursor-pointer group p-3 hover:bg-gray-50 rounded-xl transition-all" onClick={() => { toggleFilter('location', loc.name); setShowAllLocations(false); }}>
                       <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-extrabold transition-colors ${isSelected ? 'bg-[#7c3aed] text-white' : 'bg-[#f1f5f9] text-[var(--color-textMuted)] group-hover:bg-[#7c3aed] group-hover:text-white'}`}>
                          {idx+1}
                       </div>
                       <div className="flex-1">
                          <div className="flex justify-between items-end mb-1">
                             <span className="text-[var(--color-textMain)] text-[13px] font-extrabold truncate max-w-[150px]">{loc.name}</span>
                             <span className="text-[var(--color-textMain)] font-manrope text-[13px] font-bold">{loc.value.toLocaleString()}</span>
                          </div>
                          <div className="h-2 w-full bg-[#f1f5f9] rounded-full overflow-hidden shadow-inner">
                             <div className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-[#7c3aed] to-[#38bdf8]" style={{ width: `${(loc.value / (stats.sortedLocs[0]?.value || 1)) * 100}%` }}></div>
                          </div>
                       </div>
                     </div>
                   )})}
                   
                   {searchedLocations.length === 0 && (
                     <div className="col-span-2 py-10 text-center text-sm font-bold text-gray-400">No locations found matching your search.</div>
                   )}
                </div>
             </div>
           </div>
         </>
      )}
    </div>
  );
}
