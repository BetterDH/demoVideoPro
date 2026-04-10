"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { usePromptOptimizer } from "./usePromptOptimizer";

export default function PromptOptimizerPage() {
  const [prompt, setPrompt] = useState("");
  const { result, phase, error, generate, cancelCurrent } = usePromptOptimizer();

  const phaseText = useMemo(() => {
    if (phase === "thinking") return "正在思考中...";
    if (phase === "streaming") return "正在输出中...";
    if (phase === "done") return "生成完成";
    if (phase === "error") return "生成失败";
    return "等待生成";
  }, [phase]);

  const isRunning = phase === "thinking" || phase === "streaming";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await generate(prompt);
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← 返回首页
          </Link>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            题目一：AI 提示词优化器
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      <main className="mx-auto grid max-w-4xl gap-6 px-4 py-8">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <label
            htmlFor="prompt-input"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-200"
          >
            请输入你的需求描述
          </label>
          <textarea
            id="prompt-input"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="例如：帮我写一个电商首页 Hero 区文案，强调 24h 发货和超值折扣。"
            className="h-36 w-full resize-y rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm outline-none transition focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950"
          />

          <div className="mt-4 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {isRunning ? "重新生成" : "生成优化 Prompt"}
            </button>

            <button
              type="button"
              onClick={cancelCurrent}
              disabled={!isRunning}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              停止生成
            </button>

            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              状态：{phaseText}
            </span>
          </div>
        </form>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            输出结果
          </h2>

          <div className="min-h-56 whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm leading-7 dark:border-zinc-700 dark:bg-zinc-950">
            {result || (
              <span className="text-zinc-400 dark:text-zinc-500">
                生成结果会显示在这里...
              </span>
            )}
            {phase === "streaming" && (
              <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-zinc-500 align-middle dark:bg-zinc-300" />
            )}
          </div>

          {error && (
            <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </section>
      </main>
    </div>
  );
}
