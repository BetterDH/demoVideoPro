"use client";

interface HeroBackgroundProps {
  mouseX: number;
  mouseY: number;
}

export function HeroBackground({ mouseX, mouseY }: HeroBackgroundProps) {
  const glowStyle = {
    transform: `translate(${mouseX * 16}px, ${mouseY * 16}px)`,
  };

  const gridOffsetStyle = {
    transform: `translate(${mouseX * -8}px, ${mouseY * -8}px)`,
  };

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[conic-gradient(from_120deg_at_50%_50%,rgba(6,182,212,0.08),rgba(99,102,241,0.08),rgba(6,182,212,0.08))] animate-[spin_20s_linear_infinite]" />
      <div
        style={glowStyle}
        className="absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl transition-transform duration-300"
      />
      <div className="absolute bottom-[-8rem] left-[-5rem] h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="absolute right-[-4rem] top-[-6rem] h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />

      <div
        style={gridOffsetStyle}
        className="absolute inset-0 opacity-30 transition-transform duration-300"
      >
        <div className="h-full w-full bg-[linear-gradient(rgba(148,163,184,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.15)_1px,transparent_1px)] bg-[size:38px_38px]" />
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_0%,rgba(2,6,23,0.95)_62%)]" />
    </div>
  );
}
