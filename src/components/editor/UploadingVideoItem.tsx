import { Progress } from '@/components/ui/progress';

interface UploadingVideoItemProps {
  name: string;
  progress: number;
  completed?: boolean;
}

export function UploadingVideoItem({ name, progress, completed }: UploadingVideoItemProps) {
  if (completed) {
    return (
      <div className="flex items-center gap-1 px-2 py-0.5 rounded border border-green-500 bg-green-50">
        <span className="text-xs whitespace-nowrap">{name}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 px-2 py-0.5 rounded border border-blue-500 bg-blue-50">
      <span className="text-xs whitespace-nowrap">{name}</span>
      <span className="text-xs text-blue-600 font-medium">{progress}%</span>
    </div>
  );
}
