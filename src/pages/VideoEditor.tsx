import { useState, useEffect } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";
import { EditingSidebar } from "@/components/editor/EditingSidebar";
import { saveMediaFile, getAllMediaFiles, deleteMediaFile, type StoredMediaFile } from "@/lib/mediaDB";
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

interface MediaFile {
  id: string;
  name: string;
  url: string;
  duration?: string;
  type: 'video' | 'audio' | 'image';
}

const VideoEditor = () => {
  const [activeTab, setActiveTab] = useState("media");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mediaToDelete, setMediaToDelete] = useState<string | null>(null);
  const [activeEditingPanel, setActiveEditingPanel] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadMediaFromDB();
  }, []);

  const loadMediaFromDB = async () => {
    try {
      const storedFiles = await getAllMediaFiles();
      const loadedFiles: MediaFile[] = storedFiles.map(file => ({
        id: file.id,
        name: file.name,
        type: file.type,
        duration: file.duration,
        url: URL.createObjectURL(file.blob)
      }));
      setMediaFiles(loadedFiles);
    } catch (error) {
      console.error('Failed to load media from DB:', error);
    }
  };

  const handleMediaUpload = async (files: FileList) => {
    const newFiles: MediaFile[] = [];
    
    for (const file of Array.from(files)) {
      const type = file.type.startsWith('video/') ? 'video' 
                 : file.type.startsWith('audio/') ? 'audio' 
                 : 'image';
      
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const url = URL.createObjectURL(file);
      
      const mediaFile: MediaFile = {
        id,
        name: file.name,
        url,
        type,
        duration: type === 'video' ? '0:00' : undefined
      };
      
      const storedFile: StoredMediaFile = {
        id,
        name: file.name,
        type,
        duration: mediaFile.duration,
        blob: file
      };
      
      try {
        await saveMediaFile(storedFile);
        newFiles.push(mediaFile);
      } catch (error) {
        console.error('Failed to save media to DB:', error);
      }
    }
    
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handleMediaRemove = (id: string) => {
    setMediaToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!mediaToDelete) return;
    
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === mediaToDelete);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      return prev.filter(f => f.id !== mediaToDelete);
    });
    
    try {
      await deleteMediaFile(mediaToDelete);
      toast({
        title: "Media deleted",
        description: "The media file has been removed.",
      });
    } catch (error) {
      console.error('Failed to delete media from DB:', error);
    }
    
    setDeleteDialogOpen(false);
    setMediaToDelete(null);
  };

  const handleMediaDuplicate = async (id: string) => {
    const fileToDuplicate = mediaFiles.find(f => f.id === id);
    if (!fileToDuplicate) return;

    try {
      const storedFiles = await getAllMediaFiles();
      const storedFile = storedFiles.find(f => f.id === id);
      if (!storedFile) return;

      const newId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newUrl = URL.createObjectURL(storedFile.blob);
      
      const newMediaFile: MediaFile = {
        id: newId,
        name: `${fileToDuplicate.name} (copy)`,
        url: newUrl,
        type: fileToDuplicate.type,
        duration: fileToDuplicate.duration
      };
      
      const newStoredFile: StoredMediaFile = {
        id: newId,
        name: newMediaFile.name,
        type: newMediaFile.type,
        duration: newMediaFile.duration,
        blob: storedFile.blob
      };
      
      await saveMediaFile(newStoredFile);
      setMediaFiles(prev => [...prev, newMediaFile]);
      
      toast({
        title: "Media duplicated",
        description: "A copy has been created.",
      });
    } catch (error) {
      console.error('Failed to duplicate media:', error);
    }
  };

  const handleAddToPlayer = (id: string) => {
    const file = mediaFiles.find(f => f.id === id);
    if (file) {
      toast({
        title: "Media added",
        description: `${file.name} has been added to the timeline.`,
      });
    }
  };

  const hasMedia = mediaFiles.length > 0;

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <EditorHeader />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <EditorSidebar activeTab={activeTab} onTabChange={setActiveTab} />
          <MediaPanel 
            isOpen={activeTab === "media"} 
            hasMedia={hasMedia} 
            onClose={() => setActiveTab("")}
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
          onPanelChange={setActiveEditingPanel}
        />
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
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
