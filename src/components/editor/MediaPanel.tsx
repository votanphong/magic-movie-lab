import { Upload, Music, Image as ImageIcon, Film, ChevronDown, ChevronLeft, MoreVertical, Plus, Copy, Trash2, Play, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef, useEffect, useState } from "react";
import { eventBus } from "@/services/eventBus";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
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
  onMediaDuplicate: (id: string) => void;
  onAddToPlayer: (id: string) => void;
}

interface MediaFile {
  id: string;
  name: string;
  url: string;
  duration?: string;
  type: 'video' | 'audio' | 'image';
}

function AddToPlayerButton({ fileId, onAddToPlayer }: { fileId: string; onAddToPlayer: (id: string) => void }) {
  const { currentVideo } = useSelector((state: RootState) => state.editor);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const isInCanvas = currentVideo?.fileName === fileId;

  const handleClick = () => {
    if (isInCanvas) {
      setShowRemoveDialog(true);
    } else {
      eventBus.emit('media:action', { action: 'add-to-player', mediaId: fileId });
    }
  };

  const handleRemoveFromCanvas = () => {
    eventBus.emit('video:remove-from-canvas', { fileId });
    setShowRemoveDialog(false);
  };

  return (
    <>
      <Button 
        variant="secondary" 
        size="icon" 
        className="h-7 w-7 bg-black/70 hover:bg-black/90"
        onClick={handleClick}
      >
        {isInCanvas ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </Button>
      
      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove video from canvas?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the video from the editor canvas but keep it in your media library.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveFromCanvas}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function MediaPanel({ isOpen, hasMedia, onClose, mediaFiles, onMediaUpload, onMediaRemove, onMediaDuplicate, onAddToPlayer }: MediaPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [durations, setDurations] = useState<Record<string, string>>({});
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);
  const { uploadProgress } = useSelector((state: RootState) => state.media);

  const handleBrowseFiles = () => {
    fileInputRef.current?.click();
  };



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onMediaUpload(files);
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };



  useEffect(() => {
    mediaFiles.forEach((file) => {
      if (file.type === 'video' && !durations[file.id]) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          const duration = Math.floor(video.duration);
          const minutes = Math.floor(duration / 60);
          const seconds = duration % 60;
          setDurations(prev => ({
            ...prev,
            [file.id]: `${minutes}:${seconds.toString().padStart(2, '0')}`
          }));
          
          // Generate thumbnail
          if (!thumbnails[file.id]) {
            video.currentTime = duration * 0.1;
            video.onseeked = () => {
              const canvas = document.createElement('canvas');
              canvas.width = 160;
              canvas.height = 90;
              const ctx = canvas.getContext('2d')!;
              ctx.drawImage(video, 0, 0, 160, 90);
              const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
              setThumbnails(prev => ({ ...prev, [file.id]: thumbnail }));
            };
          }
        };
        video.src = file.url;
      }
    });
  }, [mediaFiles, durations, thumbnails]);

  if (!isOpen) return null;

  return (
    <aside className="w-40 bg-background border-r border-border flex flex-col overflow-hidden">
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
              <div key={file.id} className="relative group">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  {file.type === 'video' ? (
                    <>
                      <img 
                        src={thumbnails[file.id] || file.url}
                        className="w-full h-full object-cover pointer-events-none"
                        alt={file.name}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="secondary" 
                          size="icon" 
                          className="h-12 w-12 rounded-full bg-white/90 hover:bg-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            eventBus.emit('media:action', { action: 'add-to-player', mediaId: file.id });
                          }}
                        >
                          <Play className="h-6 w-6 text-black ml-1" />
                        </Button>
                      </div>
                    </>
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
                  
                  {/* Duration - bottom left */}
                  {(file.type === 'video' && durations[file.id]) && (
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                      {durations[file.id]}
                    </div>
                  )}
                  
                  {/* Upload progress - bottom center */}
                  {uploadProgress[file.id]?.isUploading && (
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-600 rounded-full h-1">
                          <div 
                            className="bg-blue-500 h-1 rounded-full transition-all duration-300" 
                            style={{ width: `${uploadProgress[file.id].percentage}%` }}
                          ></div>
                        </div>
                        <span>{uploadProgress[file.id].percentage}%</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Upload complete indicator */}
                  {uploadProgress[file.id] && !uploadProgress[file.id].isUploading && uploadProgress[file.id].percentage === 100 && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded">
                      ✓ Backed up
                    </div>
                  )}
                  
                  {/* More options - top right */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="icon" className="h-7 w-7 bg-black/70 hover:bg-black/90">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover">
                        <DropdownMenuItem onClick={() => eventBus.emit('media:action', { action: 'duplicate', mediaId: file.id })} className="cursor-pointer">
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setShowDeleteDialog(file.id)} className="cursor-pointer text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  {/* Add to player - bottom right */}
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <AddToPlayerButton fileId={file.id} onAddToPlayer={onAddToPlayer} />
                  </div>
                </div>
                
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground truncate">
                    {file.name}
                  </p>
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
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={!!showDeleteDialog} onOpenChange={() => setShowDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete media permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the media file and all related resources from both local storage and cloud. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (showDeleteDialog) {
                  eventBus.emit('media:delete-permanently', { mediaId: showDeleteDialog });
                  setShowDeleteDialog(null);
                }
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </aside>
  );
}
