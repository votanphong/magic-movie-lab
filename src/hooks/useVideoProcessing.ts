import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { VideoProcessingStatus } from '../store/videoProcessingSlice';

export const useVideoProcessing = () => {
  const { videos, isWorkerActive } = useSelector((state: RootState) => state.videoProcessing);
  
  const getVideoStatus = (videoId: string): VideoProcessingStatus | undefined => {
    return videos[videoId];
  };
  
  const isVideoProcessing = (videoId: string): boolean => {
    const status = videos[videoId];
    return status ? (
      status.transcriptStatus === 'processing' || 
      status.embeddingStatus === 'processing'
    ) : false;
  };
  
  const isVideoCompleted = (videoId: string): boolean => {
    const status = videos[videoId];
    return status ? (
      status.transcriptStatus === 'completed' && 
      status.embeddingStatus === 'completed'
    ) : false;
  };
  
  const getProcessingVideos = (): VideoProcessingStatus[] => {
    return Object.values(videos).filter(video => 
      video.transcriptStatus === 'processing' || 
      video.embeddingStatus === 'processing'
    );
  };
  
  return {
    videos,
    isWorkerActive,
    getVideoStatus,
    isVideoProcessing,
    isVideoCompleted,
    getProcessingVideos,
  };
};