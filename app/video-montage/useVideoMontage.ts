"use client";

import { useCallback, useMemo, useRef, useState } from "react";

export interface MediaSource {
  id: string;
  name: string;
  src: string;
}

export interface TimelineClip {
  id: string;
  name: string;
  src: string;
  startTime: number;
  endTime: number;
}

const DEFAULT_CLIP_DURATION = 5;
const END_THRESHOLD = 0.05;

function clipDuration(clip: TimelineClip) {
  return Math.max(0, clip.endTime - clip.startTime);
}

export function useVideoMontage() {
  const [clips, setClips] = useState<TimelineClip[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeClipIndex, setActiveClipIndex] = useState<number | null>(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const preloadRef = useRef<HTMLVideoElement | null>(null);
  const idRef = useRef(0);

  const totalDuration = useMemo(
    () => clips.reduce((sum, clip) => sum + clipDuration(clip), 0),
    [clips],
  );

  const stop = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setIsPlaying(false);
    setActiveClipIndex(null);
    setCurrentProgress(0);
  }, []);

  const preloadNextClip = useCallback(
    (nextIndex: number) => {
      const nextClip = clips[nextIndex];
      if (!nextClip || !preloadRef.current) {
        return;
      }
      preloadRef.current.src = nextClip.src;
      preloadRef.current.preload = "auto";
      preloadRef.current.load();
    },
    [clips],
  );

  const playClip = useCallback(
    (index: number) => {
      const video = videoRef.current;
      const clip = clips[index];
      if (!video || !clip) {
        stop();
        return;
      }

      setActiveClipIndex(index);
      video.src = clip.src;
      video.preload = "auto";

      const seekAndPlay = () => {
        video.currentTime = clip.startTime;
        void video.play().catch(() => {
          stop();
        });
      };

      if (video.readyState >= 1) {
        seekAndPlay();
      } else {
        video.onloadedmetadata = () => {
          seekAndPlay();
          video.onloadedmetadata = null;
        };
        video.load();
      }
      preloadNextClip(index + 1);
    },
    [clips, preloadNextClip, stop],
  );

  const handleAddToTimeline = useCallback((source: MediaSource) => {
    idRef.current += 1;
    setClips((prev) => [
      ...prev,
      {
        id: `${source.id}-${idRef.current}`,
        name: source.name,
        src: source.src,
        startTime: 0,
        endTime: DEFAULT_CLIP_DURATION,
      },
    ]);
  }, []);

  const handleUpdateClip = useCallback(
    (clipId: string, field: "startTime" | "endTime", value: number) => {
      const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;
      setClips((prev) =>
        prev.map((clip) => {
          if (clip.id !== clipId) {
            return clip;
          }

          if (field === "startTime") {
            const startTime = Math.min(safeValue, Math.max(0, clip.endTime - 0.1));
            return { ...clip, startTime };
          }

          const endTime = Math.max(safeValue, clip.startTime + 0.1);
          return { ...clip, endTime };
        }),
      );
    },
    [],
  );

  const handleRemoveClip = useCallback(
    (clipId: string) => {
      setClips((prev) => prev.filter((clip) => clip.id !== clipId));
      setIsPlaying(false);
      setActiveClipIndex(null);
      setCurrentProgress(0);
      if (videoRef.current) {
        videoRef.current.pause();
      }
    },
    [],
  );

  const moveClip = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    setClips((prev) => {
      const fromIndex = prev.findIndex((clip) => clip.id === fromId);
      const toIndex = prev.findIndex((clip) => clip.id === toId);
      if (fromIndex < 0 || toIndex < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const handlePlay = useCallback(() => {
    if (clips.length === 0) {
      return;
    }
    setCurrentProgress(0);
    setIsPlaying(true);
    playClip(0);
  }, [clips.length, playClip]);

  const handleTimeUpdate = useCallback(() => {
    if (!isPlaying || activeClipIndex === null) {
      return;
    }

    const video = videoRef.current;
    const currentClip = clips[activeClipIndex];
    if (!video || !currentClip) {
      stop();
      return;
    }

    const elapsedBefore = clips
      .slice(0, activeClipIndex)
      .reduce((sum, clip) => sum + clipDuration(clip), 0);
    const currentInClip = Math.max(
      0,
      Math.min(video.currentTime - currentClip.startTime, clipDuration(currentClip)),
    );
    setCurrentProgress(elapsedBefore + currentInClip);

    if (video.currentTime + END_THRESHOLD >= currentClip.endTime) {
      const nextIndex = activeClipIndex + 1;
      if (nextIndex >= clips.length) {
        stop();
        return;
      }
      playClip(nextIndex);
    }
  }, [activeClipIndex, clips, isPlaying, playClip, stop]);

  return {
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
  };
}
