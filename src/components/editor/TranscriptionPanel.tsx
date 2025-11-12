import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Mic, Settings, Download, Undo, Redo } from 'lucide-react';
import { useTranscription } from '@/hooks/useTranscription';
import { setTranscriptionLanguage, reorderTranscriptSegments, updateVideoSegments } from '@/store/editorSlice';
import { addAction, undo, redo } from '@/store/editHistorySlice';

export function TranscriptionPanel() {
  const dispatch = useDispatch();
  const { currentVideo, transcriptionLanguage, isTranscribing, transcriptionProgress, currentTime } = useSelector(
    (state: RootState) => state.editor
  );
  const mediaFiles = useSelector((state: RootState) => state.media.files);
  const { actions, currentIndex } = useSelector((state: RootState) => state.editHistory);
  
  const [draggedSegment, setDraggedSegment] = useState<string | null>(null);
  const [sentenceOrder, setSentenceOrder] = useState<string[]>([]);
  
  const { transcribeVideo, getSupportedLanguages, currentTranscript } = useTranscription();
  
  useEffect(() => {
    if (currentTranscript?.segments && sentenceOrder.length === 0) {
      const allSentences = (currentTranscript.segments || []).flatMap((segment, segmentIndex) => {
        if (!segment?.text) return [];
        const sentences = segment.text.split(/(?<=\.\s)/).filter(s => s.trim());
        return sentences.map((sentence, sentenceIndex) => `${segmentIndex}-${sentenceIndex}`);
      });
      setSentenceOrder(allSentences);
    }
  }, [currentTranscript?.segments, sentenceOrder.length]);
  
  const hasVideoFile = mediaFiles.some(file => file.type === 'video') || currentVideo;
  


  const supportedLanguages = getSupportedLanguages();

  const handleLanguageChange = (language: string) => {
    dispatch(setTranscriptionLanguage(language));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const exportTranscript = () => {
    if (!currentTranscript?.segments) return;
    
    const content = currentTranscript.segments
      .map(segment => `[${formatTime(segment.startTime)} - ${formatTime(segment.endTime)}] ${segment.text}`)
      .join('\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transcript.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVideoReorder = async (newOrder: string[]) => {
    if (!currentVideo || !currentTranscript) return;
    
    try {
      const { videoSegmentManager } = await import('@/services/videoSegmentManager');
      const videoElement = document.querySelector('video') as HTMLVideoElement;
      
      if (videoElement) {
        videoSegmentManager.initialize(videoElement);
        videoSegmentManager.setSegments(currentTranscript.segments);
        
        const reorderedSegments = videoSegmentManager.reorderSegments(newOrder);
        const newVideoBlob = await videoSegmentManager.createPreviewVideo(reorderedSegments);
        const newVideoUrl = URL.createObjectURL(newVideoBlob);
        
        dispatch(updateVideoSegments({ videoUrl: newVideoUrl, segments: reorderedSegments }));
      }
    } catch (error) {
      console.error('Video reordering failed:', error);
    }
  };

  return (
    <div className="w-80 h-full bg-background border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Mic className="h-4 w-4" />
            Transcription
          </h3>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => dispatch(undo())} disabled={currentIndex < 0}>
              <Undo className="h-3 w-3" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => dispatch(redo())} disabled={currentIndex >= actions.length - 1}>
              <Redo className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Label className="text-xs">Language:</Label>
              <Select value={transcriptionLanguage} onValueChange={handleLanguageChange}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedLanguages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {!currentTranscript && (
              <div className="space-y-2">
                <Button
                  onClick={transcribeVideo}
                  disabled={!hasVideoFile || isTranscribing}
                  className="w-full"
                >
                  {isTranscribing ? 'Transcribing...' : 'Try now'}
                </Button>
                
                {isTranscribing && transcriptionProgress && (
                  <div className="space-y-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${transcriptionProgress.percentage}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{transcriptionProgress.currentStep}</span>
                      <span>{transcriptionProgress.percentage}% • ~{transcriptionProgress.estimatedTime}s left</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentTranscript && (
              <>
                <Separator />
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Transcript</h4>
                  <div className="flex gap-2">
                    <Badge variant="secondary">
                      {currentTranscript.language}
                    </Badge>
                    <Button size="sm" variant="outline" onClick={exportTranscript}>
                      <Download className="h-3 w-3 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label>Transcript</Label>
                  <div className="mt-2 space-y-2 max-h-96 overflow-y-auto">
                    {(() => {
                      // Create all sentences with keys
                      const allSentences = (currentTranscript.segments || []).flatMap((segment, segmentIndex) => {
                        if (!segment?.text) return [];
                        const sentences = segment.text.split(/(?<=\.\s)/).filter(s => s.trim());
                        const segmentDuration = segment.endTime - segment.startTime;
                        
                        return sentences.map((sentence, sentenceIndex) => {
                          const sentenceStart = segment.startTime + (sentenceIndex / sentences.length) * segmentDuration;
                          const sentenceEnd = segment.startTime + ((sentenceIndex + 1) / sentences.length) * segmentDuration;
                          
                          const words = sentence.trim().split(' ').map((word, i) => ({
                            word: word.replace(/[.,!?]/g, ''),
                            start: sentenceStart + (i / sentence.split(' ').length) * (sentenceEnd - sentenceStart),
                            end: sentenceStart + ((i + 1) / sentence.split(' ').length) * (sentenceEnd - sentenceStart)
                          }));
                          
                          const sentenceKey = `${segmentIndex}-${sentenceIndex}`;
                          return { key: sentenceKey, sentence, words, segmentIndex, sentenceIndex };
                        });
                      });
                      
                      // Sentence order is initialized in useEffect
                      
                      // Reorder sentences based on current order
                      const orderedSentences = sentenceOrder.length > 0 
                        ? sentenceOrder.map(key => allSentences.find(s => s.key === key)).filter(Boolean)
                        : allSentences;
                      
                      return orderedSentences.map((sentenceData) => (
                          <div
                            key={sentenceData.key}
                            draggable
                            className={`p-3 bg-muted/50 rounded cursor-move transition-all hover:bg-muted ${
                              draggedSegment === sentenceData.key ? 'opacity-50' : ''
                            }`}
                            onDragStart={() => setDraggedSegment(sentenceData.key)}
                            onDragEnd={() => setDraggedSegment(null)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedSegment && draggedSegment !== sentenceData.key) {
                                const newOrder = [...sentenceOrder];
                                const draggedIndex = newOrder.indexOf(draggedSegment);
                                const targetIndex = newOrder.indexOf(sentenceData.key);
                                
                                // Remove dragged item and insert at new position
                                newOrder.splice(draggedIndex, 1);
                                newOrder.splice(targetIndex, 0, draggedSegment);
                                
                                setSentenceOrder(newOrder);
                                dispatch(addAction({ type: 'reorder', data: { from: draggedIndex, to: targetIndex } }));
                                
                                // Reorder video segments
                                handleVideoReorder(newOrder);
                              }
                            }}
                          >
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                              <span>Sentence {sentenceData.segmentIndex + 1}.{sentenceData.sentenceIndex + 1}</span>
                              {(() => {
                                const originalSegment = currentTranscript.segments[sentenceData.segmentIndex];
                                return originalSegment.metrics && (
                                  <div className="flex gap-2">
                                    <span>{Math.round(originalSegment.metrics.speechRate)} wpm</span>
                                    {originalSegment.pauseBefore && (
                                      <span className="text-orange-500">
                                        {originalSegment.pauseBefore.type} ({originalSegment.pauseBefore.duration.toFixed(1)}s)
                                      </span>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          <div className="text-sm leading-relaxed">
                            {sentenceData.words.map((wordData, wordIndex) => {
                                const isWordActive = currentTime >= wordData.start && currentTime < wordData.end;
                                return (
                                  <span
                                    key={wordIndex}
                                    className={`transition-all ${
                                      isWordActive ? 'bg-yellow-300 text-black px-1 rounded font-medium' : 'hover:bg-gray-200 cursor-pointer'
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const video = document.querySelector('video');
                                      if (video) {
                                        video.currentTime = wordData.start;
                                      }
                                    }}
                                  >
                                    {wordData.word}
                                    {wordIndex < sentenceData.words.length - 1 ? ' ' : ''}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )
                      );
                    })()}
                  </div>
                </div>
              </>
            )}
        </div>
      </ScrollArea>
    </div>
  );
}