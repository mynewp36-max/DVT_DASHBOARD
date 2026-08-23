const KpiCard = ({ title, value, icon, color, subtext }: any) => {
  const getGradient = () => {
    if (color === 'purple') return 'from-[#7c3aed]/[0.03] via-[#8b5cf6]/[0.02] to-transparent border-[#7c3aed]/10 hover:border-[#7c3aed]/30';
    if (color === 'blue') return 'from-[#38bdf8]/[0.03] via-[#0ea5e9]/[0.02] to-transparent border-[#38bdf8]/10 hover:border-[#38bdf8]/30';
    if (color === 'amber') return 'from-[#fbbf24]/[0.03] via-[#f59e0b]/[0.02] to-transparent border-[#fbbf24]/10 hover:border-[#fbbf24]/30';
    if (color === 'rose') return 'from-[#f43f5e]/[0.03] via-[#e11d48]/[0.02] to-transparent border-[#f43f5e]/10 hover:border-[#f43f5e]/30';
    if (color === 'emerald') return 'from-[#34d399]/[0.03] via-[#10b981]/[0.02] to-transparent border-[#34d399]/10 hover:border-[#34d399]/30';
    return 'from-gray-100/50 via-gray-50 to-transparent border-gray-200';
  };
  
  const getGlowColor = () => {
    if (color === 'purple') return 'bg-[#7c3aed]';
    if (color === 'blue') return 'bg-[#38bdf8]';
    if (color === 'amber') return 'bg-[#fbbf24]';
    if (color === 'rose') return 'bg-[#f43f5e]';
    if (color === 'emerald') return 'bg-[#34d399]';
    return 'bg-gray-400';
  }

  const getIconBg = () => {
    if (color === 'purple') return 'bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-[#7c3aed]/40 text-white';
    if (color === 'blue') return 'bg-gradient-to-br from-[#38bdf8] to-[#0284c7] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-[#38bdf8]/40 text-white';
    if (color === 'amber') return 'bg-gradient-to-br from-[#fbbf24] to-[#d97706] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-[#fbbf24]/40 text-white';
    if (color === 'rose') return 'bg-gradient-to-br from-[#f43f5e] to-[#e11d48] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-[#f43f5e]/40 text-white';
    if (color === 'emerald') return 'bg-gradient-to-br from-[#34d399] to-[#059669] shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-[#34d399]/40 text-white';
    return 'bg-gradient-to-br from-gray-400 to-gray-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] shadow-gray-400/40 text-white';
  };

  return (
    <div className={`glass-card p-5 flex flex-col justify-between group min-h-[140px] relative overflow-hidden transition-all duration-300 hover:-translate-y-[2px] shadow-sm hover:shadow-xl bg-gradient-to-br ${getGradient()} border`}>
      <div className={`absolute top-0 right-0 w-32 h-32 ${getGlowColor()} opacity-[0.04] rounded-full blur-2xl transform translate-x-1/3 -translate-y-1/3 group-hover:opacity-[0.08] transition-opacity duration-300`}></div>
      <div className={`absolute bottom-0 left-0 w-24 h-24 ${getGlowColor()} opacity-[0.03] rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2`}></div>
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-[11px] font-extrabold text-[var(--color-textMuted)] uppercase tracking-wider">{title}</h3>
        <div className={`p-2.5 rounded-xl ${getIconBg()}`}>
          {icon}
        </div>
      </div>
      <div className="relative z-10 mt-auto">
        <div className={`kpi-value ${/[a-zA-Z]/.test(value.toString()) ? 'text-[18px] leading-snug break-words whitespace-normal' : 'text-[28px] truncate leading-tight'} font-manrope font-extrabold text-[var(--color-textMain)] drop-shadow-sm`} title={value.toString()}>{value}</div>
        {subtext && (
          <div className="text-[12px] mt-1.5 flex items-center gap-1.5 font-bold text-[var(--color-textMuted)]">
            <span>{subtext}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default KpiCard;
