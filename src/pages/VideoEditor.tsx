import { useState } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";

const VideoEditor = () => {
  const [activeTab, setActiveTab] = useState("media");

  return (
    <div className="h-screen flex flex-col bg-background">
      <EditorHeader />
      <div className="flex-1 flex overflow-hidden">
        <EditorSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <MediaPanel isOpen={activeTab === "media"} />
        <EditorCanvas />
      </div>
      <Timeline />
    </div>
  );
};

export default VideoEditor;
