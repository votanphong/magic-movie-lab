import { useState, useEffect } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";
import { EditingSidebar } from "@/components/editor/EditingSidebar";
import { saveMediaFile, getAllMediaFiles, deleteMediaFile, type StoredMediaFile } from "@/lib/mediaDB";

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

  const handleMediaRemove = async (id: string) => {
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      return prev.filter(f => f.id !== id);
    });
    
    try {
      await deleteMediaFile(id);
    } catch (error) {
      console.error('Failed to delete media from DB:', error);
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
          />
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="flex-1 flex overflow-hidden min-h-0">
            <EditorCanvas hasMedia={hasMedia} />
            <EditingSidebar hasMedia={hasMedia} />
          </div>
          <Timeline hasMedia={hasMedia} />
        </div>
      </div>
    </div>
  );
};

export default VideoEditor;
