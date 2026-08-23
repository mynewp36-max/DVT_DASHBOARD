const CustomTooltip = ({ active, payload, label, prefix = '' }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-xl p-3.5 z-50">
        <p className="text-[11px] font-bold text-[#64748b] mb-1.5 tracking-wider">{label || payload[0].name}</p>
        <p className="text-[#0f172a] text-lg font-extrabold font-manrope">{prefix}{Number(payload[0].value).toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

export default CustomTooltip;
