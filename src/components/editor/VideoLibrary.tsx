import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRef, useState, useEffect } from "react";
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useAppDispatch } from '@/store/hooks';
import { addImportedVideo, removeImportedVideo, selectImportedVideo, setCurrentVideo, updateVideoStatus } from '@/store/editorSlice';
import { UploadingVideoItem } from './UploadingVideoItem';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { videoStatusWorker } from '@/services/videoStatusWorker';
import { projectService } from '@/services/projectService';
import { useVideoProcessing } from '@/hooks/useVideoProcessing';

export function VideoLibrary() {
  const dispatch = useAppDispatch();
  const { importedVideos, selectedVideoId, uploadingVideos } = useSelector((state: RootState) => state.editor);
  const currentProject = useSelector((state: RootState) => state.project.currentProject);
  const { getVideoStatus, isVideoCompleted } = useVideoProcessing();
  const videoProcessingState = useSelector((state: RootState) => state.videoProcessing);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      videoStatusWorker.stopAll();
    };
  }, []);

  // Stop workers when videos are completed
  useEffect(() => {
    if (!currentProject?.autoExtractTranscript) return;
    
    importedVideos.forEach(video => {
      const processingStatus = getVideoStatus(video.id);
      const transcriptStatus = processingStatus?.transcriptStatus || video.transcriptStatus;
      const embeddingStatus = processingStatus?.embeddingStatus || video.embeddingStatus;
      
      if (transcriptStatus === 'completed' && embeddingStatus === 'completed') {
        videoStatusWorker.stopChecking(currentProject.id, video.id);
      }
    });
  }, [currentProject, importedVideos, getVideoStatus, videoProcessingState]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('[BLOB DEBUG] VideoLibrary: File selected:', { fileName: file?.name, fileSize: file?.size, fileType: file?.type });
    if (file && file.type.startsWith('video/')) {
      console.log('[BLOB DEBUG] VideoLibrary: Emitting video:import event');
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('video:import', { file });
    } else {
      console.log('[BLOB DEBUG] VideoLibrary: File rejected - not a video');
    }
  };

  const handleDelete = async () => {
    if (deleteId) {
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('video:delete', { videoId: deleteId });
      setDeleteId(null);
    }
  };



  const handleSelect = async (video: { id: string; name: string; url: string }) => {
    dispatch(selectImportedVideo(video.id));
  };



  return (
    <>
      <div className="h-10 border-t border-border bg-muted/20 p-1">
        <div className="flex items-center gap-1 h-full">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 flex-shrink-0"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3 w-3" />
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="flex-1 overflow-x-auto" style={{ overflowY: 'visible' }}>
            <div className="flex gap-1 whitespace-nowrap pt-4" style={{ overflow: 'visible' }}>
              {importedVideos.map(video => (
                <div
                  key={video.id}
                  className={`relative flex items-center gap-1 px-2 py-0.5 rounded border cursor-pointer flex-shrink-0 ${
                    selectedVideoId === video.id ? 'border-primary bg-primary/10' : 'border-border'
                  }`}
                  style={{ overflow: 'visible' }}
                  onClick={() => handleSelect(video)}
                >
                  <div className="absolute -top-3 left-0 flex gap-0.5 z-10">
                    {(() => {
                      const uploadingVideo = uploadingVideos.find(uv => uv.id === video.id);
                      if (uploadingVideo && !uploadingVideo.completed) {
                        return (
                          <div className="bg-blue-500 text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-md">
                            {Math.round(uploadingVideo.progress)}%
                          </div>
                        );
                      }
                      
                      return null;
                    })()}
                  </div>
                  <span className="text-xs whitespace-nowrap">{video.name.length > 10 ? video.name.substring(0, 10) + '...' : video.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-3 w-3 p-0 hover:bg-red-500 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(video.id);
                    }}
                  >
                    <X className="h-2 w-2" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete video?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the video from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


    </>
  );
}
