"use client";

import { useT } from "@/lib/i18n";

export default function Coupon({
  title,
  note,
  color,
  index,
  compact = false,
}: {
  title: string;
  note: string;
  color: string;
  index: number;
  compact?: boolean;
}) {
  const t = useT();
  return (
    <div
      className="coupon paper relative overflow-hidden rounded-2xl text-left"
      style={{ width: compact ? 200 : "min(86vw, 380px)", ["--r" as string]: compact ? "8px" : "12px" }}
    >
      <div className="relative px-6 pb-4 pt-5" style={{ background: `linear-gradient(135deg, ${color}1f, transparent 70%)` }}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-amethyst">{t.gifts.couponLabel(index + 1)}</span>
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white" style={{ background: color }}>
            ♥
          </span>
        </div>
        <p className={`hand mt-2 font-bold leading-[1.05] text-ink ${compact ? "text-2xl" : "text-[2.4rem]"}`}>{title}</p>
        {!compact && <p className="mt-2 text-[0.98rem] text-ink-soft">{note}</p>}
      </div>
      <div className="mx-5 border-t-2 border-dashed border-amethyst/25" />
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
        <span className={`text-ink-soft ${compact ? "text-[0.7rem]" : "text-sm"}`}>{t.gifts.couponFooter}</span>
        {!compact && (
          <span className="hand rotate-[-8deg] rounded-md border-2 border-rose/70 px-2 text-lg font-bold leading-tight text-rose-ink">
            {t.gifts.stamp}
          </span>
        )}
      </div>
    </div>
  );
}
