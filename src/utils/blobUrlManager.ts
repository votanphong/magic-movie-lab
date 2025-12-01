export interface ManagedBlobUrl {
  url: string;
  revoke: () => void;
}

export const createManagedBlobUrl = (blob: Blob, onRevoke?: () => void): ManagedBlobUrl => {
  const url = URL.createObjectURL(blob);
  return {
    url,
    revoke: () => {
      URL.revokeObjectURL(url);
      onRevoke?.();
    }
  };
};

export const createBlobUrlFromFile = (file: File): string => URL.createObjectURL(file);

export const revokeBlobUrl = (url: string): void => URL.revokeObjectURL(url);
