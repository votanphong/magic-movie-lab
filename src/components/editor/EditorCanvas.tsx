import { Maximize2, Eye, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditorCanvasProps {
  hasMedia: boolean;
}

export function EditorCanvas({ hasMedia }: EditorCanvasProps) {
  return (
    <div className="flex-1 flex flex-col bg-muted/20 overflow-hidden min-w-0">
      <div className="flex-1 flex items-center justify-center px-4 py-6 md:p-8 overflow-hidden relative">
        {/* Floating control bar */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/95 backdrop-blur-sm rounded-lg shadow-lg border border-border px-3 py-2 z-10">
          <Button variant="outline" size="sm" className="gap-2 h-8">
            <span className="text-sm">Size</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative flex-shrink-0" style={{ width: 'min(720px, 85vw)', aspectRatio: '16/9' }}>
          <div className="absolute inset-0 bg-black rounded-lg shadow-2xl group">
            {/* Video canvas placeholder */}
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-white/50 text-sm">Video canvas</p>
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
