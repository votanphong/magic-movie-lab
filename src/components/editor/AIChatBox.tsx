import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { MessageCircle, Send, X, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { eventBus } from '../../services/eventBus';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  searchResults?: SearchResult[];
}

interface SearchResult {
  text: string;
  startTime: number;
  endTime: number;
  highlightedText: string;
}

interface AIChatBoxProps {
  projectId: string;
}

export function AIChatBox({ projectId }: AIChatBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m your AI video editing assistant. Ask me to find moments in your video, like "find where they talk about the product" or "show me the introduction".',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleSearchResults = (data: { results: SearchResult[]; error?: string }) => {
      if (data.error) {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Sorry, I encountered an error while searching. Please make sure the video has been transcribed first.',
          isUser: false,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiResponse]);
      } else {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: data.results.length > 0 
            ? `I found ${data.results.length} moment${data.results.length > 1 ? 's' : ''} matching your query. Click on any timestamp to jump to that part of the video.`
            : 'I couldn\'t find any matching moments in the transcript. Try rephrasing your query or check if the video has been transcribed.',
          isUser: false,
          timestamp: new Date(),
          searchResults: data.results
        };
        setMessages(prev => [...prev, aiResponse]);
      }
      setIsLoading(false);
    };

    eventBus.on('ai:search-results', handleSearchResults);
    return () => eventBus.off('ai:search-results', handleSearchResults);
  }, []);

  const handleSendMessage = () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const query = inputText;
    setInputText('');
    setIsLoading(true);

    eventBus.emit('ai:search', { query, projectId });
  };

  const handleTimestampClick = (startTime: number) => {
    eventBus.emit('playback:action', { action: 'seek', time: startTime });
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      {isOpen ? (
        <div className="bg-background border border-border rounded-lg shadow-lg w-80 h-96 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-border">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">AI Assistant</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setIsOpen(false)}
              >
                <ChevronDown className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setIsOpen(false)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-2 rounded-lg text-sm ${
                    message.isUser
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <div>{message.text}</div>
                  {message.searchResults && message.searchResults.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {message.searchResults.map((result, idx) => (
                        <div
                          key={idx}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('segment', JSON.stringify({
                              text: result.text,
                              startTime: result.startTime,
                              endTime: result.endTime
                            }));
                          }}
                          className="bg-background border border-border rounded p-2 cursor-move hover:bg-accent transition-colors"
                          onClick={() => handleTimestampClick(result.startTime)}
                        >
                          <div className="flex items-center gap-2 text-xs font-medium mb-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(result.startTime)} - {formatTime(result.endTime)}</span>
                          </div>
                          <div className="text-xs" dangerouslySetInnerHTML={{ __html: result.highlightedText || result.text }} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-muted-foreground p-2 rounded-lg text-sm">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me anything about video editing..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="text-sm"
              />
              <Button
                size="icon"
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isLoading}
                className="h-9 w-9"
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full h-12 w-12 shadow-lg"
        >
          <MessageCircle className="w-5 h-5" />
        </Button>
      )}
    </div>
  );
}