import { ScrollArea } from '@/components/ui/scroll-area';

export function TranscriptPanel() {
  return (
    <div className="h-full flex flex-col border border-border bg-background">
      <div className="p-3 border-b border-border">
        <h3 className="text-sm font-semibold">Transcripts</h3>
      </div>
      <ScrollArea className="flex-1 p-3">
        <p className="text-sm text-muted-foreground">No transcripts available</p>
      </ScrollArea>
    </div>
  );
}
