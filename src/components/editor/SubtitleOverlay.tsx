import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useState, useEffect } from 'react';

interface SubtitleOverlayProps {
  currentTime: number;
  isVisible: boolean;
}

export function SubtitleOverlay({ currentTime, isVisible }: SubtitleOverlayProps) {
  const { currentVideo } = useSelector((state: RootState) => state.editor);
  const [currentSubtitle, setCurrentSubtitle] = useState<string>('');

  useEffect(() => {
    if (!currentVideo?.transcript?.segments || !isVisible) {
      setCurrentSubtitle('');
      return;
    }

    const segment = currentVideo.transcript.segments.find(
      (seg) => seg && currentTime >= seg.startTime && currentTime <= seg.endTime
    );

    setCurrentSubtitle(segment?.text || '');
  }, [currentTime, currentVideo?.transcript, isVisible]);

  if (!currentSubtitle || !isVisible) {
    return null;
  }

  return (
    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
      <div className="bg-black/80 text-white px-4 py-2 rounded-lg text-center max-w-md">
        <p className="text-sm leading-relaxed">{currentSubtitle}</p>
      </div>
    </div>
  );
}