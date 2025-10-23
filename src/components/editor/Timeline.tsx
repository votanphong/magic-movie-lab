import { Play, SkipBack, Volume2, Maximize2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

export function Timeline() {
  return (
    <div className="h-48 border-t border-border bg-background flex flex-col">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <SkipBack className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Play className="h-4 w-4" />
        </Button>
        
        <div className="flex-1 flex items-center gap-2 px-4">
          <span className="text-xs text-muted-foreground">0:00</span>
          <div className="flex-1 h-1 bg-muted rounded-full">
            <div className="h-full w-0 bg-primary rounded-full"></div>
          </div>
          <span className="text-xs text-muted-foreground">0:00</span>
        </div>

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Volume2 className="h-4 w-4" />
        </Button>
        <div className="w-20">
          <Slider defaultValue={[80]} max={100} step={1} />
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 bg-muted/50 p-4 overflow-auto">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="outline" size="sm" className="h-7 gap-1">
            <Plus className="h-3 w-3" />
            <span className="text-xs">Add track</span>
          </Button>
        </div>
        
        <div className="space-y-2">
          {/* Timeline tracks placeholder */}
          <div className="h-12 bg-background border border-border rounded flex items-center px-2">
            <span className="text-xs text-muted-foreground">Video track 1</span>
          </div>
          <div className="h-12 bg-background border border-border rounded flex items-center px-2">
            <span className="text-xs text-muted-foreground">Audio track 1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
