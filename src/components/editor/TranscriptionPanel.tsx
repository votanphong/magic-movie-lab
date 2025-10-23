import { useState } from 'react';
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
import { Mic, Settings, Download } from 'lucide-react';
import { useTranscription } from '@/hooks/useTranscription';
import { setTranscriptionLanguage } from '@/store/editorSlice';

export function TranscriptionPanel() {
  const dispatch = useDispatch();
  const { currentVideo, transcriptionLanguage, isTranscribing } = useSelector(
    (state: RootState) => state.editor
  );
  
  const { transcribeVideo, getSupportedLanguages, currentTranscript } = useTranscription();
  
  const [isConfigured, setIsConfigured] = useState(false);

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
    if (!currentTranscript) return;
    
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

  return (
    <div className="w-80 h-full bg-background border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold flex items-center gap-2">
          <Mic className="h-4 w-4" />
          Transcription
        </h3>
      </div>

      <ScrollArea className="flex-1 p-4">
        {!isConfigured ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Azure Speech Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Azure Speech is configured on the server. Ready to transcribe!
              </p>
              <Button 
                onClick={() => setIsConfigured(true)}
                className="w-full"
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Language</Label>
              <Select value={transcriptionLanguage} onValueChange={handleLanguageChange}>
                <SelectTrigger>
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

            <Button
              onClick={transcribeVideo}
              disabled={!currentVideo || isTranscribing}
              className="w-full"
            >
              {isTranscribing ? 'Transcribing...' : 'Generate Transcript'}
            </Button>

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
                
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {currentTranscript.segments.map((segment, index) => (
                    <div
                      key={index}
                      className="p-2 bg-muted/50 rounded text-sm cursor-pointer hover:bg-muted transition-colors"
                      onClick={() => {
                        // TODO: Seek video to this timestamp
                        console.log('Seek to:', segment.startTime);
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {formatTime(segment.startTime)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {Math.round(segment.confidence * 100)}%
                        </Badge>
                      </div>
                      <p>{segment.text}</p>
                    </div>
                  ))}
                </div>

                <Separator />
                <div>
                  <Label>Full Transcript</Label>
                  <div className="mt-2 p-3 bg-muted/50 rounded text-sm max-h-32 overflow-y-auto">
                    {currentTranscript.fullText}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}