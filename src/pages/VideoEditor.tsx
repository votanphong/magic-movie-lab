import { useEffect } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";
import { EditingSidebar } from "@/components/editor/EditingSidebar";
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
import { useToast } from "@/hooks/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  loadMediaFromDB,
  uploadMediaFiles,
  duplicateMediaFile,
  deleteMedia,
} from "@/store/mediaSlice";
import {
  setActiveTab,
  setActiveEditingPanel,
  openDeleteDialog,
  closeDeleteDialog,
  setCurrentVideo,
  setProcessingVideo,
} from "@/store/editorSlice";
import { useVideoUpload } from "@/hooks/useVideoUpload";
import { getAllMediaFiles } from "@/lib/mediaDB";

const VideoEditor = () => {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { processVideo } = useVideoUpload();
  
  const mediaFiles = useAppSelector((state) => state.media.files);
  const activeTab = useAppSelector((state) => state.editor.activeTab);
  const activeEditingPanel = useAppSelector((state) => state.editor.activeEditingPanel);
  const deleteDialogOpen = useAppSelector((state) => state.editor.deleteDialogOpen);
  const mediaToDelete = useAppSelector((state) => state.editor.mediaToDelete);

  useEffect(() => {
    dispatch(loadMediaFromDB() as any);
  }, [dispatch]);

  const handleMediaUpload = async (files: FileList) => {
    await dispatch(uploadMediaFiles(files) as any);
  };

  const handleMediaRemove = (id: string) => {
    dispatch(openDeleteDialog(id));
  };

  const confirmDelete = async () => {
    if (!mediaToDelete) return;
    
    await dispatch(deleteMedia(mediaToDelete) as any);
    dispatch(closeDeleteDialog());
    
    toast({
      title: "Media deleted",
      description: "The media file has been removed.",
    });
  };

  const handleMediaDuplicate = async (id: string) => {
    await dispatch(duplicateMediaFile(id) as any);
    
    toast({
      title: "Media duplicated",
      description: "A copy has been created.",
    });
  };

  const handleAddToPlayer = async (id: string) => {
    const file = mediaFiles.find(f => f.id === id);
    
    if (!file || file.type !== 'video') {
      toast({
        title: "Not supported",
        description: "Only video files can be added to the player.",
        variant: "destructive"
      });
      return;
    }

    try {
      const storedFiles = await getAllMediaFiles();
      const storedFile = storedFiles.find(f => f.id === id);
      
      if (storedFile) {
        const videoUrl = URL.createObjectURL(storedFile.blob);
        
        // Get video metadata
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = async () => {
          // Check for existing transcript
          const { transcriptStorage } = await import('@/lib/transcriptStorage');
          const cacheKey = `${storedFile.name}_${storedFile.blob.size}_en-US`;
          const existingTranscript = transcriptStorage.load(cacheKey);
          
          dispatch(setCurrentVideo({
            videoUrl,
            fileName: storedFile.name,
            frames: [],
            duration: video.duration,
            transcript: existingTranscript || undefined
          }));
          
          // Extract frames using FFmpeg
          const videoFile = new File([storedFile.blob], storedFile.name, { type: storedFile.blob.type });
          

          
          // Extract frames using WebCodecs
          setTimeout(async () => {
            try {
              dispatch(setProcessingVideo(true));
              
              const { webCodecsFrameExtractor } = await import('@/services/webCodecsFrameExtractor');
              const cacheKey = `${storedFile.name}_${storedFile.blob.size}_1`;
              
              // Extract 10 frames initially
              let frames = await webCodecsFrameExtractor.extractFrames(videoFile, 20);
              
              // Set up callback for additional frames from worker
              webCodecsFrameExtractor.onFramesUpdated((updatedFrames) => {
                dispatch(setCurrentVideo({
                  videoUrl,
                  fileName: storedFile.name,
                  frames: updatedFrames,
                  duration: video.duration
                }));
              });
              
              dispatch(setCurrentVideo({
                videoUrl,
                fileName: storedFile.name,
                frames,
                duration: video.duration
              }));
            } catch (error) {
              console.error('Frame extraction failed:', error);
            } finally {
              dispatch(setProcessingVideo(false));
            }
          }, 100);
        };
        video.src = videoUrl;
        
        toast({
          title: "Video loaded",
          description: `${file.name} has been loaded to the player.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load video to player.",
        variant: "destructive"
      });
    }
  };

  const hasMedia = mediaFiles.length > 0;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <EditorHeader />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <EditorSidebar 
          activeTab={activeTab} 
          onTabChange={(tab) => dispatch(setActiveTab(tab))} 
        />
        <MediaPanel 
          isOpen={activeTab === "media"} 
          hasMedia={hasMedia} 
          onClose={() => dispatch(setActiveTab(""))}
          mediaFiles={mediaFiles}
          onMediaUpload={handleMediaUpload}
          onMediaRemove={handleMediaRemove}
          onMediaDuplicate={handleMediaDuplicate}
          onAddToPlayer={handleAddToPlayer}
        />
        <div className={`flex-1 flex flex-col overflow-hidden min-h-0 transition-all duration-300 ${activeEditingPanel ? 'mr-96' : 'mr-16'}`}>
          <EditorCanvas hasMedia={hasMedia} />
          <Timeline hasMedia={hasMedia} />
        </div>
        <EditingSidebar 
          hasMedia={hasMedia} 
          activePanel={activeEditingPanel}
          onPanelChange={(panel) => dispatch(setActiveEditingPanel(panel))}
        />
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={(open) => !open && dispatch(closeDeleteDialog())}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete media file?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the media file from your library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default VideoEditor;
