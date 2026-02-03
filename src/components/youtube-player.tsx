"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import YouTube, { YouTubeProps } from "react-youtube";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { Gauge, Play, RotateCcw } from "lucide-react";

interface YouTubePlayerProps {
  videoId: string;
  onComplete: () => void;
  isCompleted?: boolean;
  initialTime?: number;
  onProgress?: (time: number) => void;
  isPreview?: boolean;
  completionThreshold?: number;
}

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h > 0 ? h : null, m, s]
    .filter((v) => v !== null)
    .map((v) => (v! < 10 ? "0" + v : v))
    .join(":");
};

export function YouTubePlayer({ 
  videoId, 
  onComplete, 
  isCompleted, 
  initialTime = 0,
  onProgress,
  isPreview = false,
  completionThreshold = 0.95
}: YouTubePlayerProps) {
  const playerRef = useRef<any>(null);
  const maxReachedRef = useRef(initialTime); 
  const lastSavedTimeRef = useRef(initialTime);
  const handledRef = useRef(false);
  const lastToastTimeRef = useRef(0);
  
  const onProgressRef = useRef(onProgress);
  useEffect(() => {
      onProgressRef.current = onProgress;
  }, [onProgress]);

  // initialTime이 변경되면 ref들도 업데이트 (이어보기 시점 동기화)
  useEffect(() => {
      if (initialTime > 0) {
          maxReachedRef.current = Math.max(maxReachedRef.current, initialTime);
          lastSavedTimeRef.current = Math.max(lastSavedTimeRef.current, initialTime);
      }
  }, [initialTime]);

  const { toast } = useToast();
  
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // 재생 상태 추가
  const [currentTime, setCurrentTime] = useState(0); 
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Extract ID if videoId is a URL
  const actualVideoId = useMemo(() => {
    try {
      if (videoId.includes('youtube.com') || videoId.includes('youtu.be')) {
        const url = new URL(videoId);
        if (url.hostname.includes('youtube.com')) {
          return url.searchParams.get('v') || videoId;
        } else if (url.hostname.includes('youtu.be')) {
          return url.pathname.slice(1) || videoId;
        }
      }
      return videoId;
    } catch (e) {
      return videoId;
    }
  }, [videoId]);

  const opts: YouTubeProps["opts"] = useMemo(() => ({
    height: "100%",
    width: "100%",
    playerVars: {
      autoplay: 0,
      controls: 0, 
      disablekb: 1,
      modestbranding: 1,
      rel: 0,
      fs: 0,
      origin: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  }), []);

  const isDraggingRef = useRef(false);

  const triggerSave = useCallback((time: number) => {
      // 미리보기 모드에서는 저장 안함
      if (isPreview) return;

      // 진행 방향으로만 저장 (뒤로 돌려볼 때 기록 감소 방지)
      if (onProgressRef.current && time > lastSavedTimeRef.current) {
          try {
            onProgressRef.current(time);
            lastSavedTimeRef.current = time;
          } catch (e) {
            console.error("[YouTubePlayer] Error in onProgress callback:", e);
          }
      }
  }, [isPreview]);

  // [수정] 언마운트/페이지 이탈 시 즉시 저장을 위한 Ref 기반 함수
  const saveOnExit = useCallback(() => {
      if (isPreview) return;

      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          try {
              const time = Math.floor(playerRef.current.getCurrentTime());
              if (time > lastSavedTimeRef.current) {
                  console.log("[YouTubePlayer] Exit detected, saving last position:", time);
                  if (onProgressRef.current) onProgressRef.current(time);
              }
          } catch (e) {}
      }
  }, [isPreview]);

  const checkResume = useCallback((time: number, player: any) => {
      console.log(`[YouTubePlayer] checkResume: time=${time}, handled=${handledRef.current}, isCompleted=${isCompleted}`);
      if (handledRef.current || !player || !player.getIframe()) return;
      const current = player.getCurrentTime();
      if (current > 1) return;

      if (time > 5 && !isCompleted && !isPreview) {
          setShowResumePrompt(true);
          player.pauseVideo();
          handledRef.current = true; // 프롬프트 띄웠으므로 처리된 것으로 간주
      } else if (time > 0) {
          player.seekTo(time, true);
          maxReachedRef.current = Math.max(maxReachedRef.current, time);
          handledRef.current = true;
      } else {
          handledRef.current = true;
      }
  }, [isCompleted, isPreview]);

  const onReady = (event: any) => {
    const player = event.target;
    playerRef.current = player;
    setDuration(player.getDuration());
    setIsReady(true);
    checkResume(initialTime, player);
  };

  const onStateChange = (event: any) => {
      const state = event.data;
      // 재생 중(1)이면 true, 아니면 false
      setIsPlaying(state === 1);

      if (state === 2) { // Paused
          triggerSave(Math.floor(event.target.getCurrentTime()));
      }
  };

  useEffect(() => {
      if (isReady && playerRef.current && initialTime > 0 && !handledRef.current) {
          checkResume(initialTime, playerRef.current);
      }
  }, [initialTime, isReady, checkResume]);

  // 브라우저 탭 닫기/새로고침/이동 감지
  useEffect(() => {
      const handleUnload = () => saveOnExit();
      window.addEventListener("beforeunload", handleUnload);
      window.addEventListener("pagehide", handleUnload); // 모바일/최신 브라우저용
      
      return () => {
          // React 컴포넌트 언마운트 시 (다른 레슨 이동 등)
          saveOnExit();
          window.removeEventListener("beforeunload", handleUnload);
          window.removeEventListener("pagehide", handleUnload);
      };
  }, [saveOnExit]);

  const handleResume = () => {
      if (playerRef.current && playerRef.current.getIframe()) {
          handledRef.current = true;
          setIsSyncing(true);
          playerRef.current.seekTo(initialTime, true);
          playerRef.current.playVideo();
          
          const resumeTime = Math.floor(initialTime);
          maxReachedRef.current = Math.max(maxReachedRef.current, resumeTime);
          // 이어보기 시점에서 저장을 시작할 수 있도록 lastSavedTimeRef 조정 (단, 이미 더 많이 본 기록이 있다면 유지)
          lastSavedTimeRef.current = Math.max(lastSavedTimeRef.current, resumeTime);
          
          setCurrentTime(resumeTime);
          setShowResumePrompt(false);
          setTimeout(() => setIsSyncing(false), 2000);
      }
  };

  const handleRestart = () => {
      if (playerRef.current && playerRef.current.getIframe()) {
          handledRef.current = true;
          setIsSyncing(true);
          playerRef.current.seekTo(0, true);
          playerRef.current.playVideo();
          setCurrentTime(0);
          setShowResumePrompt(false);
          setTimeout(() => setIsSyncing(false), 2000);
      }
  };

  const onEnd = useCallback(() => {
    const time = Math.floor(playerRef.current?.getCurrentTime() || 0);
    triggerSave(time);
    if (!isCompleted) {
      onComplete();
      toast({ title: "학습 완료!", description: "영상을 끝까지 시청했습니다." });
    }
  }, [isCompleted, onComplete, toast, triggerSave]);

  const changeSpeed = (rate: number) => {
    if (playerRef.current && playerRef.current.getIframe()) {
      playerRef.current.setPlaybackRate(rate);
      setPlaybackRate(rate);
    }
  };

  const handleSeek = (value: number[]) => {
      let targetTime = value[0];
      if (!playerRef.current || !playerRef.current.getIframe()) return;

      if (!isCompleted && !isPreview) {
          if (targetTime > maxReachedRef.current + 1) {
              targetTime = maxReachedRef.current;
              // Toast logic...
          }
      }

      // 슬라이더 조작 시작 시점(드래그 시작)에 현재까지 본 시간 저장 (안전 백업)
      if (!isDraggingRef.current) {
          isDraggingRef.current = true;
          triggerSave(currentTime); 
      }

      setIsSyncing(true);
      playerRef.current.seekTo(targetTime, true);
      setCurrentTime(targetTime);
      setTimeout(() => setIsSyncing(false), 500);
  };

  const handleSeekCommit = (value: number[]) => {
      // 조작 종료
      isDraggingRef.current = false;
      // 조작이 끝난 최종 위치도 저장 시도 (앞으로 이동했을 경우를 위해)
      // triggerSave 내부에서 (newTime > lastSaved) 체크하므로 뒤로 간 경우는 무시됨
      triggerSave(value[0]);
  };

  const hasAutoCompletedRef = useRef(false);

  useEffect(() => {
    if (!isReady) return;

    const interval = setInterval(() => {
      const player = playerRef.current;
      if (!player || !player.getIframe()) return;

      try {
          const playerState = player.getPlayerState();
          if (playerState !== 1 && playerState !== 3) return;

          const curr = Math.floor(player.getCurrentTime());
          setCurrentTime(curr);

          if (!isSyncing) {
              if (!isCompleted && !isPreview) {
                if (curr > maxReachedRef.current + 3) {
                  player.seekTo(maxReachedRef.current, true);
                } else if (curr > maxReachedRef.current) {
                  maxReachedRef.current = curr;
                }
              } else {
                  if (curr > maxReachedRef.current) maxReachedRef.current = curr;
              }
              
              // 95% 이상 시청 시 자동 완료 처리 (동적 임계값 적용)
              if (!isCompleted && !isPreview && !hasAutoCompletedRef.current && duration > 0) {
                  const progressRate = curr / duration;
                  if (progressRate >= completionThreshold) {
                      hasAutoCompletedRef.current = true;
                      onComplete();
                      toast({ 
                          title: "학습 완료!", 
                          description: `영상의 ${Math.round(completionThreshold * 100)}% 이상을 시청하여 학습 완료 처리되었습니다.` 
                      });
                  }
              }
              
              // 30초마다 저장 (정기 백업)
              if (!isPreview && Math.abs(curr - lastSavedTimeRef.current) >= 30) {
                  triggerSave(curr);
              }
          }
      } catch (e) {}
    }, 1000);

    return () => clearInterval(interval);
  }, [isReady, isCompleted, isSyncing, triggerSave, isPreview, duration, onComplete, toast]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="aspect-video bg-black rounded-lg overflow-hidden relative border shadow-lg group">
        <YouTube
          videoId={actualVideoId}
          opts={opts}
          onReady={onReady}
          onStateChange={onStateChange}
          onEnd={onEnd}
          className="w-full h-full"
          iframeClassName="w-full h-full pointer-events-none"
        />
        
        {!isReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                로딩 중...
            </div>
        )}

        {isReady && showResumePrompt && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 text-white space-y-4 backdrop-blur-sm animate-in fade-in">
                <p className="text-lg font-medium">이전 시청 기록({formatTime(initialTime)})이 있습니다.</p>
                <div className="flex gap-4">
                    <Button onClick={handleResume} className="gap-2 bg-white text-black hover:bg-white/90 shadow-xl font-bold">
                        <Play className="h-4 w-4" /> 이어보기
                    </Button>
                    <Button onClick={handleRestart} className="gap-2 bg-zinc-200 text-black hover:bg-zinc-300 shadow-xl font-bold">
                        <RotateCcw className="h-4 w-4" /> 처음부터
                    </Button>
                </div>
            </div>
        )}
      </div>

      <div className="bg-card border rounded-lg p-4 shadow-sm space-y-4">
        <div className="px-1">
            <Slider
                value={[currentTime]}
                max={duration || 100}
                step={1}
                onValueChange={handleSeek}
                onValueCommit={handleSeekCommit}
                className="cursor-pointer"
            />
        </div>

        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-24"
                    onClick={() => {
                        if (!playerRef.current) return;
                        if (isPlaying) playerRef.current.pauseVideo();
                        else playerRef.current.playVideo();
                    }}
                    disabled={showResumePrompt} 
                >
                    {isPlaying ? "일시정지" : "재생"}
                </Button>

                <div className="text-sm font-mono font-medium min-w-[100px]">
                    <span className="text-primary">{formatTime(currentTime)}</span>
                    <span className="text-muted-foreground mx-1">/</span>
                    <span className="text-muted-foreground">{formatTime(duration)}</span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="gap-2">
                            <Gauge className="h-4 w-4" />
                            {playbackRate === 1 ? "보통" : `${playbackRate}x`}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                            <DropdownMenuItem 
                                key={rate} 
                                onClick={() => changeSpeed(rate)}
                                className={playbackRate === rate ? "bg-primary/10 font-bold" : ""}
                            >
                                {rate === 1 ? "보통 (1.0x)" : `${rate}x`}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
      </div>
      
      {!isCompleted && (
        <p className="text-[10px] text-muted-foreground text-center">
            * 학습 모드에서는 이전에 시청했던 구간까지만 탐색이 가능합니다.
        </p>
      )}
    </div>
  );
}
