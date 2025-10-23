import { Maximize2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EditorCanvas() {
  return (
    <div className="flex-1 flex flex-col bg-muted/20 overflow-hidden">
      <div className="flex items-center justify-center gap-2 py-2 border-b border-border flex-shrink-0">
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

      <div className="flex-1 flex items-center justify-center p-8 overflow-hidden">
        <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl">
          {/* Video canvas placeholder */}
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-white/50 text-sm">Video canvas</p>
          </div>
        </div>
      </div>
    </div>
  );
}
