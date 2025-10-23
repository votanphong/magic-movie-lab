import { Undo2, Redo2, Wand2, Bell, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function EditorHeader() {
  return (
    <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-background">
      <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
        <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-purple-700 rounded flex items-center justify-center">
          <span className="text-white font-bold text-sm">V</span>
        </div>
        <span className="text-sm font-medium">VideoAI</span>
      </Link>

      <div className="flex items-center gap-2 px-4">
        <input
          type="text"
          defaultValue="Untitled video"
          className="bg-transparent border-0 focus:outline-none text-sm font-medium px-2 py-1 hover:bg-muted rounded"
        />
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Wand2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <span className="text-sm">Size</span>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover">
            <DropdownMenuItem>16:9 (1920x1080)</DropdownMenuItem>
            <DropdownMenuItem>9:16 (1080x1920)</DropdownMenuItem>
            <DropdownMenuItem>1:1 (1080x1080)</DropdownMenuItem>
            <DropdownMenuItem>4:5 (1080x1350)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="sm" className="gap-1">
          <span className="text-sm">Upgrade</span>
        </Button>

        <Button variant="default" size="sm">
          Export
        </Button>

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bell className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="icon" className="h-8 w-8">
          <span className="text-sm">?</span>
        </Button>

        <Avatar className="h-8 w-8">
          <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=User" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
