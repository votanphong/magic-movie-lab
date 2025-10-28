interface StoredTranscript {
  segments: any[];
  fullText: string;
  language: string;
  timestamp: number;
}

const TRANSCRIPT_STORAGE_KEY = 'video_transcripts';

export const transcriptStorage = {
  save: (videoKey: string, transcript: any) => {
    const stored = JSON.parse(localStorage.getItem(TRANSCRIPT_STORAGE_KEY) || '{}');
    stored[videoKey] = {
      ...transcript,
      timestamp: Date.now()
    };
    localStorage.setItem(TRANSCRIPT_STORAGE_KEY, JSON.stringify(stored));
  },

  load: (videoKey: string): StoredTranscript | null => {
    const stored = JSON.parse(localStorage.getItem(TRANSCRIPT_STORAGE_KEY) || '{}');
    return stored[videoKey] || null;
  },

  exists: (videoKey: string): boolean => {
    const stored = JSON.parse(localStorage.getItem(TRANSCRIPT_STORAGE_KEY) || '{}');
    return !!stored[videoKey];
  },

  clear: (videoKey: string) => {
    const stored = JSON.parse(localStorage.getItem(TRANSCRIPT_STORAGE_KEY) || '{}');
    delete stored[videoKey];
    localStorage.setItem(TRANSCRIPT_STORAGE_KEY, JSON.stringify(stored));
  }
};