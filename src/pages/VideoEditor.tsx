import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { TranscriptPanel } from "@/components/editor/TranscriptPanel";
import { VideoPlayer } from "@/components/editor/VideoPlayer";
import { VideoTabs } from "@/components/editor/VideoTabs";
import { MediaControls } from "@/components/editor/MediaControls";
import { AgentPanel } from "@/components/editor/AgentPanel";
import { eventBus } from "@/services/eventBus";
import { projectEventHandler } from "@/services/projectEventHandler";
import { uiEventHandler } from "@/services/uiEventHandler";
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
  processVideoForCanvas,
} from "@/store/mediaSlice";
import {
  setActiveTab,
  setActiveEditingPanel,
  openDeleteDialog,
  closeDeleteDialog,
  setCurrentVideo,
  setWorkingVideo,
  setProcessingVideo,
  setProcessingStatus,
  loadProjectState,
  clearImportedVideos,
} from "@/store/editorSlice";
import { useVideoUpload } from "@/hooks/useVideoUpload";
import { projectStorage } from "@/services/projectStorage";


const VideoEditor = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { processVideo } = useVideoUpload();
  
  const mediaFiles = useAppSelector((state) => state.media.files);
  const activeTab = useAppSelector((state) => state.editor.activeTab);
  const activeEditingPanel = useAppSelector((state) => state.editor.activeEditingPanel);
  const deleteDialogOpen = useAppSelector((state) => state.editor.deleteDialogOpen);
  const mediaToDelete = useAppSelector((state) => state.editor.mediaToDelete);
  const processingStatus = useAppSelector((state) => state.editor.processingStatus);
  const { currentProject } = useAppSelector((state) => state.project);

  useEffect(() => {
    // Initialize event system and logging
    const initializeServices = async () => {
      const { logger } = await import('@/services/logger');
      await logger.init();
      projectEventHandler.init();
      uiEventHandler.init();
    };
    
    initializeServices();
    
    // Check if project exists, if not redirect to home
    if (!currentProject) {
      navigate('/');
      return;
    }
    
    // Load existing media and project state
    dispatch(loadMediaFromDB(currentProject.id) as any);
    
    const savedState = projectStorage.load(currentProject.id);
    if (savedState) {
      dispatch(loadProjectState(savedState));
    }
    
    eventBus.emit('project:loaded', { projectId: currentProject.id });
  }, [dispatch, currentProject, navigate]);

  useEffect(() => {
    return () => {
      if (currentProject) {
        // Clean up local storage when leaving editor
        const cleanup = async () => {
          try {
            const { deleteProjectMedia } = await import('@/lib/mediaDB');
            await deleteProjectMedia(currentProject.id);
            projectStorage.clear(currentProject.id);
          } catch (error) {
            console.error('Failed to cleanup local storage:', error);
          }
        };
        cleanup();
        
        dispatch(setCurrentVideo(null));
        dispatch(setWorkingVideo(null));
        dispatch(clearImportedVideos());
      }
    };
  }, [currentProject, dispatch]);

  const pollForTranscript = async (fileName: string) => {
    const maxAttempts = 30; // 5 minutes with 10s intervals
    let attempts = 0;
    
    const poll = async () => {
      try {
        const { projectService } = await import('@/services/projectService');
        const status = await projectService.getTranscriptStatus(fileName);
        
        if (status.hasTranscript && status.transcriptUrl) {
          // Load transcript
          const transcriptResponse = await fetch(status.transcriptUrl);
          const transcriptText = await transcriptResponse.text();
          const transcriptData = JSON.parse(transcriptText);
          
          const segments = (transcriptData.Segments || transcriptData.segments || []).map((seg: any) => ({
            text: seg.Text || seg.text || '',
            startTime: seg.StartTime || seg.startTime || 0,
            endTime: seg.EndTime || seg.endTime || 0,
            confidence: seg.Confidence || seg.confidence || 0
          }));
          
          const transcript = {
            segments,
            fullText: transcriptData.FullText || transcriptData.fullText || '',
            language: transcriptData.Language || transcriptData.language || 'en'
          };
          
          const { setVideoTranscript } = await import('@/store/editorSlice');
          dispatch(setVideoTranscript(transcript));
          
          console.log('Transcript loaded automatically');
          return;
        }
        
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 10000); // Poll every 10 seconds
        }
      } catch (error) {
        console.error('Transcript polling failed:', error);
      }
    };
    
    // Start polling after a short delay
    setTimeout(poll, 5000);
  };



  const handleMediaUpload = async (files: FileList) => {
    await dispatch(uploadMediaFiles(files) as any);
    eventBus.emit('file:upload', { files, target: 'media' });
  };

  const handleMediaRemove = (id: string) => {
    eventBus.emit('media:action', { action: 'delete', mediaId: id });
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
    eventBus.emit('media:action', { action: 'duplicate', mediaId: id });
  };

  const handleAddToPlayer = async (id: string) => {
    eventBus.emit('media:action', { action: 'add-to-player', mediaId: id });
  };

  const currentVideo = useAppSelector((state) => state.editor.currentVideo);
  const currentTime = useAppSelector((state) => state.editor.currentTime);
  const hasMedia = mediaFiles.length > 0 || currentVideo !== null;
  
  const workingVideo = useAppSelector((state) => state.editor.workingVideo);
  const importedVideos = useAppSelector((state) => state.editor.importedVideos);
  
  useEffect(() => {
    if (currentProject && currentVideo) {
      projectStorage.save(currentProject.id, { currentVideo, workingVideo, currentTime, importedVideos });
    }
  }, [currentVideo, workingVideo, currentTime, currentProject, importedVideos]);

  return (
    <div className="h-screen flex flex-col bg-muted/30">
      <EditorHeader />
      
      <div className="flex-1 flex gap-4 p-4 min-h-0">
        <div className="w-64 flex-shrink-0 flex flex-col min-h-0">
          <TranscriptPanel />
        </div>

        <div className="flex-1 flex flex-col gap-0 min-w-0 min-h-0">
          <div className="flex-1 flex flex-col border border-border bg-background min-h-0">
            <div className="flex-1 min-h-0">
              <VideoPlayer />
            </div>
            <VideoTabs />
            <MediaControls />
          </div>
        </div>

        <div className="w-80 flex-shrink-0 flex flex-col min-h-0">
          <div className="h-full flex flex-col border border-border bg-background">
            <div className="p-3 border-b border-border">
              <h3 className="text-sm font-semibold">Editing plan</h3>
            </div>
            <div className="flex-1 overflow-auto p-3">
              <p className="text-sm text-muted-foreground">No editing plan yet</p>
            </div>
          </div>
        </div>
      </div>

      <div className="h-64 flex border-t border-border bg-background">
        <div className="flex-1">
          <AgentPanel title="Media Producer" />
        </div>
        <div className="flex-1">
          <AgentPanel title="Video Director" />
        </div>
        <div className="flex-1">
          <AgentPanel title="Script Writer" />
        </div>
        <div className="flex-1">
          <AgentPanel title="Music Composer" />
        </div>
        <div className="flex-1 border-r-0">
          <AgentPanel title="Marketing Manager" />
        </div>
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
