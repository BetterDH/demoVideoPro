"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HeroBackground } from "./HeroBackground";
import { HeroCta } from "./HeroCta";
import { HeroParticleCanvas } from "./HeroParticleCanvas";

export default function AIHeroPage() {
  const [mounted, setMounted] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="min-h-screen bg-slate-950 font-sans text-slate-100"
      onMouseMove={(event) => {
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        setMouse({ x, y });
      }}
    >
      <header className="border-b border-slate-800/80 bg-slate-950/80 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-slate-400 transition hover:text-white"
          >
            ← 返回首页
          </Link>
          <h1 className="text-lg font-semibold text-white">
            题目三：AI 产品首页 Hero 区
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      <main className="relative mx-auto flex min-h-[calc(100vh-57px)] w-full max-w-6xl items-center px-6 py-12">
        <HeroBackground mouseX={mouse.x} mouseY={mouse.y} />
        <HeroParticleCanvas mouseX={mouse.x} mouseY={mouse.y} />

        <section className="relative z-10 mx-auto w-full max-w-4xl text-center">
          <p
            className={`mb-6 inline-flex items-center rounded-full border border-cyan-300/35 bg-cyan-400/10 px-4 py-1 text-xs tracking-[0.15em] text-cyan-200 transition-all duration-700 ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            NEXT-GEN AI WORKSPACE
          </p>

          <h2
            className={`text-balance text-4xl font-semibold leading-tight text-white transition-all duration-700 md:text-6xl ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            为创作者打造的
            <span className="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">
              {" "}
              智能协作首页体验
            </span>
          </h2>

          <p
            className={`mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 transition-all duration-700 delay-100 md:text-lg ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            Mu Copilot 将内容策划、视觉生成与多端发布整合在同一条工作流中，
            让团队在分钟级完成从灵感到上线的全流程交付。
          </p>

          <div className="mt-10">
            <HeroCta mounted={mounted} />
          </div>

          <div
            className={`mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-3 transition-all duration-700 delay-200 ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            <article className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40">
              <p className="text-xs text-slate-400">生成速度</p>
              <p className="mt-1 text-2xl font-semibold text-cyan-300">2.1x</p>
              <p className="mt-2 text-xs text-slate-400">从文案到视觉的一体化提速</p>
            </article>
            <article className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-violet-300/40">
              <p className="text-xs text-slate-400">模型协同</p>
              <p className="mt-1 text-2xl font-semibold text-violet-300">12+</p>
              <p className="mt-2 text-xs text-slate-400">可编排的多模态智能模块</p>
            </article>
            <article className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/40">
              <p className="text-xs text-slate-400">上线周期</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-300">-48%</p>
              <p className="mt-2 text-xs text-slate-400">缩短 Campaign 交付周期</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
