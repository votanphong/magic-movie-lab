import { api } from '@/lib/api';

export interface DraftPlan {
  status: string;
  strategy_summary: {
    goal_alignment: string;
    pacing: string;
    visual_style: string;
  };
  timeline_structure: TimelineSection[];
  cut_report: {
    removed_duration: string;
    major_cuts: string[];
  };
  producer_question: {
    context: string;
    question: string;
    options: string[];
  };
  draft_id: string;
  tokens_used: number;
  execution_time: number;
}

export interface TimelineSection {
  section: string;
  time_range: string;
  content: string;
  reasoning: string;
  visual_note: string;
}

export interface VideoTimeline {
  projectId: string;
  totalDuration: string;
  segments: VideoSegment[];
  strategySummary: {
    goal_alignment: string;
    pacing: string;
    visual_style: string;
  };
  producerQuestion: {
    context: string;
    question: string;
    options: string[];
  };
}

export interface VideoSegment {
  section: string;
  targetTimeRange: {
    start: number;
    end: number;
  };
  sourceTimeRange: {
    start: number;
    end: number;
  };
  content: string;
  visualNote: string;
  transcriptSegments: TranscriptSegment[];
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

export const brainService = {
  async getDraft(projectId: string): Promise<DraftPlan> {
    const response = await api.get(`/brain/${projectId}/draft`);
    return response.data;
  },

  async getVideoTimeline(projectId: string): Promise<VideoTimeline> {
    const response = await api.get(`/brain/${projectId}/video-timeline`);
    return response.data;
  }
};
