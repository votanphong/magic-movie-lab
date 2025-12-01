import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { setWorkingCurrentTime, setCurrentTime, setWorkingPlaying, setSmoothTransitions } from '@/store/editorSlice';
import { eventBus } from '@/services/eventBus';
import { useState, useEffect } from 'react';
import { X, Video, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function TranscriptViewer({ videoType = 'source' }: { videoType?: 'source' | 'working' }) {
  const dispatch = useDispatch();
  const { currentVideo, currentTime, workingCurrentTime, workingSegments, isGeneratingVideo, hasUnsavedChanges, isVideoLoading, smoothTransitions } = useSelector((state: RootState) => state.editor);
  const [isExtracting, setIsExtracting] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [deleteSegmentId, setDeleteSegmentId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const video = videoType === 'source' ? currentVideo : null;
  const currentTranscript = video?.transcript;
  const time = videoType === 'source' ? currentTime : workingCurrentTime;

  useEffect(() => {
    const handleSegmentExtracted = (data: { success: boolean }) => {
      setIsExtracting(false);
    };
    eventBus.on('video:segment-extracted', handleSegmentExtracted);
    return () => eventBus.off('video:segment-extracted', handleSegmentExtracted);
  }, []);

  useEffect(() => {
    if (videoType === 'working') {
      const handleCompositionGenerated = (data: { success: boolean }) => {
        if (data.success) {
          dispatch(setWorkingPlaying(true));
        }
      };
      eventBus.on('video:composition-generated', handleCompositionGenerated);
      return () => eventBus.off('video:composition-generated', handleCompositionGenerated);
    }
  }, [videoType, dispatch]);

  const handleDragStart = (e: React.DragEvent, segment: any, index?: number) => {
    if (videoType === 'source') {
      e.dataTransfer.setData('segment', JSON.stringify(segment));
    } else if (videoType === 'working' && index !== undefined) {
      setDraggedIndex(index);
      e.dataTransfer.effectAllowed = 'move';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (videoType === 'working' && currentVideo?.videoUrl && !isVideoLoading) {
      e.preventDefault();
      const segmentDataStr = e.dataTransfer.getData('segment');
      
      if (segmentDataStr) {
        const state = (window as any).store?.getState();
        const selectedVideoId = state?.editor?.selectedVideoId;
        const importedVideos = state?.editor?.importedVideos || [];
        const selectedVideo = importedVideos.find((v: any) => v.id === selectedVideoId);
        
        if (!selectedVideo) {
          console.error('No video selected for segment extraction');
          return;
        }
        
        const segmentData = JSON.parse(segmentDataStr);
        setIsExtracting(true);
        eventBus.emit('video:extract-segment', {
          videoId: selectedVideo.id,
          startTime: segmentData.startTime,
          endTime: segmentData.endTime,
          segment: segmentData
        });
      }
    }
  };

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    if (videoType === 'working' && draggedIndex !== null && index !== undefined && draggedIndex !== index) {
      const newSegments = [...workingSegments];
      const [removed] = newSegments.splice(draggedIndex, 1);
      newSegments.splice(index, 0, removed);
      eventBus.emit('video:reorder-segments', { segments: newSegments });
      setDraggedIndex(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleDeleteClick = (segmentId: string) => {
    setDeleteSegmentId(segmentId);
  };

  const confirmDelete = () => {
    if (deleteSegmentId) {
      eventBus.emit('video:delete-segment', { segmentId: deleteSegmentId });
      setDeleteSegmentId(null);
    }
  };

  const containerClass = isExpanded ? 'fixed inset-0 z-50 overflow-auto' : 'flex-1';

  const { currentProject } = useSelector((state: RootState) => state.project);

  const handleGenerateTranscript = async () => {
    if (!currentVideo?.fileName) return;
    setIsExtracting(true);
    try {
      const { projectService } = await import('@/services/projectService');
      const language = currentProject?.defaultTranscriptLanguage || 'en';
      await projectService.extractTranscript(currentVideo.fileName, language, false);
    } catch (error) {
      console.error('Failed to generate transcript:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  if (videoType === 'source' && !currentTranscript?.segments) {
    const showGenerateButton = !currentProject?.autoExtractTranscript;
    return (
      <div className={`${containerClass} border-t border-border`}>
        <div className="h-full flex flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground text-sm">No transcript available</p>
          {showGenerateButton && (
            <Button 
              onClick={handleGenerateTranscript}
              disabled={isExtracting || !currentVideo?.fileName}
              size="sm"
            >
              {isExtracting ? 'Generating...' : 'Generate Transcript'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const handleGenerateVideo = () => {
    eventBus.emit('video:generate-composition', {});
  };

  if (videoType === 'working') {
    return (
      <>
        <div 
          className={`${containerClass} border-t border-border relative ${isExpanded ? 'bg-background' : ''}`}
          onDrop={handleDrop}
          onDragOver={(e) => handleDragOver(e)}
        >
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="absolute top-1 right-1 z-20 p-1 hover:bg-accent rounded opacity-50 hover:opacity-100"
            title={isExpanded ? 'Minimize' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </button>
          <div className="absolute top-2 left-2 z-20">
            <Button
              variant="outline"
              size="icon"
              onClick={handleGenerateVideo}
              disabled={workingSegments.length === 0 || isGeneratingVideo || !hasUnsavedChanges}
              className={`h-8 w-8 ${hasUnsavedChanges && !isGeneratingVideo ? 'animate-pulse shadow-lg shadow-blue-500/50' : ''}`}
              title={isGeneratingVideo ? 'Generating...' : hasUnsavedChanges ? 'Generate Video' : 'No changes to generate'}
            >
              <Video className="h-4 w-4" />
            </Button>
          </div>
          <ScrollArea className="h-full p-2">
            {isGeneratingVideo && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                <div className="text-white text-sm">Generating video...</div>
              </div>
            )}
            {workingSegments.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                {isExtracting ? 'Extracting segment...' : 'Drop transcript segments here'}
              </div>
            ) : (
              <div className="text-sm leading-relaxed">
                {workingSegments.map((segment, idx) => (
                  <span
                    key={segment.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, segment.transcriptSegment, idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDragEnd={handleDragEnd}
                    className="group relative cursor-move hover:bg-blue-100 inline-block"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(segment.id);
                      }}
                      className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 p-0.5 bg-red-100 hover:bg-red-200 rounded-full z-10"
                    >
                      <X className="w-2.5 h-2.5 text-red-600" />
                    </button>
                    {segment.transcriptSegment.text}{' '}
                  </span>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
        <AlertDialog open={deleteSegmentId !== null} onOpenChange={(open) => !open && setDeleteSegmentId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete segment?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove the segment and its video from the working area. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  return (
    <div className={`${containerClass} border-t border-border relative ${isExpanded ? 'bg-background' : ''}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute top-1 right-1 z-20 p-1 hover:bg-accent rounded opacity-50 hover:opacity-100"
        title={isExpanded ? 'Minimize' : 'Expand'}
      >
        {isExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
      </button>
      {isVideoLoading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
          <div className="text-white text-sm">Loading video...</div>
        </div>
      )}
      <ScrollArea className="h-full p-2">
        <div className="text-sm leading-relaxed">
          {currentTranscript!.segments.map((segment, idx) => (
            <span
              key={idx}
              draggable={!isVideoLoading}
              onDragStart={(e) => !isVideoLoading && handleDragStart(e, segment)}
              className={`${!isVideoLoading ? 'cursor-move hover:bg-blue-100' : 'cursor-not-allowed opacity-50'}`}
              onClick={() => !isVideoLoading && dispatch(setCurrentTime(segment.startTime))}
            >
              {segment.text}{' '}
            </span>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
