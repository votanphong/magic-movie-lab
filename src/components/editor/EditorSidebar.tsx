import { Folder, Video, Layers, Type, LayoutTemplate, Sparkles, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EditorSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const sidebarTabs = [
  { id: "media", label: "Your media", icon: Folder },
  { id: "record", label: "Record & create", icon: Video },
  { id: "content", label: "Content library", icon: Layers },
  { id: "text", label: "Text", icon: Type },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "transitions", label: "Transitions", icon: Sparkles },
  { id: "brand", label: "Brand kit", icon: Briefcase },
];

export function EditorSidebar({ activeTab, onTabChange }: EditorSidebarProps) {
  return (
    <TooltipProvider>
      <aside className="w-[72px] bg-muted/30 border-r border-border flex flex-col items-center py-4 gap-2">
        {sidebarTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <Tooltip key={tab.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-12 w-12 flex flex-col gap-1 ${
                    isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  }`}
                  onClick={() => onTabChange(tab.id)}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-[10px] leading-none">{tab.label.split(" ")[0]}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{tab.label}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </aside>
    </TooltipProvider>
  );
}
