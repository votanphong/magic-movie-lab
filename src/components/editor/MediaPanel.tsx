import { Upload, Music, Image as ImageIcon, Film, ChevronDown, ChevronLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MediaPanelProps {
  isOpen: boolean;
  hasMedia: boolean;
  onClose: () => void;
  mediaFiles: MediaFile[];
  onMediaUpload: (files: FileList) => void;
  onMediaRemove: (id: string) => void;
}

interface MediaFile {
  id: string;
  name: string;
  url: string;
  duration?: string;
  type: 'video' | 'audio' | 'image';
}

export function MediaPanel({ isOpen, hasMedia, onClose, mediaFiles, onMediaUpload, onMediaRemove }: MediaPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBrowseFiles = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onMediaUpload(files);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  if (!isOpen) return null;

  return (
    <aside className="w-80 bg-background border-r border-border flex flex-col overflow-hidden">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,audio/*,image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      
      <div className="p-4 border-b border-border flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Your media</h2>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="w-full bg-primary hover:bg-primary/90">
              Import media
              <ChevronDown className="h-4 w-4 ml-auto" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-72 bg-popover">
            <DropdownMenuItem className="py-3 cursor-pointer" onClick={handleBrowseFiles}>
              <Upload className="h-4 w-4 mr-3" />
              Browse files
            </DropdownMenuItem>
            <DropdownMenuItem className="py-3 cursor-pointer">
              <div className="w-4 h-4 mr-3 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              </div>
              OneDrive
            </DropdownMenuItem>
            <DropdownMenuItem className="py-3 cursor-pointer">
              <div className="w-4 h-4 mr-3">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#4285F4"/>
                  <path d="M2 17L12 22L22 17L12 12L2 17Z" fill="#34A853"/>
                  <path d="M2 7L12 12V22L2 17V7Z" fill="#FBBC05"/>
                  <path d="M12 12L22 7V17L12 22V12Z" fill="#EA4335"/>
                </svg>
              </div>
              Google Drive
            </DropdownMenuItem>
            <DropdownMenuItem className="py-3 cursor-pointer">
              <div className="w-4 h-4 mr-3 flex items-center justify-center">
                <div className="w-3 h-3 rounded bg-blue-600"></div>
              </div>
              Dropbox
            </DropdownMenuItem>
            <DropdownMenuItem className="py-3 cursor-pointer">
              <div className="w-4 h-4 mr-3 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-green-600"></div>
              </div>
              Xbox
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {hasMedia ? (
        <div className="flex-1 overflow-auto p-4">
          <div className="space-y-3">
            {mediaFiles.map((file) => (
              <div key={file.id} className="relative group cursor-pointer">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  {file.type === 'video' ? (
                    <video 
                      src={file.url}
                      className="w-full h-full object-cover"
                      preload="metadata"
                    />
                  ) : file.type === 'image' ? (
                    <img 
                      src={file.url} 
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <Music className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                {file.duration && (
                  <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                    {file.duration}
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground truncate flex-1">
                    {file.name}
                  </p>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={() => onMediaRemove(file.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 h-full flex flex-col items-center justify-center p-6 text-center">
          <div className="mb-6 relative">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
              <div className="absolute top-2 left-2 w-12 h-12 rounded-lg bg-white shadow-md flex items-center justify-center">
                <Film className="h-6 w-6 text-orange-500" />
              </div>
              <div className="absolute top-8 right-2 w-10 h-10 rounded-lg bg-white shadow-md flex items-center justify-center">
                <Music className="h-5 w-5 text-pink-500" />
              </div>
              <div className="absolute bottom-2 left-8 w-10 h-10 rounded-lg bg-white shadow-md flex items-center justify-center">
                <ImageIcon className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </div>

          <h3 className="font-medium mb-2">Drag & drop media from your device to import</h3>
          <p className="text-sm text-muted-foreground">Videos, audio, images, GIFs</p>
        </div>
      )}
    </aside>
  );
}
