import { useEffect, useRef, useState } from 'react';

export const useVoiceActivityDetection = (videoElement: HTMLVideoElement | null) => {
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    if (!videoElement) return;

    const setupAudioAnalysis = async () => {
      try {
        audioContextRef.current = new AudioContext();
        const source = audioContextRef.current.createMediaElementSource(videoElement);
        analyserRef.current = audioContextRef.current.createAnalyser();
        
        analyserRef.current.fftSize = 256;
        const bufferLength = analyserRef.current.frequencyBinCount;
        dataArrayRef.current = new Uint8Array(bufferLength) as Uint8Array<ArrayBuffer>;
        
        source.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
        
        const checkVoiceActivity = () => {
          if (!analyserRef.current || !dataArrayRef.current) return;
          
          analyserRef.current.getByteFrequencyData(dataArrayRef.current);
          
          // Calculate average volume
          const average = dataArrayRef.current.reduce((sum, value) => sum + value, 0) / dataArrayRef.current.length;
          
          // Voice activity threshold
          const threshold = 20;
          setIsVoiceActive(average > threshold);
          
          requestAnimationFrame(checkVoiceActivity);
        };
        
        checkVoiceActivity();
      } catch (error) {
        console.error('Audio analysis setup failed:', error);
      }
    };

    setupAudioAnalysis();

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [videoElement]);

  return isVoiceActive;
};