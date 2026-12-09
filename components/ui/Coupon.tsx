import { birthday } from "@/content/birthday";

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
  return (
    <div
      className="coupon paper relative overflow-hidden rounded-2xl text-left"
      style={{ width: compact ? 200 : "min(86vw, 380px)", ["--r" as string]: compact ? "8px" : "12px" }}
    >
      <div className="relative px-6 pb-4 pt-5" style={{ background: `linear-gradient(135deg, ${color}26, transparent 70%)` }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amethyst/80">Love coupon no. {index + 1}</span>
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: color }}>
            ♥
          </span>
        </div>
        <p className={`hand mt-2 leading-[1.05] text-[#33175f] ${compact ? "text-2xl" : "text-[2.4rem]"}`}>{title}</p>
        {!compact && <p className="mt-2 text-[0.98rem] text-[#5b3a8c]">{note}</p>}
      </div>
      <div className="mx-5 border-t-2 border-dashed border-amethyst/25" />
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
        <span className={`text-[#5b3a8c] ${compact ? "text-[0.7rem]" : "text-sm"}`}>{birthday.gifts.couponFooter}</span>
        {!compact && (
          <span className="hand rotate-[-8deg] rounded-md border-2 border-rose-deep/70 px-2 text-lg leading-tight text-rose-deep">
            valid forever
          </span>
        )}
      </div>
    </div>
  );
}
