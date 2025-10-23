import { useState } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";
import { EditingSidebar } from "@/components/editor/EditingSidebar";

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

  const handleMediaUpload = (files: FileList) => {
    const newFiles: MediaFile[] = Array.from(files).map(file => {
      const url = URL.createObjectURL(file);
      const type = file.type.startsWith('video/') ? 'video' 
                 : file.type.startsWith('audio/') ? 'audio' 
                 : 'image';
      
      return {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        url,
        type,
        duration: type === 'video' ? '0:00' : undefined
      };
    });
    
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handleMediaRemove = (id: string) => {
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.url);
      }
      return prev.filter(f => f.id !== id);
    });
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
