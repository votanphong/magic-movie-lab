const LARGE_FILE_THRESHOLD = 300 * 1024 * 1024;

export const validateVideoFile = (file: File) => ({
  isLarge: file.size > LARGE_FILE_THRESHOLD,
  isVideo: file.type.startsWith('video/'),
  isValid: file.type.startsWith('video/'),
  size: file.size,
  type: file.type
});

export const isLargeFile = (file: File) => file.size > LARGE_FILE_THRESHOLD;

export const isVideoFile = (file: File) => file.type.startsWith('video/');
