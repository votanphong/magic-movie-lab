import { memo } from 'react';

interface FrameStripProps {
  frames: string[];
  duration: number;
}

export const FrameStrip = memo(({ frames, duration }: FrameStripProps) => {
  if (!frames || frames.length === 0) {
    return (
      <div className="absolute inset-0 flex">
        {Array.from({ length: Math.max(frames?.length || 0, 10) }).map((_, i) => (
          <div key={i} className="flex-1 bg-muted border-r border-primary/20 last:border-r-0" />
        ))}
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex">
      {frames.map((frame, index) => (
        <div 
          key={index}
          className="flex-1 border-r border-primary/20 last:border-r-0 overflow-hidden"
          style={{ minWidth: '1px' }}
        >
          <img 
            src={frame} 
            alt={`Frame ${index}`}
            className="w-full h-full object-cover"
            style={{ imageRendering: 'auto' }}
          />
        </div>
      ))}
    </div>
  );
});