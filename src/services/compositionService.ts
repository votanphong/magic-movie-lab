export interface CompositionSegment {
  id: string;
  sourceVideoUrl: string;
  startTime: number;
  endTime: number;
  transcriptText: string;
}

export interface VideoComposition {
  version: number;
  timestamp: number;
  segments: CompositionSegment[];
}

export interface CompositionHistory {
  projectId?: string;
  versions: VideoComposition[];
  currentVersion: number;
}

class CompositionService {
  private compositions: VideoComposition[] = [];
  private currentVersion = 0;
  private projectId?: string;

  createComposition(segments: CompositionSegment[]): VideoComposition {
    this.currentVersion++;
    const composition: VideoComposition = {
      version: this.currentVersion,
      timestamp: Date.now(),
      segments
    };
    this.compositions.push(composition);
    return composition;
  }

  getCurrentComposition(): VideoComposition | null {
    return this.compositions[this.compositions.length - 1] || null;
  }

  getPreviousComposition(): VideoComposition | null {
    if (this.compositions.length > 1) {
      return this.compositions[this.compositions.length - 2];
    }
    return null;
  }

  undo(): VideoComposition | null {
    if (this.compositions.length > 1) {
      this.compositions.pop();
      return this.getCurrentComposition();
    }
    return null;
  }

  getHistory(): VideoComposition[] {
    return [...this.compositions];
  }

  clear(): void {
    this.compositions = [];
    this.currentVersion = 0;
  }

  exportToJSON(): string {
    const history: CompositionHistory = {
      projectId: this.projectId,
      versions: this.compositions,
      currentVersion: this.currentVersion
    };
    return JSON.stringify(history, null, 2);
  }

  importFromJSON(json: string): CompositionHistory | null {
    try {
      const history = JSON.parse(json) as CompositionHistory;
      this.compositions = history.versions;
      this.currentVersion = history.currentVersion;
      this.projectId = history.projectId;
      return history;
    } catch (error) {
      console.error('Failed to import composition:', error);
      return null;
    }
  }

  setProjectId(projectId: string): void {
    this.projectId = projectId;
  }
}

export const compositionService = new CompositionService();
