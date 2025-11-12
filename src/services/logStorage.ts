interface LogEntry {
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  context?: string;
  data?: any;
  userAgent?: string;
  url?: string;
}

class LogStorage {
  private dbName = 'MagicMovieLabLogs';
  private storeName = 'logs';
  private maxEntries = 1000;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
          store.createIndex('timestamp', 'timestamp');
          store.createIndex('level', 'level');
        }
      };
    });
  }

  async log(level: LogEntry['level'], message: string, context?: string, data?: any): Promise<void> {
    try {
      if (!this.db || this.db.readyState !== 'open') {
        this.db = null;
        await this.init();
      }

      const entry: LogEntry = {
        timestamp: Date.now(),
        level,
        message,
        context,
        data,
        userAgent: navigator.userAgent,
        url: window.location.href
      };

      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      
      await new Promise<void>((resolve, reject) => {
        const request = store.add(entry);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      // Silently fail to avoid console spam
    }
  }

  async getLogs(limit = 100): Promise<LogEntry[]> {
    try {
      if (!this.db || this.db.readyState !== 'open') {
        await this.init();
      }

      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('timestamp');
      
      return new Promise((resolve, reject) => {
        const request = index.openCursor(null, 'prev');
        const logs: LogEntry[] = [];
        
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result;
          if (cursor && logs.length < limit) {
            logs.push(cursor.value);
            cursor.continue();
          } else {
            resolve(logs);
          }
        };
        
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      return [];
    }
  }

  async exportLogs(): Promise<Blob> {
    const logs = await this.getLogs(this.maxEntries);
    const logData = {
      exportedAt: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      logs
    };
    
    return new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' });
  }

  async uploadLogs(endpoint: string): Promise<void> {
    const logBlob = await this.exportLogs();
    const formData = new FormData();
    formData.append('logs', logBlob, `logs-${Date.now()}.json`);
    
    await fetch(endpoint, {
      method: 'POST',
      body: formData
    });
  }

  private async cleanup(): Promise<void> {
    const transaction = this.db!.transaction([this.storeName], 'readwrite');
    const store = transaction.objectStore(this.storeName);
    
    const countRequest = store.count();
    const count = await new Promise<number>((resolve) => {
      countRequest.onsuccess = () => resolve(countRequest.result);
    });
    
    if (count > this.maxEntries) {
      const index = store.index('timestamp');
      const request = index.openCursor();
      let deleted = 0;
      const toDelete = count - this.maxEntries;
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor && deleted < toDelete) {
          cursor.delete();
          deleted++;
          cursor.continue();
        }
      };
    }
  }
}

export const logStorage = new LogStorage();