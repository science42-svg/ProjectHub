import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar, MessageSquare, Paperclip } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  assignee: string;
  dueDate: string;
  comments: number;
  attachments: number;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

const initialColumns: Column[] = [
  {
    id: 'todo',
    title: 'To Do',
    tasks: [
      {
        id: '1',
        title: 'Design new landing page',
        description: 'Create mockups for the new landing page design',
        priority: 'high',
        assignee: 'Sarah J',
        dueDate: '2024-02-15',
        comments: 3,
        attachments: 2,
      },
      {
        id: '2',
        title: 'Update documentation',
        description: 'Update API documentation with new endpoints',
        priority: 'medium',
        assignee: 'Mike C',
        dueDate: '2024-02-18',
        comments: 1,
        attachments: 0,
      },
    ],
  },
  {
    id: 'inprogress',
    title: 'In Progress',
    tasks: [
      {
        id: '3',
        title: 'Implement user authentication',
        description: 'Add JWT-based authentication system',
        priority: 'high',
        assignee: 'Emma D',
        dueDate: '2024-02-12',
        comments: 5,
        attachments: 1,
      },
      {
        id: '4',
        title: 'Database optimization',
        description: 'Optimize database queries for better performance',
        priority: 'medium',
        assignee: 'Alex K',
        dueDate: '2024-02-14',
        comments: 2,
        attachments: 3,
      },
    ],
  },
  {
    id: 'review',
    title: 'Review',
    tasks: [
      {
        id: '5',
        title: 'Code review for payment module',
        description: 'Review and test payment integration',
        priority: 'high',
        assignee: 'Lisa P',
        dueDate: '2024-02-10',
        comments: 8,
        attachments: 2,
      },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    tasks: [
      {
        id: '6',
        title: 'Setup CI/CD pipeline',
        description: 'Configure automated deployment pipeline',
        priority: 'medium',
        assignee: 'John D',
        dueDate: '2024-02-08',
        comments: 4,
        attachments: 1,
      },
      {
        id: '7',
        title: 'Mobile responsive design',
        description: 'Make all pages mobile responsive',
        priority: 'low',
        assignee: 'Sarah J',
        dueDate: '2024-02-05',
        comments: 2,
        attachments: 0,
      },
    ],
  },
];

const priorityColors = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export default function KanbanPage() {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceColumn = columns.find((col) => col.id === source.droppableId);
    const destColumn = columns.find((col) => col.id === destination.droppableId);

    if (!sourceColumn || !destColumn) return;

    const sourceTasks = Array.from(sourceColumn.tasks);
    const destTasks =
      source.droppableId === destination.droppableId
        ? sourceTasks
        : Array.from(destColumn.tasks);

    const [movedTask] = sourceTasks.splice(source.index, 1);
    destTasks.splice(destination.index, 0, movedTask);

    const newColumns = columns.map((col) => {
      if (col.id === source.droppableId) {
        return { ...col, tasks: sourceTasks };
      }
      if (col.id === destination.droppableId) {
        return { ...col, tasks: destTasks };
      }
      return col;
    });

    setColumns(newColumns);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Kanban Board</h1>
        <p className="text-muted-foreground mt-1">
          Manage your tasks with drag and drop
        </p>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => (
            <div key={column.id} className="flex flex-col">
              <div className="mb-4">
                <h3 className="font-semibold text-lg flex items-center justify-between">
                  {column.title}
                  <Badge variant="secondary">{column.tasks.length}</Badge>
                </h3>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 space-y-3 p-2 rounded-lg transition-colors ${
                      snapshot.isDraggingOver ? 'bg-accent/50' : 'bg-muted/20'
                    }`}
                    style={{ minHeight: '500px' }}
                  >
                    {column.tasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`cursor-pointer hover:shadow-md transition-shadow ${
                              snapshot.isDragging ? 'shadow-lg rotate-2' : ''
                            }`}
                            onClick={() => setSelectedTask(task)}
                          >
                            <CardContent className="p-4 space-y-3">
                              <div className="space-y-2">
                                <Badge className={priorityColors[task.priority]}>
                                  {task.priority}
                                </Badge>
                                <h4 className="font-semibold text-sm">{task.title}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {task.description}
                                </p>
                              </div>

                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center space-x-3">
                                  <div className="flex items-center space-x-1">
                                    <MessageSquare className="h-3 w-3" />
                                    <span>{task.comments}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Paperclip className="h-3 w-3" />
                                    <span>{task.attachments}</span>
                                  </div>
                                </div>
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="text-xs">
                                    {task.assignee}
                                  </AvatarFallback>
                                </Avatar>
                              </div>

                              <div className="flex items-center text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3 mr-1" />
                                {task.dueDate}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      <Dialog open={!!selectedTask} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedTask?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">{selectedTask?.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2 text-sm">Priority</h4>
                <Badge className={selectedTask ? priorityColors[selectedTask.priority] : ''}>
                  {selectedTask?.priority}
                </Badge>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-sm">Assignee</h4>
                <div className="flex items-center space-x-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{selectedTask?.assignee}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{selectedTask?.assignee}</span>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-sm">Due Date</h4>
                <p className="text-sm text-muted-foreground">{selectedTask?.dueDate}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-sm">Activity</h4>
                <div className="flex space-x-4 text-sm text-muted-foreground">
                  <span>{selectedTask?.comments} comments</span>
                  <span>{selectedTask?.attachments} files</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
