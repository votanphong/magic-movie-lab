import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Plus, Music, Type, AlertCircle, ZoomIn, ZoomOut, Maximize, Sparkles, Upload, Settings, Download, Mic, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import { FrameStrip } from './FrameStrip';
import { useRef, useState, useEffect } from 'react';
import SiriWave from 'siriwave';
import { useAppDispatch } from '@/store/hooks';
import { togglePlayPause, setCurrentTime } from '@/store/editorSlice';
import { formatTime } from '@/utils/timeUtils';

export function Timeline() {
  const dispatch = useAppDispatch();
  const { currentVideo, isProcessingVideo, isPlaying, currentTime } = useSelector((state: RootState) => state.editor);
  const { processVideo } = useVideoUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioWaveform, setAudioWaveform] = useState<number[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const siriWaveRef = useRef<HTMLDivElement>(null);
  const siriWaveInstance = useRef<any>(null);
  
  const timelineDuration = currentVideo && currentVideo.duration > 1800 ? currentVideo.duration : 1800;
  
  const getPlayheadPosition = () => {
    if (currentTime === 0) return 0;
    return (currentTime / timelineDuration) * 100;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      processVideo(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handlePlayPause = async () => {
    if (currentVideo) {
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('playback:action', { action: isPlaying ? 'pause' : 'play' });
    }
  };

  // Listen for audio loading events
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    
    const setupEventListener = async () => {
      const { eventBus } = await import('@/services/eventBus');
      unsubscribe = eventBus.on('ui:load-audio', (data: { url: string }) => {
        loadAudioFromUrl(data.url);
      });
    };
    
    setupEventListener();
    
    return () => {
      unsubscribe?.();
    };
  }, []);

  const loadAudioFromUrl = async (audioUrl: string) => {
    try {
      const response = await fetch(audioUrl);
      const audioBlob = await response.blob();
      setAudioBlob(audioBlob);
      
      // Create audio element for playback
      const audio = new Audio(URL.createObjectURL(audioBlob));
      setAudioElement(audio);
      
      // Mute video and use extracted audio instead
      const videoElement = document.querySelector('video');
      if (videoElement) {
        videoElement.muted = true;
      }
      
      // Initialize SiriWave
      initializeSiriWave();
    } catch (error) {
      console.error('Audio loading failed:', error);
    }
  };

  const initializeSiriWave = () => {
    if (siriWaveRef.current && !siriWaveInstance.current) {
      siriWaveInstance.current = new SiriWave({
        container: siriWaveRef.current,
        style: 'ios9',
        amplitude: 1.5,
        speed: 0.15,
        autostart: true,
        width: siriWaveRef.current.offsetWidth,
        height: siriWaveRef.current.offsetHeight,
        color: '#8b5cf6'
      });
    }
  };

  useEffect(() => {
    if (siriWaveInstance.current) {
      if (isPlaying && !isMuted) {
        siriWaveInstance.current.setAmplitude(1.5);
        siriWaveInstance.current.setSpeed(0.15);
      } else {
        siriWaveInstance.current.setAmplitude(0.3);
        siriWaveInstance.current.setSpeed(0.05);
      }
    }
  }, [isPlaying, isMuted]);

  useEffect(() => {
    return () => {
      if (siriWaveInstance.current) {
        siriWaveInstance.current.dispose();
      }
    };
  }, []);

  const handleDownloadAudio = () => {
    if (!audioBlob || !currentVideo) return;
    
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentVideo.fileName.replace(/\.[^/.]+$/, '')}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMuteToggle = async () => {
    if (audioElement) {
      if (isMuted) {
        audioElement.play();
        audioElement.currentTime = document.querySelector('video')?.currentTime || 0;
      } else {
        audioElement.pause();
      }
      setIsMuted(!isMuted);
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('audio:mute-toggle', { muted: !isMuted });
    }
  };

  const handleExtractVocal = async () => {
    if (!currentVideo) return;
    
    const { eventBus } = await import('@/services/eventBus');
    eventBus.emit('audio:extract-vocal', { fileName: currentVideo.fileName });
  };

  const handleRewind = async () => {
    const video = document.querySelector('video');
    if (video) {
      const newTime = Math.max(0, video.currentTime - 5);
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('playback:action', { action: 'seek', time: newTime });
    }
  };

  const handleForward = async () => {
    const video = document.querySelector('video');
    if (video) {
      const newTime = Math.min(video.duration, video.currentTime + 5);
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('playback:action', { action: 'seek', time: newTime });
    }
  };

  return (
    <div className="h-64 border-t border-border bg-background flex flex-col">
      {/* Playback controls */}
      <div className="flex items-center justify-center gap-2 py-2 border-b border-border flex-shrink-0">
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRewind} disabled={!currentVideo}>
          <SkipBack className="h-3 w-3" />
        </Button>
        <Button 
          variant="default" 
          size="icon" 
          className="h-8 w-8 rounded-full bg-primary hover:bg-primary/90"
          onClick={handlePlayPause}
          disabled={!currentVideo}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-white" />
          ) : (
            <Play className="h-4 w-4 fill-white" />
          )}
        </Button>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleForward} disabled={!currentVideo}>
          <SkipForward className="h-3 w-3" />
        </Button>
        <span className="text-xs font-medium min-w-[70px] text-center">
          {currentVideo ? `${formatTime(currentTime)} / ${formatTime(currentVideo.duration)}` : "0:00 / 30:00"}
        </span>
      </div>

      {/* Timeline tracks */}
      <div className="flex-1 overflow-hidden">
        <div className="min-w-full p-4">
          {/* Timeline ruler */}
          <div className="relative h-6 mb-2 bg-muted/50 rounded" style={{ minWidth: '800px' }}>
            <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-muted-foreground">
              {Array.from({ length: 6 }, (_, i) => {
                const time = (i / 5) * timelineDuration;
                return <span key={i}>{formatTime(time)}</span>;
              })}
            </div>
            {currentVideo && (
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                style={{ left: `${getPlayheadPosition()}%`, transition: 'left 0.05s linear' }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  {formatTime(currentTime)}
                </div>
              </div>
            )}
          </div>

          {/* Audio track */}
          {currentVideo && (
            <div className="mb-2">
              <div className="relative h-16 bg-muted/30 rounded overflow-hidden" style={{ minWidth: '800px' }}>
                {audioBlob ? (
                  <div ref={siriWaveRef} className="absolute inset-0 w-full h-full" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">Extracting audio...</span>
                  </div>
                )}
                
                {/* Mute/Unmute button */}
                {audioBlob && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-1 left-1 h-6 w-6 bg-black/50 hover:bg-black/70"
                    onClick={handleMuteToggle}
                  >
                    {isMuted ? (
                      <VolumeX className="h-3 w-3 text-white" />
                    ) : (
                      <Volume2 className="h-3 w-3 text-white" />
                    )}
                  </Button>
                )}
                
                {/* Settings menu */}
                {audioBlob && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 bg-black/50 hover:bg-black/70">
                        <Settings className="h-3 w-3 text-white" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={handleDownloadAudio}>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleExtractVocal}>
                        <Mic className="h-4 w-4 mr-2" />
                        Extract vocal
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Sliders className="h-4 w-4 mr-2" />
                        Tuning
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
                
                {/* Playhead indicator */}
                {currentVideo && (
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                    style={{ left: `${getPlayheadPosition()}%`, transition: 'left 0.05s linear' }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Video frames track */}
          <div className="mb-2">
            <div className="relative h-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded overflow-hidden" style={{ minWidth: '800px', width: currentVideo ? `${(currentVideo.duration / timelineDuration) * 100}%` : '100%' }}>
              {currentVideo?.frames && currentVideo.frames.length > 0 ? (
                <FrameStrip frames={currentVideo.frames} duration={currentVideo.duration} />
              ) : (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-primary/20 hover:bg-primary/30"
                    onClick={handleUploadClick}
                    disabled={isProcessingVideo}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  {isProcessingVideo && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">Extracting frames...</span>
                    </div>
                  )}
                </>
              )}
              {currentVideo && (
                <>
                  <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                    {formatTime(currentVideo.duration)}
                  </div>
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                    style={{ left: `${getPlayheadPosition()}%`, transition: 'left 0.05s linear' }}
                  />
                </>
              )}
            </div>
          </div>


        </div>
      </div>


    </div>
  );
}
