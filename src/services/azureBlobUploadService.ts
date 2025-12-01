import { BlockBlobClient } from '@azure/storage-blob';

const CHUNK_SIZE = 4 * 1024 * 1024; // 4MB chunks
const MAX_CONCURRENCY = 8;
const MIN_FILE_SIZE_FOR_CHUNKING = 4 * 1024 * 1024; // 4MB

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

class AzureBlobUploadService {
  private calculateConcurrency(fileSize: number): number {
    const chunks = Math.ceil(fileSize / CHUNK_SIZE);
    return Math.min(chunks, MAX_CONCURRENCY);
  }

  async uploadLargeFile(
    file: File,
    sasUrl: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<void> {
    const blockBlobClient = new BlockBlobClient(sasUrl);
    
    try {
      const concurrency = file.size >= MIN_FILE_SIZE_FOR_CHUNKING ? this.calculateConcurrency(file.size) : 1;
      const blockSize = file.size >= MIN_FILE_SIZE_FOR_CHUNKING ? CHUNK_SIZE : undefined;
      
      await blockBlobClient.uploadData(file, {
        blockSize,
        concurrency,
        blobHTTPHeaders: { blobContentType: file.type },
        onProgress: (progressEvent) => {
          if (onProgress && progressEvent.loadedBytes) {
            onProgress({
              loaded: progressEvent.loadedBytes,
              total: file.size,
              percentage: (progressEvent.loadedBytes / file.size) * 100
            });
          }
        }
      });
    } catch (error) {
      console.error('Azure blob upload failed:', error);
      throw error;
    }
  }
}

export const azureBlobUploadService = new AzureBlobUploadService();
