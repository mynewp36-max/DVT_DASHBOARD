import { useMemo } from 'react';
import { 
  Lightbulb, BrainCircuit, Target, AlertTriangle, TrendingUp, Filter, Sparkles, 
  Activity, Building2, Zap, ArrowUpRight, AlertCircle, ChevronRight
} from 'lucide-react';
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceArea
} from 'recharts';

import Header from '../components/Header';
import { useFilters } from '../context/FilterContext';

export default function InsightsRecommendations() {
  const { filters, filteredRecords, clearFilters, toggleFilter } = useFilters();

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const analysis = useMemo(() => {
    let totalMicroscholarship = 0;
    const catMap = new Map();
    const oppMap = new Map();
    const outMap = new Map();
    const locMap = new Map();
    
    // For scatter plot: Map oppName -> { apps, funding, category }
    const oppStats = new Map();

    filteredRecords.forEach((r: any) => {
      const amt = r.microscholarship || 0;
      totalMicroscholarship += amt;
      
      catMap.set(r.category, (catMap.get(r.category) || 0) + 1);
      outMap.set(r.outreach, (outMap.get(r.outreach) || 0) + 1);
      oppMap.set(r.opportunity, (oppMap.get(r.opportunity) || 0) + 1);
      locMap.set(r.location, (locMap.get(r.location) || 0) + 1);
      
      if (!oppStats.has(r.opportunity)) {
         oppStats.set(r.opportunity, { name: r.opportunity, apps: 0, funding: 0, category: r.category });
      }
      const s = oppStats.get(r.opportunity);
      s.apps += 1;
      s.funding += amt;
    });

    const sortMap = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({name, value})).sort((a,b) => b.value - a.value);
    
    const sortedCats = sortMap(catMap);
    const sortedOuts = sortMap(outMap);
    const sortedOpps = sortMap(oppMap);
    const sortedLocs = sortMap(locMap);
    
    const topCat = sortedCats[0] || {name: 'None', value: 0};
    const topOut = sortedOuts[0] || {name: 'None', value: 0};
    const topOpp = sortedOpps[0] || {name: 'None', value: 0};
    const topLoc = sortedLocs[0] || {name: 'None', value: 0};

    // Scatter Data & Quadrant Medians
    const scatterData = Array.from(oppStats.values());
    const sortedByApps = [...scatterData].sort((a,b) => a.apps - b.apps);
    const sortedByFunding = [...scatterData].sort((a,b) => a.funding - b.funding);
    
    const medianApps = sortedByApps.length ? sortedByApps[Math.floor(sortedByApps.length / 2)]?.apps || 0 : 0;
    const medianFunding = sortedByFunding.length ? sortedByFunding[Math.floor(sortedByFunding.length / 2)]?.funding || 0 : 0;
    
    // Insights Generation (Recommendation Cards)
    const insights = [];
    
    if (topOpp.value > 0) {
      insights.push({
         type: 'Performance Signal',
         icon: <Target size={16} className="text-[#38bdf8]" />,
         color: 'border-[#38bdf8]',
         title: 'Volume Dominance',
         observation: `${topOpp.name} is the primary driver in this segment.`,
         evidence: `${topOpp.value.toLocaleString()} apps (${((topOpp.value / filteredRecords.length)*100).toFixed(1)}% share)`,
         action: 'Consider allocating additional marketing budget to scale this asset further.',
         confidence: 'High'
      });
    }

    if (sortedOuts.length > 1) {
      const weakestOut = sortedOuts[sortedOuts.length-1];
      insights.push({
         type: 'Outreach Risk',
         icon: <AlertTriangle size={16} className="text-[#f43f5e]" />,
         color: 'border-[#f43f5e]',
         title: 'Funnel Bottleneck',
         observation: `${weakestOut.name} shows critically low engagement.`,
         evidence: `Only ${weakestOut.value.toLocaleString()} applications recorded.`,
         action: 'Review the user journey immediately preceding this stage to remove friction.',
         confidence: 'Medium'
      });
    }
    
    if (totalMicroscholarship > 0) {
      const catFundMap = new Map();
      filteredRecords.forEach((r: any) => catFundMap.set(r.category, (catFundMap.get(r.category) || 0) + (r.microscholarship||0)));
      const topFundCat = Array.from(catFundMap.entries()).sort((a,b) => b[1] - a[1])[0];
      
      insights.push({
         type: 'Financial Strategy',
         icon: <TrendingUp size={16} className="text-[#34d399]" />,
         color: 'border-[#34d399]',
         title: 'Capital Concentration',
         observation: `${topFundCat[0]} commands the highest microscholarship allocation.`,
         evidence: `$${topFundCat[1].toLocaleString()} total funding.`,
         action: 'Evaluate ROI against lower-funded categories for efficient capital deployment.',
         confidence: 'High'
      });
    }

    if (sortedCats.length > 1) {
      const runnerUpCat = sortedCats[1];
      insights.push({
         type: 'Growth Opportunity',
         icon: <Lightbulb size={16} className="text-[#fbbf24]" />,
         color: 'border-[#fbbf24]',
         title: 'Emerging Segment',
         observation: `${runnerUpCat.name} is showing strong secondary volume.`,
         evidence: `${runnerUpCat.value.toLocaleString()} applications.`,
         action: 'Run A/B testing on outreach channels specifically for this category.',
         confidence: 'High'
      });
    }

    // Advanced Intelligence Stream (Feed)
    const stream = [];
    
    // Anomaly: High Volume, Zero/Low Funding
    const highVolLowFund = scatterData.filter(d => d.apps > medianApps * 1.5 && d.funding < medianFunding * 0.5);
    highVolLowFund.forEach(d => {
       stream.push({
          type: 'Anomaly', priority: 'Attention', title: 'High Volume, Low Capital Conversion',
          desc: `${d.name} drives high application volume (${d.apps.toLocaleString()}) but converts little funding ($${d.funding.toLocaleString()}). Investigate qualification criteria.`,
          actionFilter: { opportunity: d.name }
       });
    });

    // Anomaly: High Funding, Low Volume
    const highFundLowVol = scatterData.filter(d => d.funding > medianFunding * 1.5 && d.apps < medianApps * 0.5);
    highFundLowVol.forEach(d => {
       stream.push({
          type: 'Opportunity', priority: 'Positive', title: 'High Capital Efficiency',
          desc: `${d.name} generated $${d.funding.toLocaleString()} from only ${d.apps.toLocaleString()} apps. Identify the traffic source and scale it.`,
          actionFilter: { opportunity: d.name }
       });
    });
    
    // Concentration Risk
    if (topLoc.value / (filteredRecords.length||1) > 0.4) {
       stream.push({
          type: 'Risk Alert', priority: 'Critical', title: 'Geographic Concentration Risk',
          desc: `${topLoc.name} constitutes ${((topLoc.value / (filteredRecords.length||1))*100).toFixed(1)}% of all volume. Expanding to secondary markets is highly recommended to diversify risk.`,
          actionFilter: { location: topLoc.name }
       });
    }
    
    // Cross-Dimensional Correlation
    if (sortedLocs.length > 0 && sortedCats.length > 0) {
       stream.push({
          type: 'Correlation', priority: 'Insight', title: 'Category × Location Synergy',
          desc: `The dataset indicates a primary structural reliance on ${topCat.name} intersecting with ${topLoc.name}. This is the core engine of the current filter view.`,
          actionFilter: null
       });
    }
    
    // Rank actions for "What Needs Attention Now"
    const urgentActions = [
      {
         rank: 1, title: 'Address Funnel Bottleneck', metric: `${sortedOuts[sortedOuts.length-1]?.name || 'N/A'} (${sortedOuts[sortedOuts.length-1]?.value || 0} apps)`, 
         action: 'Audit user experience prior to this stage.', color: 'text-rose-500', bg: 'bg-rose-50'
      },
      {
         rank: 2, title: 'Scale Top Performer', metric: `${topOpp.name} (${topOpp.value} apps)`, 
         action: 'Allocate experimental ad spend.', color: 'text-blue-500', bg: 'bg-blue-50'
      },
      {
         rank: 3, title: 'Diversify Geography', metric: `${topLoc.name} (${((topLoc.value / (filteredRecords.length||1))*100).toFixed(1)}% conc.)`, 
         action: 'Launch campaigns in adjacent regions.', color: 'text-emerald-500', bg: 'bg-emerald-50'
      }
    ];

    return {
      topCat, topOut, topOpp, topLoc, totalMicroscholarship, 
      scatterData, medianApps, medianFunding,
      insights, stream, urgentActions
    };
  }, [filteredRecords]);

  const ScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const volShare = ((data.apps / (filteredRecords.length||1)) * 100).toFixed(1);
      const fundShare = analysis.totalMicroscholarship ? ((data.funding / analysis.totalMicroscholarship) * 100).toFixed(1) : 0;
      
      return (
        <div className="bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-[var(--color-glassBorder)] min-w-[280px]">
          <div className="flex items-center gap-2 mb-2">
             <div className="w-2 h-2 rounded-full bg-[#7c3aed]"></div>
             <div className="text-[10px] font-extrabold text-[#7c3aed] uppercase tracking-widest">{data.category}</div>
          </div>
          <div className="text-[15px] font-bold text-[var(--color-textMain)] mb-4 leading-tight">{data.name}</div>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-[var(--color-glassBg)] p-3 rounded-xl">
               <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] mb-1 uppercase tracking-widest">Volume</div>
               <div className="text-[14px] font-bold text-[var(--color-textMain)]">{data.apps.toLocaleString()}</div>
               <div className="text-[10px] font-bold text-[#38bdf8] mt-1">{volShare}% share</div>
             </div>
             <div className="bg-[var(--color-glassBg)] p-3 rounded-xl">
               <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] mb-1 uppercase tracking-widest">Funding</div>
               <div className="text-[14px] font-bold text-emerald-600">${data.funding.toLocaleString()}</div>
               <div className="text-[10px] font-bold text-emerald-500 mt-1">{fundShare}% share</div>
             </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex-1 min-h-screen pb-12 relative">
      <Header title="Insights & Recommendations" subtitle="Decision intelligence, anomaly detection, and strategic priority matrix." />

      {/* INTELLIGENCE ENGINE CONTEXT */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-6 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#7c3aed] shadow-sm">
               <BrainCircuit size={20} />
            </div>
            <div>
               <h3 className="font-sora font-extrabold text-sm text-[#0f172a]">Intelligence Engine Active</h3>
               <p className="text-[11px] font-bold text-[#64748b]">
                 Synthesizing {filteredRecords.length.toLocaleString()} records across {activeFilterCount} dimensions to surface decision-ready insights.
               </p>
            </div>
         </div>
         {activeFilterCount > 0 && (
           <button onClick={clearFilters} className="text-xs font-extrabold text-white bg-[#7c3aed] hover:bg-[#6d28d9] px-4 py-2 rounded-lg transition-colors flex items-center gap-2 shadow-md hover:shadow-lg">
             <Filter size={14} /> Clear Analysis Scope
           </button>
         )}
      </div>

      {/* ADVANCED KPI LAYER */}
      <div className="grid grid-cols-5 gap-4 mb-6">
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] group hover:border-[#7c3aed]/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
               <Activity size={12} className="text-[#7c3aed]" /> Analyzed Volume
            </div>
            <div className="text-2xl font-manrope font-extrabold text-[var(--color-textMain)] mb-1 group-hover:text-[#7c3aed] transition-colors">{filteredRecords.length.toLocaleString()}</div>
            <div className="text-[10px] font-bold text-[var(--color-textMuted)]">Applications in view</div>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] group hover:border-[#38bdf8]/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
               <Target size={12} className="text-[#38bdf8]" /> Top Performer
            </div>
            <div className="text-lg font-sora font-extrabold text-[var(--color-textMain)] mb-1 truncate group-hover:text-[#38bdf8] transition-colors" title={analysis.topOpp.name}>{analysis.topOpp.name}</div>
            <div className="text-[10px] font-bold text-[var(--color-textMuted)]">{analysis.topOpp.value.toLocaleString()} Apps</div>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] group hover:border-[#34d399]/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
               <Building2 size={12} className="text-[#34d399]" /> Primary Market
            </div>
            <div className="text-lg font-sora font-extrabold text-[var(--color-textMain)] mb-1 truncate group-hover:text-[#34d399] transition-colors" title={analysis.topLoc.name}>{analysis.topLoc.name}</div>
            <div className="text-[10px] font-bold text-[var(--color-textMuted)]">{((analysis.topLoc.value / (filteredRecords.length||1))*100).toFixed(1)}% concentration</div>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] group hover:border-[#f43f5e]/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
               <AlertTriangle size={12} className="text-[#f43f5e]" /> Weakest Funnel
            </div>
            <div className="text-lg font-sora font-extrabold text-[var(--color-textMain)] mb-1 truncate group-hover:text-[#f43f5e] transition-colors" title={analysis.topOut.name}>{analysis.topOut.name}</div>
            <div className="text-[10px] font-bold text-[#f43f5e]">Requires attention</div>
         </div>
         <div className="glass-card p-4 !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] group hover:border-[#fbbf24]/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
               <Zap size={12} className="text-[#fbbf24]" /> Capital Deployed
            </div>
            <div className="text-2xl font-manrope font-extrabold text-[var(--color-textMain)] mb-1 group-hover:text-[#fbbf24] transition-colors">${(analysis.totalMicroscholarship / 1000).toFixed(1)}k</div>
            <div className="text-[10px] font-bold text-[var(--color-textMuted)]">Total microscholarship</div>
         </div>
      </div>

      <div className="grid grid-cols-12 gap-6 mb-6">
        
        {/* PRIORITY MATRIX (SCATTER PLOT) */}
        <div className="col-span-8 glass-card p-6 h-[500px] flex flex-col relative">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-sora font-extrabold text-[14px] text-[var(--color-textMain)]">Priority Matrix: Volume vs Capital</h3>
            <div className="text-[10px] font-extrabold text-[var(--color-textMuted)] bg-[var(--color-glassBg)] px-2 py-1 rounded">Interactive Quadrants</div>
          </div>
          <p className="text-[11px] font-bold text-[var(--color-textMuted)] mb-6">Hover over entities to identify high-value anomalies and prioritize resource allocation.</p>
          
          <div className="flex-1 w-full -ml-4 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis type="number" dataKey="apps" name="Applications" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(v) => v>=1000?`${(v/1000).toFixed(1)}k`:v} />
                <YAxis type="number" dataKey="funding" name="Funding" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} tickFormatter={(v) => v>=1000?`$${(v/1000).toFixed(1)}k`:`$${v}`} />
                <ZAxis type="category" dataKey="name" name="Opportunity" />
                
                {/* Quadrant Overlays */}
                <ReferenceArea x1={analysis.medianApps} y1={analysis.medianFunding} fill="#10b981" fillOpacity={0.03} />
                <ReferenceArea x2={analysis.medianApps} y2={analysis.medianFunding} fill="#64748b" fillOpacity={0.03} />
                <ReferenceArea x1={analysis.medianApps} y2={analysis.medianFunding} fill="#3b82f6" fillOpacity={0.03} />
                <ReferenceArea x2={analysis.medianApps} y1={analysis.medianFunding} fill="#f59e0b" fillOpacity={0.03} />
                
                <RechartsTooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: '3 3', stroke: 'rgba(124,58,237,0.3)', strokeWidth: 1 }} />
                <Scatter data={analysis.scatterData} fill="#7c3aed" fillOpacity={0.8} shape="circle" animationDuration={1000} />
              </ScatterChart>
            </ResponsiveContainer>
            
            {/* Quadrant Labels */}
            <div className="absolute top-4 right-4 text-[9px] font-extrabold text-emerald-600 uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">High Priority / High Capital</div>
            <div className="absolute bottom-10 right-4 text-[9px] font-extrabold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">High Volume Base</div>
            <div className="absolute top-4 left-16 text-[9px] font-extrabold text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">Capital Intensive / Low Vol</div>
            <div className="absolute bottom-10 left-16 text-[9px] font-extrabold text-slate-500 uppercase tracking-widest bg-slate-500/10 px-2 py-1 rounded backdrop-blur-sm pointer-events-none">Stable Profile</div>
          </div>
        </div>

        {/* WHAT NEEDS ATTENTION NOW */}
        <div className="col-span-4 flex flex-col gap-4">
           <div className="glass-card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white opacity-5 rounded-full blur-3xl"></div>
              <h3 className="font-sora font-extrabold text-[14px] mb-4 flex items-center gap-2">
                 <AlertCircle size={16} className="text-[#38bdf8]" /> What Needs Attention Now?
              </h3>
              <div className="flex flex-col gap-4 relative z-10">
                 {analysis.urgentActions.map((action, idx) => (
                    <div key={idx} className="flex gap-3 items-start group cursor-default">
                       <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-extrabold ${action.bg} ${action.color} shrink-0 mt-0.5`}>
                          {action.rank}
                       </div>
                       <div>
                          <div className="text-[12px] font-extrabold text-white mb-0.5 group-hover:text-[#38bdf8] transition-colors">{action.title}</div>
                          <div className="text-[10px] font-bold text-slate-300 mb-1">{action.metric}</div>
                          <div className="text-[11px] font-medium text-slate-400 leading-snug">{action.action}</div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
           
           {/* Primary Recommendation Card */}
           {analysis.insights.length > 0 && (
             <div className={`glass-card p-4 border border-[var(--color-glassBorder)] border-l-4 ${analysis.insights[0].color} !bg-[var(--color-glassBg)] hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex-1 flex flex-col justify-center`}>
                <div className="flex items-center justify-between mb-3">
                   <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)]`}>{analysis.insights[0].icon}</div>
                      <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest">{analysis.insights[0].type}</span>
                   </div>
                   <span className="text-[9px] font-extrabold bg-green-500/10 text-green-500 px-2 py-0.5 rounded uppercase tracking-widest">{analysis.insights[0].confidence} Confidence</span>
                </div>
                <h4 className="font-sora font-extrabold text-[13px] text-[var(--color-textMain)] mb-2">{analysis.insights[0].title}</h4>
                <div className="!bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] p-3 rounded-lg mb-3 transition-colors group-hover:border-indigo-500/30">
                   <p className="text-[11px] font-bold text-[var(--color-textMain)] mb-1">
                     <span className="text-[var(--color-textMuted)] mr-1">Observation:</span> {analysis.insights[0].observation}
                   </p>
                   <p className="text-[11px] font-bold text-[var(--color-textMain)]">
                     <span className="text-[var(--color-textMuted)] mr-1">Evidence:</span> <span className="text-[var(--color-textMain)]">{analysis.insights[0].evidence}</span>
                   </p>
                </div>
                <p className="text-[11.5px] font-semibold text-[#7c3aed] leading-relaxed flex items-start gap-1">
                   <ChevronRight size={14} className="mt-0.5 shrink-0" /> <strong>Action:</strong> {analysis.insights[0].action}
                </p>
             </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 mb-6">
         {/* SECONDARY RECOMMENDATIONS */}
         <div className="col-span-4 flex flex-col gap-4">
            {analysis.insights.slice(1, 4).map((insight, idx) => (
              <div key={idx} className={`glass-card p-4 border border-[var(--color-glassBorder)] border-l-4 ${insight.color} !bg-[var(--color-glassBg)] hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group`}>
                 <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                       <div className={`p-1.5 rounded-md !bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)]`}>{insight.icon}</div>
                       <span className="text-[10px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-widest">{insight.type}</span>
                    </div>
                 </div>
                 <h4 className="font-sora font-extrabold text-[13px] text-[var(--color-textMain)] mb-2">{insight.title}</h4>
                 <div className="!bg-[var(--color-glassBg)] border border-[var(--color-glassBorder)] p-3 rounded-lg mb-3 transition-colors group-hover:border-indigo-500/30">
                    <p className="text-[11px] font-bold text-[var(--color-textMain)] mb-1">
                      <span className="text-[var(--color-textMuted)] mr-1">Observation:</span> {insight.observation}
                    </p>
                    <p className="text-[11px] font-bold text-[var(--color-textMain)]">
                      <span className="text-[var(--color-textMuted)] mr-1">Evidence:</span> <span className="text-[var(--color-textMain)]">{insight.evidence}</span>
                    </p>
                 </div>
                 <p className="text-[11px] font-semibold text-[#7c3aed] leading-relaxed flex items-start gap-1">
                    <ChevronRight size={14} className="shrink-0" /> {insight.action}
                 </p>
              </div>
            ))}
         </div>

         {/* DECISION INTELLIGENCE STREAM */}
         <div className="col-span-8 glass-card p-6 flex flex-col relative h-[530px]">
            <div className="flex justify-between items-center mb-4">
               <div>
                  <h3 className="font-sora font-extrabold text-[14px] text-[var(--color-textMain)] flex items-center gap-2">
                     <Sparkles size={16} className="text-[#7c3aed]" /> Decision Intelligence Stream
                  </h3>
                  <p className="text-[11px] font-bold text-[var(--color-textMuted)] mt-1">Real-time anomaly detection and multidimensional insights.</p>
               </div>
               <div className="text-[10px] font-extrabold text-indigo-500 bg-indigo-50 px-2 py-1 rounded border border-indigo-100 flex items-center gap-1">
                  <Activity size={12} /> {analysis.stream.length} Signals Detected
               </div>
            </div>
            
            <div className="flex-1 w-full flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 pb-2">
               {analysis.stream.length > 0 ? analysis.stream.map((item, idx) => (
                  <div key={idx} className="group bg-white border border-gray-100 p-4 rounded-xl hover:border-indigo-200 hover:shadow-md transition-all duration-300">
                     <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-extrabold text-white bg-[#0f172a] px-2 py-0.5 rounded uppercase tracking-widest">{item.type}</span>
                           <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded ${item.priority === 'Critical' ? 'bg-rose-50 text-rose-600' : item.priority === 'Positive' ? 'bg-emerald-50 text-emerald-600' : item.priority === 'Attention' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                              {item.priority}
                           </span>
                        </div>
                        {item.actionFilter && (
                           <button 
                             onClick={() => {
                               Object.entries(item.actionFilter).forEach(([k, v]) => toggleFilter(k as any, v as string));
                             }}
                             className="text-[10px] font-extrabold text-[#7c3aed] hover:bg-indigo-50 px-2 py-1 rounded transition-colors flex items-center gap-1 opacity-0 group-hover:opacity-100"
                           >
                              Filter Scope <ArrowUpRight size={12} />
                           </button>
                        )}
                     </div>
                     <h4 className="font-sora font-extrabold text-[13px] text-[#0f172a] mb-1.5">{item.title}</h4>
                     <p className="text-[12px] font-medium text-[#475569] leading-relaxed">{item.desc}</p>
                  </div>
               )) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                     <BrainCircuit size={32} className="text-gray-300 mb-3" />
                     <h4 className="font-sora font-extrabold text-[13px] text-gray-500 mb-1">No Critical Signals</h4>
                     <p className="text-[11px] font-medium text-gray-400 max-w-[250px]">The intelligence engine hasn't detected any significant anomalies in the current filtered scope.</p>
                  </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
