"use client";

interface HeroCtaProps {
  mounted: boolean;
}

export function HeroCta({ mounted }: HeroCtaProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-700 ${
        mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      <button
        type="button"
        className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(56,189,248,0.25)] transition duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(139,92,246,0.35)]"
      >
        <span className="relative z-10">立即体验 Mu Copilot</span>
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>

      <button
        type="button"
        className="rounded-xl border border-slate-300/25 bg-slate-900/50 px-6 py-3 text-sm font-semibold text-slate-100 transition duration-300 hover:scale-[1.03] hover:border-cyan-300/45 hover:bg-slate-800/70"
      >
        查看 Demo 视频
      </button>
    </div>
  );
}
