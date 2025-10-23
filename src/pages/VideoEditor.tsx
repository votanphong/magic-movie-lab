import { useState } from "react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { Timeline } from "@/components/editor/Timeline";
import { EditingSidebar } from "@/components/editor/EditingSidebar";
import { Button } from "@/components/ui/button";

const VideoEditor = () => {
  const [activeTab, setActiveTab] = useState("media");
  const [hasMedia, setHasMedia] = useState(false); // Start with placeholder

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <EditorHeader />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <EditorSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <MediaPanel isOpen={activeTab === "media"} hasMedia={hasMedia} onClose={() => setActiveTab("")} />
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
