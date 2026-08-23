import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, BarChart3, TrendingUp, Globe2, PieChart, GraduationCap, Lightbulb, Filter
} from 'lucide-react';
import { useFilters } from '../context/FilterContext';

const Sidebar = () => {
  const { filters, toggleFilter, clearFilters, uniqueCategories, uniqueLocations, uniqueOutreach } = useFilters();

  return (
    <div className="w-64 h-screen glass-panel fixed left-0 top-0 flex flex-col pt-8 pb-6 px-5 z-50">
      <div className="flex items-center gap-3 mb-12 px-1">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#f43f5e] flex items-center justify-center text-white font-extrabold text-xl shadow-[0_0_15px_rgba(124,58,237,0.3)] border border-white/20">
          E
        </div>
        <div>
          <h1 className="font-sora font-extrabold text-lg text-[var(--color-textMain)] leading-tight tracking-tight">EXCELERATE</h1>
          <span className="text-[10px] font-inter text-[var(--color-textMuted)] font-semibold uppercase tracking-widest">Analytics</span>
        </div>
      </div>
      
      <nav className="flex-1 flex flex-col gap-2">
        <NavItem to="/" icon={<LayoutDashboard size={18} />} label="Overview" />
        <NavItem to="/performance" icon={<BarChart3 size={18} />} label="Opportunity Performance" />
        <NavItem to="/trends" icon={<TrendingUp size={18} />} label="Applications & Trends" />
        <NavItem to="/geo" icon={<Globe2 size={18} />} label="Geographic Insights" />
        <NavItem to="/outreach-analysis" icon={<PieChart size={18} />} label="Outreach Analysis" />
        <NavItem to="/scholarship-analysis" icon={<GraduationCap size={18} />} label="Scholarship Analysis" />
        <NavItem to="/insights-recommendations" icon={<Lightbulb size={18} />} label="Insights & Recommendations" />
      </nav>

      <div className="mt-8 relative px-1">
        <div className="bg-[var(--color-glassBg)]/40 rounded-2xl p-4 border border-white/80 shadow-sm backdrop-blur-md relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#7c3aed] opacity-5 rounded-full blur-xl"></div>
          
          <h3 className="text-[13px] font-sora font-extrabold text-[var(--color-textMain)] mb-4">Quick Filters</h3>
          
          <div className="flex flex-col gap-3.5 relative z-10 mb-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-[var(--color-textMain)]">Opportunity Category</label>
              <select 
                 className="w-full bg-[var(--color-glassBg)] border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-textMain)] focus:outline-none focus:border-[#7c3aed]"
                 value={filters.category || ""}
                 onChange={(e) => {
                   if (filters.category) toggleFilter('category', filters.category); // clear old
                   if (e.target.value) toggleFilter('category', e.target.value);     // set new
                 }}
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-[var(--color-textMain)]">Location</label>
              <select 
                 className="w-full bg-[var(--color-glassBg)] border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-textMain)] focus:outline-none focus:border-[#7c3aed]"
                 value={filters.location || ""}
                 onChange={(e) => {
                   if (filters.location) toggleFilter('location', filters.location);
                   if (e.target.value) toggleFilter('location', e.target.value);
                 }}
              >
                <option value="">All Locations</option>
                {uniqueLocations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-[var(--color-textMain)]">Outreach Channel</label>
              <select 
                 className="w-full bg-[var(--color-glassBg)] border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-textMain)] focus:outline-none focus:border-[#7c3aed]"
                 value={filters.outreach || ""}
                 onChange={(e) => {
                   if (filters.outreach) toggleFilter('outreach', filters.outreach);
                   if (e.target.value) toggleFilter('outreach', e.target.value);
                 }}
              >
                <option value="">All Channels</option>
                {uniqueOutreach.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-3 relative z-10">
            <button onClick={clearFilters} className="w-full py-2.5 bg-[#6366f1] text-white hover:brightness-110 transition-all rounded-xl text-[11px] font-extrabold shadow-sm flex items-center justify-center gap-2">
              <Filter size={12} className="text-white"/> Reset All Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ to, icon, label, disabled = false }: { to: string, icon: React.ReactNode, label: string, disabled?: boolean }) => {
  if (disabled) {
    return (
      <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-[13px] font-bold text-[#94a3b8] cursor-not-allowed opacity-60">
        {icon}
        {label}
      </div>
    );
  }

  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 text-[13px] font-bold ${
          isActive 
            ? 'nav-active' 
            : 'text-[#0f172a] hover:bg-gradient-to-r hover:from-[#7c3aed]/10 hover:to-transparent hover:text-[#7c3aed] hover:shadow-sm'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
};

export default Sidebar;
