class MemoryMonitor {
  private memoryThreshold = 0.7;
  private lastCheck = 0;
  private checkInterval = 1000;
  private isThrottling = false;

  checkMemory(): { isHealthy: boolean; usage: number; limit: number } {
    const now = Date.now();
    if (now - this.lastCheck < this.checkInterval) {
      return { isHealthy: true, usage: 0, limit: 0 };
    }
    this.lastCheck = now;

    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const used = memory.usedJSHeapSize;
      const limit = memory.jsHeapSizeLimit;
      const usage = used / limit;
      
      return {
        isHealthy: usage < this.memoryThreshold,
        usage: used,
        limit: limit
      };
    }
    return { isHealthy: true, usage: 0, limit: 0 };
  }

  async throttleIfNeeded(): Promise<void> {
    if (this.isThrottling) return;
    
    const { isHealthy, usage, limit } = this.checkMemory();
    
    if (!isHealthy) {
      this.isThrottling = true;
      const throttleTime = Math.min(1000, (usage / limit - 0.7) * 5000);
      await new Promise(resolve => setTimeout(resolve, throttleTime));
      this.isThrottling = false;
    }
  }

  forceGarbageCollection(): void {
    if ('gc' in window) {
      (window as any).gc();
    }
  }
}

export const memoryMonitor = new MemoryMonitor();