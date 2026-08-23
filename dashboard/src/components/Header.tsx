import { Search, Bell, ListFilter, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useFilters } from '../context/FilterContext';

const Header = ({ title, subtitle }: { title: string, subtitle: string }) => {
  const { filters, activeFilterCount, toggleFilter, clearFilters } = useFilters();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (localStorage.getItem('theme') === 'dark') {
      setIsDark(true);
      root.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    setIsDark(!isDark);
  };

  return (
    <>
      <header className="flex justify-between items-end mb-6 pt-8">
        <div>
          <h2 className="text-3xl font-sora font-extrabold text-[var(--color-textMain)] tracking-tight mb-1">{title}</h2>
          <p className="text-[var(--color-textMuted)] text-sm font-medium flex items-center gap-2">
            {subtitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <button onClick={toggleDarkMode} className="glass-card w-10 h-10 flex items-center justify-center text-[var(--color-textMuted)] hover:text-[#7c3aed] !rounded-xl !bg-[var(--color-background)] transition-colors">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="glass-card w-10 h-10 flex items-center justify-center text-[var(--color-textMuted)] hover:text-[#7c3aed] !rounded-xl !bg-[var(--color-background)] transition-colors"><Search size={18} /></button>
            <button className="glass-card w-10 h-10 flex items-center justify-center text-[var(--color-textMuted)] hover:text-[#7c3aed] !rounded-xl !bg-[var(--color-background)] transition-colors relative">
              <Bell size={18} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#f43f5e] rounded-full border-2 border-white"></span>
            </button>
          </div>
        </div>
      </header>
      
      {/* Global Filter Bar shared across pages */}
      <div className="mb-6 flex items-center justify-between">
         <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 text-[11px] font-extrabold text-[var(--color-textMuted)] bg-[var(--color-glassBg)]/50 px-3 py-1.5 rounded-lg shadow-sm border border-white">
              <ListFilter size={14} className="text-[#7c3aed]"/>
              Active Filters ({activeFilterCount})
           </div>
           {Object.entries(filters).map(([k, v]) => v ? (
             <div key={k} className="flex items-center gap-2 bg-[#7c3aed] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm cursor-pointer hover:bg-[#f43f5e] transition-colors" onClick={() => toggleFilter(k as any, v as string)}>
               <span className="capitalize opacity-80">{k}:</span> {v as string} ✕
             </div>
           ) : null)}
         </div>
         {activeFilterCount > 0 && (
           <button onClick={clearFilters} className="text-[11px] font-bold text-[#f43f5e] hover:underline">Reset All Filters</button>
         )}
      </div>
    </>
  );
};

export default Header;
