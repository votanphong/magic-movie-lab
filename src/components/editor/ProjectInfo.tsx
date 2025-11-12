import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

export function ProjectInfo() {
  const { currentProject } = useSelector((state: RootState) => state.project);

  if (!currentProject) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <p className="text-muted-foreground">No project selected</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-lg">{currentProject.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Project ID: {currentProject.id}
          </p>
          <p className="text-sm text-muted-foreground">
            Created: {new Date(currentProject.createdAt).toLocaleDateString()}
          </p>
          <div className="flex flex-wrap gap-1">
            {currentProject.hasTranscript && (
              <Badge variant="secondary">Transcript</Badge>
            )}
            {currentProject.hasVocal && (
              <Badge variant="secondary">Vocal</Badge>
            )}
            {currentProject.hasVideoIndexer && (
              <Badge variant="secondary">Indexed</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}