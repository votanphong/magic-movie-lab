import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Clock, Loader2, Play, Scissors, MessageSquare } from 'lucide-react';
import { setPreviewGenerating, triggerDraftPreview, loadDraft } from '@/store/draftSlice';
import { eventBus } from '@/services/eventBus';
import { videoProcessingService } from '@/services/videoProcessingService';
import { brainService } from '@/services/brainService';

export function EditPlanPanel() {
  const dispatch = useAppDispatch();
  const { currentProject } = useAppSelector((state) => state.project);
  const { importedVideos, selectedVideoId } = useAppSelector((state) => state.editor);
  const { draft, loading, previewGenerating, previewProgress, previewStatus, previewUrl } = useAppSelector((state) => state.draft);

  useEffect(() => {
    if (currentProject?.id && draft) {
      startPreviewGeneration();
    }
  }, [draft, currentProject?.id]);

  const handleTestDraft = () => {
    if (!currentProject?.id) return;
    dispatch(triggerDraftPreview(currentProject.id) as any);
    dispatch(loadDraft(currentProject.id) as any);
  };

  const startPreviewGeneration = async () => {
    if (!currentProject?.id || !selectedVideoId || previewUrl) return;
    
    const selectedVideo = importedVideos.find(v => v.id === selectedVideoId);
    if (!selectedVideo) return;

    try {
      dispatch(setPreviewGenerating(true));
      const timeline = await brainService.getVideoTimeline(currentProject.id);
      videoProcessingService.generateDraftPreview(currentProject.id, selectedVideo.url, timeline);
    } catch (error) {
      console.error('Error starting preview generation:', error);
      dispatch(setPreviewGenerating(false));
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col border border-border bg-background">
        <div className="p-3 border-b border-border">
          <h3 className="text-sm font-semibold">Edit Plan</h3>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="h-full flex flex-col border border-border bg-background">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold">Edit Plan</h3>
          <Button onClick={handleTestDraft} size="sm" variant="outline" className="text-xs">
            Test Draft
          </Button>
        </div>
        <div className="flex-1 flex items-center justify-center p-3">
          <p className="text-sm text-muted-foreground">No draft plan yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col border border-border bg-background">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-semibold">Edit Plan</h3>
        <div className="flex items-center gap-2">
          <Button onClick={handleTestDraft} size="sm" variant="outline" className="text-xs">
            Test Draft
          </Button>
          <Badge variant="secondary" className="text-xs">{draft.status}</Badge>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          {/* Strategy Summary */}
          <Card>
            <CardContent className="p-3 space-y-2">
              <p className="text-xs font-semibold">Strategy</p>
              <p className="text-xs text-muted-foreground break-words">{draft.strategy_summary.goal_alignment}</p>
            </CardContent>
          </Card>

          {/* Timeline */}
          {draft.timeline_structure.map((section, index) => (
            <Card key={index}>
              <CardContent className="p-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold break-words flex-1">{section.section}</p>
                  <Badge variant="outline" className="text-xs whitespace-nowrap">{section.time_range.split('(')[0].trim()}</Badge>
                </div>
                <p className="text-xs text-muted-foreground break-words">{section.content}</p>
              </CardContent>
            </Card>
          ))}

          {/* Cut Report */}
          <Card>
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Scissors className="h-3 w-3 flex-shrink-0" />
                <p className="text-xs font-semibold">Cuts</p>
              </div>
              <p className="text-xs text-muted-foreground break-words">{draft.cut_report.removed_duration}</p>
            </CardContent>
          </Card>

          {/* Producer Question */}
          <Card className="border-amber-500">
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-3 w-3 flex-shrink-0" />
                <p className="text-xs font-semibold">Question</p>
              </div>
              <p className="text-xs text-muted-foreground break-words">{draft.producer_question.question}</p>
              {draft.producer_question.options.map((option, i) => (
                <Button key={i} variant="outline" size="sm" className="w-full text-xs justify-start break-words whitespace-normal h-auto py-2">
                  {option}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Preview Progress */}
          {previewGenerating && !previewUrl && (
            <Card>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <p className="text-xs">{previewStatus}</p>
                </div>
                <Progress value={previewProgress} />
              </CardContent>
            </Card>
          )}

          {/* Preview Video */}
          {previewUrl && (
            <Card>
              <CardContent className="p-3 space-y-2">
                <video controls autoPlay className="w-full rounded" src={previewUrl} />
                <Button asChild size="sm" className="w-full">
                  <a href={previewUrl} download="preview.mp4">Download</a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
