import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../store/store';
import { setProjects, setCurrentProject, setLoading } from '../../store/projectSlice';
import { projectService, Project, ProjectConfig } from '../../services/projectService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Plus, Video, Clock, Trash2, MoreVertical, ChevronDown, ChevronRight } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { ProjectConfigForm } from '../project/ProjectConfigForm';

export function ProjectList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projects, loading } = useSelector((state: RootState) => state.project);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectConfig, setProjectConfig] = useState<ProjectConfig>({});
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    dispatch(setLoading(true));
    try {
      const projectList = await projectService.getAllProjects();
      dispatch(setProjects(projectList));
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const createProject = async () => {
    if (!projectName.trim()) return;

    try {
      // Check if config has any values
      const hasConfig = projectConfig.targetPlatform ||
        projectConfig.targetDuration ||
        projectConfig.emotionalGoal ||
        projectConfig.nonNegotiables;

      const project = await projectService.createProject({
        name: projectName,
        description: projectDescription,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        config: hasConfig ? projectConfig : undefined,
      });
      dispatch(setProjects([project, ...projects]));
      dispatch(setCurrentProject(project));
      setProjectName('');
      setProjectDescription('');
      setProjectConfig({});
      setShowAdvanced(false);
      setShowCreateDialog(false);
      navigate('/editor');
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const openProject = (project: Project) => {
    dispatch(setCurrentProject(project));
    navigate('/editor');
  };

  const handleDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;

    try {
      await projectService.deleteProject(projectToDelete.id);
      dispatch(setProjects(projects.filter(p => p.id !== projectToDelete.id)));
      setShowDeleteDialog(false);
      setProjectToDelete(null);
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading projects...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Projects</h1>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Project name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createProject()}
              />
              <textarea
                placeholder="Project description - What is the subject of your project? What do you want to achieve?"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                className="w-full p-2 border rounded min-h-[80px] resize-none"
                rows={3}
              />

              {/* Advanced Configuration Toggle */}
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Advanced Configuration
              </button>

              {showAdvanced && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <ProjectConfigForm
                    config={projectConfig}
                    onChange={setProjectConfig}
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={createProject} disabled={!projectName.trim()}>
                  Create
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <Card key={project.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{project.name}</span>
                <div className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-gray-500" />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => handleDeleteProject(project)}
                        className="text-destructive cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  {formatDate(project.createdAt)}
                </div>
                {project.description && (
                  <p className="text-sm text-gray-700 line-clamp-2">{project.description}</p>
                )}
                <div className="flex flex-wrap gap-1">
                  {project.hasTranscript && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                      Transcript
                    </span>
                  )}
                  {project.hasVocal && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                      Vocal
                    </span>
                  )}
                  {project.hasVideoIndexer && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                      Indexed
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Button
                  className="w-full"
                  onClick={() => openProject(project)}
                >
                  Open Project
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={async () => {
                    try {
                      await projectService.testAIAnalysis(project.id);
                      alert('Test AI analysis job queued!');
                    } catch (error) {
                      console.error('Failed to trigger test:', error);
                    }
                  }}
                >
                  Test AI Analysis
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-12">
          <Video className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
          <p className="text-gray-500 mb-4">Create your first video project to get started</p>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Project
          </Button>
        </div>
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{projectToDelete?.name}"? This will permanently delete the project and all its resources including videos, transcripts, and embeddings. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}