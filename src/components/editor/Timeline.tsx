import { Play, Pause, SkipBack, Volume2, VolumeX, Maximize2, Plus, Music, Type, AlertCircle, ZoomIn, ZoomOut, Maximize, Sparkles, Upload, Settings, Download, Mic, Sliders } from "lucide-react";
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
import { useAppDispatch } from '@/store/hooks';
import { togglePlayPause, setCurrentTime } from '@/store/editorSlice';
import { formatTime } from '@/utils/timeUtils';

interface TimelineProps {
  hasMedia: boolean;
}

export function Timeline({ hasMedia }: TimelineProps) {
  const dispatch = useAppDispatch();
  const { currentVideo, isProcessingVideo, isPlaying, currentTime } = useSelector((state: RootState) => state.editor);
  const { processVideo } = useVideoUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioWaveform, setAudioWaveform] = useState<number[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  
  const getPlayheadPosition = () => {
    if (!currentVideo || currentVideo.duration === 0) return 0;
    return (currentTime / currentVideo.duration) * 100;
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

  const handlePlayPause = () => {
    if (currentVideo) {
      dispatch(togglePlayPause());
      // Control video element
      const videoElement = document.querySelector('video');
      if (videoElement) {
        if (isPlaying) {
          videoElement.pause();
          audioElement?.pause();
        } else {
          videoElement.play();
          if (audioElement && !isMuted) {
            audioElement.currentTime = videoElement.currentTime;
            audioElement.play();
          }
        }
      }
    }
  };

  // Auto-extract audio when video loads
  useEffect(() => {
    if (currentVideo && !audioBlob) {
      extractAudio();
    }
  }, [currentVideo]);

  const extractAudio = async () => {
    if (!currentVideo) return;
    
    try {
      const { ffmpegService } = await import('@/services/ffmpegService');
      await ffmpegService.initialize();
      
      const response = await fetch(currentVideo.videoUrl);
      const videoBlob = await response.blob();
      const videoFile = new File([videoBlob], currentVideo.fileName, { type: videoBlob.type });
      
      const extractedAudio = await ffmpegService.extractAudioAsWav(videoFile);
      setAudioBlob(extractedAudio);
      
      // Create audio element for playback
      const audio = new Audio(URL.createObjectURL(extractedAudio));
      setAudioElement(audio);
      
      // Mute video and use extracted audio instead
      const videoElement = document.querySelector('video');
      if (videoElement) {
        videoElement.muted = true;
      }
      
      // Generate waveform data
      await generateWaveform(extractedAudio);
    } catch (error) {
      console.error('Audio extraction failed:', error);
    }
  };

  const generateWaveform = async (audioBlob: Blob) => {
    try {
      const audioContext = new AudioContext();
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      
      const channelData = audioBuffer.getChannelData(0);
      const samples = 200; // Number of waveform bars
      const blockSize = Math.floor(channelData.length / samples);
      const waveformData: number[] = [];
      
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(channelData[i * blockSize + j] || 0);
        }
        waveformData.push(sum / blockSize);
      }
      
      setAudioWaveform(waveformData);
    } catch (error) {
      console.error('Waveform generation failed:', error);
    }
  };

  const handleDownloadAudio = () => {
    if (!audioBlob || !currentVideo) return;
    
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentVideo.fileName.replace(/\.[^/.]+$/, '')}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMuteToggle = () => {
    if (audioElement) {
      if (isMuted) {
        audioElement.play();
        audioElement.currentTime = document.querySelector('video')?.currentTime || 0;
      } else {
        audioElement.pause();
      }
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className="h-64 border-t border-border bg-background flex flex-col">
      {/* Playback controls */}
      <div className="flex items-center justify-center gap-4 py-3 border-b border-border">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <SkipBack className="h-4 w-4" />
        </Button>
        <Button 
          variant="default" 
          size="icon" 
          className="h-10 w-10 rounded-full bg-primary hover:bg-primary/90"
          onClick={handlePlayPause}
          disabled={!currentVideo}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-white" />
          ) : (
            <Play className="h-5 w-5 fill-white" />
          )}
        </Button>
        <span className="text-sm font-medium min-w-[80px] text-center">
          {currentVideo ? `${formatTime(currentTime)} / ${formatTime(currentVideo.duration)}` : (hasMedia ? "13:04 / 13:04" : "0:00 / 0:00")}
        </span>
      </div>

      {/* Timeline tracks */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-full p-4">
          {/* Timeline ruler */}
          <div className="relative h-6 mb-2 bg-muted/50 rounded" style={{ minWidth: '800px' }}>
            <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-muted-foreground">
              {currentVideo ? (
                Array.from({ length: 6 }, (_, i) => {
                  const time = (i / 5) * currentVideo.duration;
                  return <span key={i}>{formatTime(time)}</span>;
                })
              ) : (
                [0, 2, 4, 6, 8, 10].map((time) => (
                  <span key={time}>{time}:00</span>
                ))
              )}
            </div>
            {currentVideo && (
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 transition-all duration-1 ease-linear"
                style={{ left: `${getPlayheadPosition()}%` }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
                <div className="absolute top-1 left-2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  {formatTime(currentTime)}
                </div>
              </div>
            )}
          </div>

          {/* Audio track */}
          {(hasMedia || currentVideo) && (
            <div className="mb-2">
              <div className="relative h-12 bg-muted/30 rounded overflow-hidden" style={{ minWidth: '800px' }}>
                {audioWaveform.length > 0 ? (
                  <div className="absolute inset-0 flex items-end justify-center">
                    {audioWaveform.map((amplitude, index) => (
                      <div
                        key={index}
                        className={`mx-px transition-colors ${
                          isMuted ? 'bg-gray-400' : 'bg-blue-400'
                        }`}
                        style={{
                          height: `${Math.max(2, amplitude * 100)}%`,
                          width: `${100 / audioWaveform.length}%`
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">
                      {audioBlob ? 'Generating waveform...' : 'Extracting audio...'}
                    </span>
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
                      <DropdownMenuItem>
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
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 transition-all duration-1 ease-linear"
                    style={{ left: `${getPlayheadPosition()}%` }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Video frames track */}
          {(hasMedia || currentVideo) && (
            <div className="mb-2">
              <div className="relative h-20 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded overflow-hidden" style={{ minWidth: '800px' }}>
                {currentVideo?.frames && currentVideo.frames.length > 0 ? (
                  <FrameStrip frames={currentVideo.frames} duration={currentVideo.duration} />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <span className="text-xs text-muted-foreground block">
                        {isProcessingVideo ? 'Extracting frames...' : 'No frames available'}
                      </span>
                      {isProcessingVideo && (
                        <div className="w-24 h-1 bg-muted rounded-full mt-2 mx-auto overflow-hidden">
                          <div className="h-full bg-primary animate-pulse" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {currentVideo && (
                  <>
                    <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                      {formatTime(currentVideo.duration)}
                    </div>
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 transition-all duration-1 ease-linear"
                      style={{ left: `${getPlayheadPosition()}%` }}
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {/* Upload video button */}
          {!currentVideo && !hasMedia && (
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
                className="w-full justify-start h-10 mb-2 text-muted-foreground hover:bg-muted/50"
                onClick={handleUploadClick}
                disabled={isProcessingVideo}
              >
                <Upload className="h-4 w-4 mr-2" />
                <span className="text-sm">{isProcessingVideo ? 'Processing video...' : '+ Add video'}</span>
              </Button>
            </>
          )}

          {/* Add text track */}
          <Button 
            variant="ghost" 
            className="w-full justify-start h-10 mb-2 text-muted-foreground hover:bg-muted/50"
          >
            <Type className="h-4 w-4 mr-2" />
            <span className="text-sm">+ Add text</span>
          </Button>
        </div>
      </div>

      {/* Bottom toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-border">
        <Alert className="flex-1 mr-4 py-1 px-3 bg-transparent border-0">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs ml-2">
            Your media isn't backed up
          </AlertDescription>
        </Alert>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Maximize className="h-4 w-4" />
          </Button>
        </div>
        

      </div>
    </div>
  );
}
