"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type StreamPhase = "idle" | "thinking" | "streaming" | "done" | "error";

const decoder = new TextDecoder();

export function usePromptOptimizer() {
  const [result, setResult] = useState("");
  const [phase, setPhase] = useState<StreamPhase>("idle");
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const cancelCurrent = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const generate = useCallback(
    async (prompt: string) => {
      const trimmedPrompt = prompt.trim();
      if (!trimmedPrompt) {
        setError("请输入需求后再生成。");
        return;
      }

      cancelCurrent();
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      const controller = new AbortController();
      abortRef.current = controller;
      setResult("");
      setError("");
      setPhase("thinking");

      try {
        const response = await fetch("/api/optimize-prompt", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt: trimmedPrompt }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          throw new Error("服务异常，请稍后重试。");
        }

        const reader = response.body.getReader();
        let receivedAnyChunk = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            break;
          }

          if (requestIdRef.current !== requestId) {
            return;
          }

          receivedAnyChunk = true;
          if (receivedAnyChunk) {
            setPhase("streaming");
          }

          setResult((prev) => prev + decoder.decode(value, { stream: true }));
        }

        if (requestIdRef.current !== requestId) {
          return;
        }

        setResult((prev) => prev + decoder.decode());
        setPhase("done");
      } catch (err) {
        if (requestIdRef.current !== requestId) {
          return;
        }

        if ((err as Error).name === "AbortError") {
          setPhase("idle");
          return;
        }

        setPhase("error");
        setError((err as Error).message || "生成失败，请稍后重试。");
      } finally {
        if (requestIdRef.current === requestId) {
          abortRef.current = null;
        }
      }
    },
    [cancelCurrent],
  );

  useEffect(() => cancelCurrent, [cancelCurrent]);

  return {
    result,
    phase,
    error,
    generate,
    cancelCurrent,
  };
}
