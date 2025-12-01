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

          {/* Project Configuration */}
          {currentProject.config && (
            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-semibold mb-2">Project Configuration</h4>

              {currentProject.config.targetPlatform && (
                <div className="mb-2">
                  <span className="text-sm font-medium">Platform:</span>{' '}
                  <span className="text-sm capitalize">{currentProject.config.targetPlatform}</span>
                </div>
              )}

              {currentProject.config.targetDuration && (
                <div className="mb-2">
                  <span className="text-sm font-medium">Duration:</span>{' '}
                  <span className="text-sm">
                    {currentProject.config.targetDuration}s
                    ({Math.floor(currentProject.config.targetDuration / 60)}:
                    {(currentProject.config.targetDuration % 60).toString().padStart(2, '0')})
                  </span>
                </div>
              )}

              {currentProject.config.emotionalGoal && (
                <div className="mb-2">
                  <span className="text-sm font-medium">Emotional Goal:</span>{' '}
                  <span className="text-sm">{currentProject.config.emotionalGoal}</span>
                </div>
              )}

              {currentProject.config.nonNegotiables && (
                <div className="mb-2">
                  <span className="text-sm font-medium">Non-Negotiables:</span>
                  <pre className="mt-1 text-xs whitespace-pre-wrap bg-gray-50 p-2 rounded border">
                    {currentProject.config.nonNegotiables}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}