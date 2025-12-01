class SegmentStorageService {
  private segments = new Map<string, Blob>();
  private pendingExtractions = new Map<string, Promise<void>>();

  trackExtraction(segmentId: string, extractionPromise: Promise<void>): void {
    this.pendingExtractions.set(segmentId, extractionPromise);
    extractionPromise.finally(() => {
      this.pendingExtractions.delete(segmentId);
    });
  }

  async waitForPendingExtractions(): Promise<void> {
    if (this.pendingExtractions.size > 0) {
      console.log(`Waiting for ${this.pendingExtractions.size} pending extractions...`);
      await Promise.all(Array.from(this.pendingExtractions.values()));
      console.log('All pending extractions completed');
    }
  }

  async storeSegment(segmentId: string, blob: Blob): Promise<void> {
    this.segments.set(segmentId, blob);
    console.log(`Stored segment ${segmentId}, total: ${this.segments.size}`);
  }

  async getSegment(segmentId: string): Promise<Blob | null> {
    return this.segments.get(segmentId) || null;
  }

  async deleteSegment(segmentId: string): Promise<void> {
    const deleted = this.segments.delete(segmentId);
    if (deleted) {
      console.log(`Deleted segment ${segmentId}, remaining: ${this.segments.size}`);
    }
  }

  async getAllSegments(segmentIds: string[]): Promise<Blob[]> {
    const blobs: Blob[] = [];
    for (const id of segmentIds) {
      const blob = this.segments.get(id);
      if (blob) {
        blobs.push(blob);
      }
    }
    return blobs;
  }

  clear(): void {
    this.segments.clear();
    console.log('Cleared all segments');
  }
}

export const segmentStorage = new SegmentStorageService();
