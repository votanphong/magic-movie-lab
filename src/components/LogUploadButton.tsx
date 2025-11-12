import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Download } from 'lucide-react';
import { logger } from '@/services/logger';
import { useToast } from '@/hooks/use-toast';

export function LogUploadButton() {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleUpload = async () => {
    setIsUploading(true);
    try {
      await logger.uploadLogs();
      toast({
        title: "Logs uploaded",
        description: "Debug logs have been sent for analysis.",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload logs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const logBlob = await logger.exportLogs();
      const url = URL.createObjectURL(logBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `magic-movie-lab-logs-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast({
        title: "Logs downloaded",
        description: "Debug logs have been saved to your device.",
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download logs. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownload}
        className="flex items-center gap-2"
      >
        <Download className="h-4 w-4" />
        Download Logs
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleUpload}
        disabled={isUploading}
        className="flex items-center gap-2"
      >
        <Upload className="h-4 w-4" />
        {isUploading ? 'Uploading...' : 'Upload Logs'}
      </Button>
    </div>
  );
}