interface UploadProgress {
  percentage: number;
  uploaded: number;
  total: number;
}

class AzureUploadService {
  private baseUrl = 'http://localhost:5025/api';

  async uploadVideo(file: File, onProgress: (progress: UploadProgress) => void): Promise<string> {
    // Get SAS token
    const sasResponse = await fetch(`${this.baseUrl}/upload/generate-sas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name })
    });
    
    const { videoId, sasUrl } = await sasResponse.json();

    // Upload to Azure Blob Storage
    const xhr = new XMLHttpRequest();
    
    return new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          onProgress({
            percentage: Math.round((e.loaded / e.total) * 100),
            uploaded: e.loaded,
            total: e.total
          });
        }
      });

      xhr.addEventListener('load', async () => {
        if (xhr.status === 201) {
          // Get video duration
          const video = document.createElement('video');
          video.preload = 'metadata';
          video.onloadedmetadata = async () => {
            // Notify backend of completion
            await fetch(`${this.baseUrl}/upload/upload-complete`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                videoId,
                blobUri: sasUrl.split('?')[0], // Remove SAS token from URI
                size: file.size,
                duration: video.duration
              })
            });
            
            resolve(videoId);
          };
          video.src = URL.createObjectURL(file);
        } else {
          reject(new Error('Upload failed'));
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Upload failed')));

      xhr.open('PUT', sasUrl);
      xhr.setRequestHeader('x-ms-blob-type', 'BlockBlob');
      xhr.send(file);
    });
  }
}

export const azureUploadService = new AzureUploadService();