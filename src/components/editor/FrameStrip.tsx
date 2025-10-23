import { memo } from 'react';

interface FrameStripProps {
  frames: string[];
  duration: number;
}

export const FrameStrip = memo(({ frames, duration }: FrameStripProps) => {
  return (
    <div className="absolute inset-0 flex">
      {frames.map((frame, index) => (
        <div 
          key={index}
          className="flex-1 bg-cover bg-center border-r border-primary/20 last:border-r-0"
          style={{
            backgroundImage: `url(${frame})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
      ))}
    </div>
  );
});