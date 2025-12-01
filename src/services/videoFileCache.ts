class VideoFileCache {
  private files = new Map<string, File>();
  private fileHandles = new Map<string, any>();

  async storeFile(videoId: string, file: File): Promise<void> {
    this.files.set(videoId, file);
    
    if ('showOpenFilePicker' in window) {
      try {
        const handle = await this.getFileHandle(file);
        if (handle) {
          this.fileHandles.set(videoId, handle);
        }
      } catch (e) {
        // File System Access API not available or permission denied
      }
    }
  }

  private async getFileHandle(file: File): Promise<any> {
    if ((file as any).handle) {
      return (file as any).handle;
    }
    return null;
  }

  async getFile(videoId: string): Promise<File | undefined> {
    let file = this.files.get(videoId);
    
    if (!file && this.fileHandles.has(videoId)) {
      try {
        const handle = this.fileHandles.get(videoId);
        file = await handle.getFile();
        this.files.set(videoId, file);
      } catch (e) {
        console.error('Failed to retrieve file from handle:', e);
      }
    }
    
    return file;
  }

  deleteFile(videoId: string): void {
    this.files.delete(videoId);
    this.fileHandles.delete(videoId);
  }

  clear(): void {
    this.files.clear();
    this.fileHandles.clear();
  }
}

export const videoFileCache = new VideoFileCache();
