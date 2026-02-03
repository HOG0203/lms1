"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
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

// Dynamically import ReactPlayer to avoid SSR issues and ref mismatches
const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

interface UniversalPlayerProps {
  url: string;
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

export function UniversalPlayer({ 
  url, 
  onComplete, 
  isCompleted, 
  initialTime = 0,
  onProgress,
  isPreview = false,
  completionThreshold = 0.95
}: UniversalPlayerProps) {
  const playerRef = useRef<ReactPlayer>(null);
  const internalPlayerRef = useRef<any>(null); // Store the actual player instance
  const maxReachedRef = useRef(initialTime); 
  const lastSavedTimeRef = useRef(initialTime);
  const handledRef = useRef(false);
  const { toast } = useToast();
  
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); 
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasAutoCompleted, setHasAutoCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Link transformation logic
  const processedUrl = useMemo(() => {
    let finalUrl = url;
    
    // OneDrive/SharePoint transformation
    if (url.includes('sharepoint.com') || url.includes('1drv.ms')) {
        if (!url.includes('download=1')) {
            finalUrl = url.includes('?') ? `${url}&download=1` : `${url}?download=1`;
        }
    }
    // Google Drive transformation (if needed in future)
    else if (url.includes('drive.google.com/file/d/')) {
        // e.g., https://drive.google.com/file/d/FILE_ID/view -> https://drive.google.com/uc?export=download&id=FILE_ID
        // This is complex due to CORS, usually requires backend proxy or specific setup.
        // For now, we assume users might put direct link or we handle basic cases.
    }
    // Dropbox transformation
    else if (url.includes('dropbox.com')) {
        finalUrl = url.replace('dl=0', 'raw=1');
    }

    return finalUrl;
  }, [url]);

  const onProgressRef = useRef(onProgress);
  useEffect(() => { onProgressRef.current = onProgress; }, [onProgress]);

  useEffect(() => {
    if (initialTime > 0) {
        maxReachedRef.current = Math.max(maxReachedRef.current, initialTime);
        lastSavedTimeRef.current = Math.max(lastSavedTimeRef.current, initialTime);
    }
  }, [initialTime]);

  const triggerSave = useCallback((time: number) => {
    if (isPreview) return;
    if (onProgressRef.current && time > lastSavedTimeRef.current) {
        try {
            onProgressRef.current(time);
            lastSavedTimeRef.current = time;
        } catch (e) {
            console.error("[UniversalPlayer] Save error:", e);
        }
    }
  }, [isPreview]);

  const handleProgress = (state: { played: number; playedSeconds: number; loaded: number; loadedSeconds: number }) => {
    if (isSyncing || !isReady) return;

    const curr = Math.floor(state.playedSeconds);
    setCurrentTime(curr);

    // Prevent seeking forward for uncompleted lessons
    if (!isCompleted && !isPreview) {
        if (curr > maxReachedRef.current + 3) {
            internalPlayerRef.current?.seekTo(maxReachedRef.current, 'seconds');
            return;
        } else if (curr > maxReachedRef.current) {
            maxReachedRef.current = curr;
        }
    } else {
        if (curr > maxReachedRef.current) maxReachedRef.current = curr;
    }

    // Auto completion logic
    if (!isCompleted && !isPreview && !hasAutoCompleted && duration > 0) {
        if (curr / duration >= completionThreshold) {
            setHasAutoCompleted(true);
            onComplete();
            toast({ 
                title: "학습 완료!", 
                description: `영상의 ${Math.round(completionThreshold * 100)}% 이상을 시청했습니다.` 
            });
        }
    }

    // Periodic save (every 30s approx)
    if (!isPreview && Math.abs(curr - lastSavedTimeRef.current) >= 30) {
        triggerSave(curr);
    }
  };

  const handleDuration = (d: number) => {
    setDuration(d);
    setIsReady(true);
  };

  // Resume logic
  useEffect(() => {
      if (isReady && initialTime > 5 && !handledRef.current && !isCompleted && !isPreview) {
          setShowResumePrompt(true);
          handledRef.current = true;
      } else if (isReady && initialTime > 0 && !handledRef.current) {
          if (internalPlayerRef.current && typeof internalPlayerRef.current.seekTo === 'function') {
              internalPlayerRef.current.seekTo(initialTime, 'seconds');
          }
          handledRef.current = true;
      }
  }, [isReady, initialTime, isCompleted, isPreview]);

  const handleResume = () => {
      setIsSyncing(true);
      setIsPlaying(true);
      setShowResumePrompt(false);
      
      // Slight delay for seek to avoid race condition with play()
      setTimeout(() => {
        internalPlayerRef.current?.seekTo(initialTime, 'seconds');
        setTimeout(() => setIsSyncing(false), 1000);
      }, 100);
  };

  const handleRestart = () => {
      setIsSyncing(true);
      internalPlayerRef.current?.seekTo(0, 'seconds');
      setIsPlaying(true);
      setShowResumePrompt(false);
      setTimeout(() => setIsSyncing(false), 1000);
  };

  const handleSeek = (value: number[]) => {
      const targetTime = value[0];
      if (!isCompleted && !isPreview && targetTime > maxReachedRef.current + 1) {
          // Prevent seeking beyond max reached
          return; 
      }
      setIsSyncing(true);
      setCurrentTime(targetTime);
      internalPlayerRef.current?.seekTo(targetTime, 'seconds');
  };

  const handleSeekCommit = (value: number[]) => {
      setIsSyncing(false);
      triggerSave(value[0]);
  };

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fail-safe: Force ready state after 3 seconds to ensure player is visible
  useEffect(() => {
    if (isMounted && !isReady && url) {
        const timer = setTimeout(() => {
            setIsReady(true);
        }, 3000);
        return () => clearTimeout(timer);
    }
  }, [isMounted, isReady, url]);

  if (!isMounted) return <div className="aspect-video bg-black rounded-lg" />;

  return (
    <div className="space-y-4">
      <div className="aspect-video bg-black rounded-lg overflow-hidden relative border shadow-lg group">
        <ReactPlayer
          key={processedUrl} // Force re-mount on URL change
          ref={(player) => {
              playerRef.current = player;
              // Also capture as internal player ref immediately if available
              if (player) internalPlayerRef.current = player;
          }}
          url={processedUrl}
          width="100%"
          height="100%"
          style={{ position: 'absolute', top: 0, left: 0 }} // Ensure it fills the aspect-video container
          playing={isPlaying}
          playbackRate={playbackRate}
          controls={false} // Custom controls
          onReady={(player) => {
            setIsReady(true);
            // Capture the player instance safely
            internalPlayerRef.current = player;
            
            // Attempt to get duration immediately on ready
            try {
                const d = player.getDuration();
                if (d && d > 0) setDuration(d);
            } catch(e) {
                console.warn("Failed to get duration on ready", e);
            }
          }}
          onProgress={(state) => {
             // Fallback: update duration if it wasn't caught by onReady
             if (duration === 0) {
                 const d = internalPlayerRef.current?.getDuration();
                 if (d && d > 0) setDuration(d);
             }
             handleProgress(state);
          }}
          onEnded={() => {
              triggerSave(duration);
              if (!isCompleted) onComplete();
          }}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          config={{
            youtube: {
                playerVars: { 
                    showinfo: 0, 
                    disablekb: 1, 
                    modestbranding: 1, 
                    rel: 0,
                    origin: typeof window !== 'undefined' ? window.location.origin : undefined 
                }
            },
            file: {
                attributes: { controlsList: 'nodownload' } // Basic protection
            }
          }}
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

      {/* Custom Controls UI (Similar to YouTubePlayer) */}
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
                    onClick={() => setIsPlaying(!isPlaying)}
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
                                onClick={() => setPlaybackRate(rate)}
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
    </div>
  );
}
