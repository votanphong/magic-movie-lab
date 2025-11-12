import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function FeedbackSystem() {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!feedback.trim()) return;
    
    setIsSubmitting(true);
    try {
      // Submit feedback with logs
      const { logger } = await import('@/services/logger');
      const logs = await logger.exportLogs();
      
      const formData = new FormData();
      formData.append('feedback', feedback);
      formData.append('logs', logs);
      
      await fetch('/api/feedback', {
        method: 'POST',
        body: formData
      });
      
      toast({
        title: "Feedback sent",
        description: "Thank you for your feedback!",
      });
      
      setFeedback('');
      setIsOpen(false);
    } catch (error) {
      toast({
        title: "Failed to send feedback",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 rounded-full w-12 h-12 p-0"
        size="icon"
      >
        <MessageSquare className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-background border rounded-lg shadow-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold">Send Feedback</h3>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <Textarea
        placeholder="Tell us about any issues or suggestions..."
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="mb-3"
        rows={4}
      />
      
      <div className="flex gap-2">
        <Button
          onClick={handleSubmit}
          disabled={!feedback.trim() || isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Sending...' : 'Send Feedback'}
        </Button>
      </div>
    </div>
  );
}