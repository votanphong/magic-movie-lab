import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AgentPanelProps {
  title: string;
}

export function AgentPanel({ title }: AgentPanelProps) {
  const [message, setMessage] = useState('');

  return (
    <div className="h-full flex flex-col border-r border-border bg-background">
      <div className="p-3 border-b border-border">
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <ScrollArea className="flex-1 p-3">
        <div className="h-full flex items-center justify-center">
          <p className="text-sm text-muted-foreground">text area</p>
        </div>
      </ScrollArea>
      <div className="p-3 border-t border-border flex gap-2">
        <input
          type="text"
          placeholder="textbox"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-border rounded bg-background"
        />
        <Button size="sm">Send</Button>
      </div>
    </div>
  );
}
