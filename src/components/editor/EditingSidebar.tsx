import { 
  MessageSquare, 
  Volume2, 
  Sparkles, 
  Filter, 
  Wand2, 
  Palette, 
  Gauge,
  ChevronRight,
  X,
  Mic
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TranscriptionPanel } from './TranscriptionPanel';

interface EditingSidebarProps {
  hasMedia: boolean;
  activePanel: string | null;
  onPanelChange: (panel: string | null) => void;
}

const editingTools = [
  { id: "captions", label: "Captions", icon: MessageSquare, badge: "1", isPro: true },
  { id: "transcription", label: "Transcription", icon: Mic },
  { id: "audio", label: "Audio", icon: Volume2 },
  { id: "fade", label: "Fade", icon: Sparkles },
  { id: "filters", label: "Filters", icon: Filter },
  { id: "effects", label: "Effects", icon: Wand2 },
  { id: "adjust", label: "Adjust colors", icon: Palette },
  { id: "speed", label: "Speed", icon: Gauge },
];

export function EditingSidebar({ hasMedia, activePanel, onPanelChange }: EditingSidebarProps) {
  if (!hasMedia) return null;

  return (
    <>
      <TooltipProvider>
        <aside className="fixed right-0 top-14 bottom-0 w-16 bg-muted/30 border-l border-border flex flex-col items-center py-4 gap-2 z-40">
          {editingTools.map((tool) => {
            const Icon = tool.icon;
            const isActive = activePanel === tool.id;
            
            return (
              <Tooltip key={tool.id}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-12 w-12 flex flex-col gap-1 relative ${
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    }`}
                    onClick={() => onPanelChange(isActive ? null : tool.id)}
                  >
                    <Icon className="h-5 w-5" />
                    {tool.badge && (
                      <Badge variant="secondary" className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center">
                        {tool.badge}
                      </Badge>
                    )}
                    <span className="text-[10px] leading-none">{tool.label.split(" ")[0]}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p>{tool.label}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </aside>
      </TooltipProvider>

      {activePanel && (
        <aside className="fixed right-16 top-14 bottom-0 w-80 bg-background border-l border-border flex flex-col overflow-hidden z-40">
          {activePanel !== "transcription" && (
            <div className="p-4 border-b border-border flex items-center justify-between">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => onPanelChange(null)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">
                  {editingTools.find(t => t.id === activePanel)?.label}
                </h2>
                {activePanel === "captions" && (
                  <Badge variant="secondary" className="text-xs">1</Badge>
                )}
              </div>
            </div>
          )}

          {activePanel === "transcription" ? (
            <TranscriptionPanel />
          ) : (
            <div className="flex-1 overflow-auto p-4">
              {activePanel === "captions" && (
                <div className="border border-border rounded-lg p-6 text-center space-y-4">
                  <div className="flex justify-center">
                    <div className="w-24 h-24 relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                        <MessageSquare className="h-10 w-10 text-primary" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <Wand2 className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Generate autocaptions with AI</h3>
                    <p className="text-sm text-muted-foreground">
                      Make your videos accessible to all. Learn More
                    </p>
                  </div>
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    Try now
                  </Button>
                </div>
              )}

              {activePanel !== "captions" && activePanel !== "transcription" && (
                <div className="text-center text-muted-foreground py-8">
                  <p className="text-sm">
                    {editingTools.find(t => t.id === activePanel)?.label} controls will appear here
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>
      )}
    </>
  );
}
