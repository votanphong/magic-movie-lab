import { VideoPlayer } from './VideoPlayer';

interface EditorCanvasProps {
  hasMedia: boolean;
  videoType?: 'source' | 'working';
}

export function EditorCanvas({ hasMedia, videoType = 'source' }: EditorCanvasProps) {
  return (
    <div className="flex-1 flex flex-col bg-muted/20 overflow-hidden min-w-0">
      <div className="flex-1 flex items-center justify-center px-4 py-4 overflow-hidden relative">
        <div className="relative flex-shrink-0 w-full max-w-2xl" style={{ aspectRatio: '16/9' }}>

          <div className="absolute inset-0 bg-black rounded-lg shadow-2xl group">
            {/* Video player */}
            <div className="absolute inset-0">
              <VideoPlayer videoType={videoType} />
            </div>


          </div>
        </div>
      </div>
    </div>
  );
}
