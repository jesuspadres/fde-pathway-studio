"use client";

export default function KPICard({
  label,
  value,
  suffix,
  good,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  good?: boolean;
}) {
  return (
    <div className="bg-white rounded-[3px] px-5 py-4 border border-border min-w-[140px] transition-shadow duration-200 hover:shadow-md">
      <div className="text-[11px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
        {label}
      </div>
      <div
        className={`text-[28px] font-bold font-display ${good ? "text-node-end" : "text-node-webhook"}`}
      >
        {value}
        {suffix && (
          <span className="text-sm text-text-dim ml-0.5">{suffix}</span>
        )}
      </div>
    </div>
  );
}
