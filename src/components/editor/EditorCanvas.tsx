import { Maximize2, Eye, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect, useCallback } from "react";
import { VideoPlayer } from './VideoPlayer';

interface EditorCanvasProps {
  hasMedia: boolean;
}

export function EditorCanvas({ hasMedia }: EditorCanvasProps) {
  const [position, setPosition] = useState({ x: 0, y: -60 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y,
      });
    }
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div className="h-80 flex flex-col bg-muted/20 overflow-hidden min-w-0 my-4">
      <div className="flex-1 flex items-center justify-center px-4 py-4 md:px-8 md:py-6 overflow-hidden relative">
        <div className="relative flex-shrink-0" style={{ width: 'min(560px, 80vw)', aspectRatio: '16/9' }}>

          <div className="absolute inset-0 bg-black rounded-lg shadow-2xl group">
            {/* Video player */}
            <div className="absolute inset-0">
              <VideoPlayer />
            </div>

            {/* Resize handles - only show when media is loaded */}
            {hasMedia && (
              <>
                {/* Corner handles */}
                <div className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-nw-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-ne-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-sw-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Side handles */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-n-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-s-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-w-resize opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-e-resize opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Rotation handle */}
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 bg-white border-2 border-primary rounded-full flex items-center justify-center cursor-grab">
                    <RotateCw className="h-4 w-4 text-primary" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
