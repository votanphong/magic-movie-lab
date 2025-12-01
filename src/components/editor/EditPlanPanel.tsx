import { useState, useEffect } from 'react';
import { useAppSelector } from '@/store/hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Video, 
  Clock, 
  Target, 
  Lightbulb,
  Plus,
  Edit3,
  Trash2,
  CheckCircle
} from 'lucide-react';

interface PlanItem {
  id: string;
  title: string;
  description: string;
  type: 'scene' | 'transition' | 'effect' | 'audio';
  duration?: number;
  completed: boolean;
  order: number;
}

export function EditPlanPanel() {
  const { currentProject } = useAppSelector((state) => state.project);
  const [planItems, setPlanItems] = useState<PlanItem[]>([]);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [selectedType, setSelectedType] = useState<PlanItem['type']>('scene');

  useEffect(() => {
    // Load existing plan items from local storage or initialize with default items
    const savedPlan = localStorage.getItem(`editPlan_${currentProject?.id}`);
    if (savedPlan) {
      setPlanItems(JSON.parse(savedPlan));
    } else {
      // Initialize with some default plan items based on project description
      const defaultItems: PlanItem[] = [
        {
          id: '1',
          title: 'Opening Scene',
          description: 'Create an engaging opening that captures attention',
          type: 'scene',
          duration: 30,
          completed: false,
          order: 1
        },
        {
          id: '2',
          title: 'Main Content',
          description: 'Present the core message or story',
          type: 'scene',
          duration: 120,
          completed: false,
          order: 2
        },
        {
          id: '3',
          title: 'Closing',
          description: 'Wrap up with a strong conclusion',
          type: 'scene',
          duration: 20,
          completed: false,
          order: 3
        }
      ];
      setPlanItems(defaultItems);
    }
  }, [currentProject?.id]);

  useEffect(() => {
    // Save plan items to local storage whenever they change
    if (currentProject?.id) {
      localStorage.setItem(`editPlan_${currentProject.id}`, JSON.stringify(planItems));
    }
  }, [planItems, currentProject?.id]);

  const addPlanItem = () => {
    if (!newItemTitle.trim()) return;

    const newItem: PlanItem = {
      id: Date.now().toString(),
      title: newItemTitle,
      description: newItemDescription,
      type: selectedType,
      completed: false,
      order: planItems.length + 1
    };

    setPlanItems([...planItems, newItem]);
    setNewItemTitle('');
    setNewItemDescription('');
  };

  const toggleItemCompletion = (id: string) => {
    setPlanItems(items =>
      items.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setPlanItems(items => items.filter(item => item.id !== id));
  };

  const getTypeIcon = (type: PlanItem['type']) => {
    switch (type) {
      case 'scene': return <Video className="h-4 w-4" />;
      case 'transition': return <Edit3 className="h-4 w-4" />;
      case 'effect': return <Lightbulb className="h-4 w-4" />;
      case 'audio': return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: PlanItem['type']) => {
    switch (type) {
      case 'scene': return 'bg-blue-100 text-blue-800';
      case 'transition': return 'bg-green-100 text-green-800';
      case 'effect': return 'bg-purple-100 text-purple-800';
      case 'audio': return 'bg-orange-100 text-orange-800';
    }
  };

  const totalDuration = planItems.reduce((sum, item) => sum + (item.duration || 0), 0);
  const completedItems = planItems.filter(item => item.completed).length;
  const progressPercentage = planItems.length > 0 ? (completedItems / planItems.length) * 100 : 0;

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Edit Plan</h2>
          <Badge variant="outline" className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            {completedItems}/{planItems.length} Complete
          </Badge>
        </div>
        
        {currentProject?.description && (
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Project Goal</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground">{currentProject.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Progress Overview */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium">{Math.round(progressPercentage)}%</p>
                  <p className="text-xs text-muted-foreground">Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">{Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, '0')}</p>
                  <p className="text-xs text-muted-foreground">Duration</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">{planItems.length}</p>
                  <p className="text-xs text-muted-foreground">Items</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Plan Items */}
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {planItems.map((item) => (
            <Card key={item.id} className={`transition-all ${item.completed ? 'opacity-75' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleItemCompletion(item.id)}
                      className={`mt-1 ${item.completed ? 'text-green-600' : 'text-gray-400'}`}
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className={`font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {item.title}
                        </h3>
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(item.type)}`}>
                          {getTypeIcon(item.type)}
                          <span className="ml-1 capitalize">{item.type}</span>
                        </Badge>
                        {item.duration && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="h-3 w-3 mr-1" />
                            {item.duration}s
                          </Badge>
                        )}
                      </div>
                      <p className={`text-sm ${item.completed ? 'line-through text-muted-foreground' : 'text-muted-foreground'}`}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteItem(item.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* Add New Item */}
      <div className="p-6 border-t border-border">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add New Plan Item
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              type="text"
              placeholder="Item title"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              className="w-full p-2 border rounded text-sm"
            />
            
            <textarea
              placeholder="Description"
              value={newItemDescription}
              onChange={(e) => setNewItemDescription(e.target.value)}
              className="w-full p-2 border rounded text-sm resize-none"
              rows={2}
            />
            
            <div className="flex gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as PlanItem['type'])}
                className="flex-1 p-2 border rounded text-sm"
              >
                <option value="scene">Scene</option>
                <option value="transition">Transition</option>
                <option value="effect">Effect</option>
                <option value="audio">Audio</option>
              </select>
              
              <Button onClick={addPlanItem} disabled={!newItemTitle.trim()} size="sm">
                Add Item
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}