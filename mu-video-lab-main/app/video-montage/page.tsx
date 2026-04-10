"use client";

import Link from "next/link";
import { DragEvent } from "react";
import { MediaSource, useVideoMontage } from "./useVideoMontage";

const DRAG_SOURCE_KEY = "application/x-media-source-id";
const DRAG_CLIP_KEY = "application/x-timeline-clip-id";

/** 素材列表 */
const MEDIA_SOURCES: MediaSource[] = [
  { id: "a", name: "视频 A", src: "/videos/a.mp4" },
  { id: "b", name: "视频 B", src: "/videos/b.mp4" },
];

export default function VideoMontagePage() {
  const {
    clips,
    isPlaying,
    activeClipIndex,
    currentProgress,
    totalDuration,
    videoRef,
    preloadRef,
    handleAddToTimeline,
    handleUpdateClip,
    handleRemoveClip,
    moveClip,
    handlePlay,
    handleTimeUpdate,
    stop,
  } = useVideoMontage();
  const dynamicPxPerSecond = Math.max(20, 56 - clips.length * 2);
  const minClipWidth = 168;

  const handleSourceDragStart = (
    event: DragEvent<HTMLLIElement>,
    source: MediaSource,
  ) => {
    event.dataTransfer.setData(DRAG_SOURCE_KEY, source.id);
    event.dataTransfer.setData("text/source-id", source.id);
    event.dataTransfer.setData("text/plain", `source:${source.id}`);
    event.dataTransfer.effectAllowed = "copy";
  };

  const handleTimelineDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const sourceId =
      event.dataTransfer.getData(DRAG_SOURCE_KEY) ||
      event.dataTransfer.getData("text/source-id") ||
      event.dataTransfer
        .getData("text/plain")
        .replace(/^source:/, "");
    if (!sourceId) {
      const draggedClipId =
        event.dataTransfer.getData(DRAG_CLIP_KEY) ||
        event.dataTransfer.getData("text/clip-id") ||
        event.dataTransfer
          .getData("text/plain")
          .replace(/^clip:/, "");
      if (draggedClipId && clips.length > 0) {
        moveClip(draggedClipId, clips[clips.length - 1].id);
      }
      return;
    }
    const source = MEDIA_SOURCES.find((item) => item.id === sourceId);
    if (source) {
      handleAddToTimeline(source);
    }
  };

  const handleClipDragStart = (event: DragEvent<HTMLDivElement>, clipId: string) => {
    event.dataTransfer.setData(DRAG_CLIP_KEY, clipId);
    event.dataTransfer.setData("text/clip-id", clipId);
    event.dataTransfer.setData("text/plain", `clip:${clipId}`);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleClipDrop = (event: DragEvent<HTMLDivElement>, targetClipId: string) => {
    event.preventDefault();
    event.stopPropagation();
    const draggedId =
      event.dataTransfer.getData(DRAG_CLIP_KEY) ||
      event.dataTransfer.getData("text/clip-id") ||
      event.dataTransfer
        .getData("text/plain")
        .replace(/^clip:/, "");
    if (draggedId) {
      moveClip(draggedId, targetClipId);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-zinc-50 font-sans dark:bg-zinc-950">
      {/* 顶部导航 */}
      <header className="border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            ← 返回首页
          </Link>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            题目二：视频剪辑台
          </h1>
          <span className="w-16" aria-hidden />
        </div>
      </header>

      {/* 主体区域：左侧素材面板 + 右侧预览 */}
      <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 gap-4 p-4">
        {/* ===== 左侧素材面板 ===== */}
        <aside className="w-60 shrink-0 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            素材库
          </h2>
          <ul className="space-y-3">
            {MEDIA_SOURCES.map((source) => (
              <li
                key={source.id}
                className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
                draggable
                onDragStart={(event) => handleSourceDragStart(event, source)}
              >
                {/* 视频缩略图 */}
                <video
                  src={source.src}
                  muted
                  preload="metadata"
                  draggable={false}
                  className="aspect-video w-full bg-black object-cover"
                />
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {source.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToTimeline(source)}
                    draggable={false}
                    className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                  >
                    添加
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        {/* ===== 右侧预览区 ===== */}
        <section className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg border border-zinc-200 bg-black dark:border-zinc-800">
          <video
            ref={videoRef}
            className="aspect-video w-full max-w-2xl"
            controls={false}
            playsInline
            onTimeUpdate={handleTimeUpdate}
          />
          <video ref={preloadRef} className="hidden" muted preload="auto" />
          <p className="mt-4 text-sm text-zinc-500">
            {clips.length === 0
              ? "请从左侧素材库添加片段到时间线"
              : isPlaying
                ? `正在播放片段 ${activeClipIndex !== null ? activeClipIndex + 1 : 0}/${clips.length}`
                : "点击下方播放按钮开始预览"}
          </p>
        </section>
      </div>

      {/* ===== 底部时间线 ===== */}
      <footer className="border-t border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto w-full min-w-0 max-w-7xl overflow-x-hidden">
          {/* 控制栏 */}
          <div className="mb-3 flex items-center gap-4">
            <button
              type="button"
              onClick={handlePlay}
              disabled={clips.length === 0 || isPlaying}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ▶ 播放
            </button>
            <button
              type="button"
              onClick={stop}
              disabled={!isPlaying}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              ■ 停止
            </button>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              总时长：{totalDuration.toFixed(1)}s，当前：{currentProgress.toFixed(1)}s
            </span>
          </div>

          {/* 进度条 */}
          <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: totalDuration > 0 ? `${(currentProgress / totalDuration) * 100}%` : "0%",
              }}
            />
          </div>

          {/* 时间线轨道 */}
          <div
            className="w-full min-w-0 max-w-full overflow-x-auto rounded-lg border-2 border-dashed border-zinc-300 p-3 dark:border-zinc-600"
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "copy";
            }}
            onDrop={handleTimelineDrop}
          >
            {clips.length === 0 ? (
              <p className="w-full py-4 text-center text-sm text-zinc-400">
                时间线为空 — 从左侧点击添加或拖入素材片段
              </p>
            ) : (
              <div className="flex min-h-[64px] w-max min-w-full items-center gap-1">
                {clips.map((clip) => (
                  <div
                    key={clip.id}
                    draggable
                    onDragStart={(event) => handleClipDragStart(event, clip.id)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(event) => handleClipDrop(event, clip.id)}
                    className={`shrink-0 rounded-sm border px-1.5 py-1 ${
                      activeClipIndex !== null && clips[activeClipIndex]?.id === clip.id
                        ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20"
                        : "border-zinc-300 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800"
                    }`}
                    style={{
                      width: `${Math.max((clip.endTime - clip.startTime) * dynamicPxPerSecond, minClipWidth)}px`,
                    }}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="truncate text-[10px] font-medium text-zinc-700 dark:text-zinc-300">
                        {clip.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemoveClip(clip.id)}
                        draggable={false}
                        className="text-[10px] text-red-500 hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <label className="flex items-center gap-1 text-[10px] text-zinc-500">
                        起
                        <input
                          type="number"
                          min={0}
                          step={0.1}
                          value={clip.startTime}
                          draggable={false}
                          onChange={(event) =>
                            handleUpdateClip(clip.id, "startTime", Number(event.target.value))
                          }
                          className="w-12 rounded border border-zinc-300 bg-white px-1 py-0.5 text-[10px] text-zinc-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
                        />
                      </label>
                      <label className="flex items-center gap-1 text-[10px] text-zinc-500">
                        止
                        <input
                          type="number"
                          min={0}
                          step={0.1}
                          value={clip.endTime}
                          draggable={false}
                          onChange={(event) =>
                            handleUpdateClip(clip.id, "endTime", Number(event.target.value))
                          }
                          className="w-12 rounded border border-zinc-300 bg-white px-1 py-0.5 text-[10px] text-zinc-700 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
