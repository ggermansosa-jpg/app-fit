"use client";

import type { ReactNode } from "react";

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="sheet-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}

export function Check({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button className={`check ${on ? "on" : ""}`} onClick={onClick} aria-label={label} aria-pressed={on}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
    </button>
  );
}

export function MacroBar({ lbl, val, tgt, color }: { lbl: string; val: number; tgt: number; color: string }) {
  const pct = Math.min(100, tgt ? (val / tgt) * 100 : 0);
  return (
    <div className="bar">
      <div className="lbl"><span>{lbl}</span><span><b>{Math.round(val)}</b>/{Math.round(tgt)} g</span></div>
      <div className="trk"><div className="fil" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

export function Ring({ val, tgt }: { val: number; tgt: number }) {
  const r = 36, C = 2 * Math.PI * r, pct = Math.min(1, tgt ? val / tgt : 0);
  return (
    <svg className="ring" viewBox="0 0 84 84" role="img" aria-label={`${Math.round(val)} de ${tgt} kcal`}>
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--acc)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 42 42)" />
      <text x="42" y="40" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">{Math.round(val)}</text>
      <text x="42" y="55" textAnchor="middle" fontSize="10" fill="var(--muted)">kcal</text>
    </svg>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map(([v, l]) => (
        <button type="button" key={v} className={value === v ? "on" : ""} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}
