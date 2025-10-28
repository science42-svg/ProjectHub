import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Users, Calendar, FolderKanban, Trash2, Edit } from 'lucide-react';

interface Developer {
  id: string;
  name: string;
  email: string;
  skills: string[];
}

interface Project {
  id: string;
  name: string;
  description: string;
  scrumMasterId: string;
  scrumMasterName: string;
  developers: string[];
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  createdAt: Date;
}

export default function ProjectsPage() {
  const { user, isScrumMaster } = useAuth();
  const { addNotification } = useNotifications();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAddDevDialogOpen, setIsAddDevDialogOpen] = useState(false);

  // Form states
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDevelopers, setSelectedDevelopers] = useState<string[]>([]);

  // Developer form
  const [devName, setDevName] = useState('');
  const [devEmail, setDevEmail] = useState('');
  const [devSkills, setDevSkills] = useState('');

  useEffect(() => {
    const storedProjects = localStorage.getItem('projects');
    const storedDevelopers = localStorage.getItem('developers');
    
    if (storedProjects) {
      setProjects(JSON.parse(storedProjects).map((p: any) => ({ ...p, createdAt: new Date(p.createdAt) })));
    }
    
    if (storedDevelopers) {
      setDevelopers(JSON.parse(storedDevelopers));
    } else {
      // Initialize with mock developers
      const mockDevs = [
        { id: '1', name: 'John Developer', email: 'john@dev.com', skills: ['React', 'Node.js'] },
        { id: '2', name: 'Jane Coder', email: 'jane@dev.com', skills: ['Python', 'Django'] },
        { id: '3', name: 'Bob Builder', email: 'bob@dev.com', skills: ['Java', 'Spring'] },
      ];
      setDevelopers(mockDevs);
      localStorage.setItem('developers', JSON.stringify(mockDevs));
    }
  }, []);

  const handleCreateProject = () => {
    if (!user || !isScrumMaster) return;

    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: projectName,
      description: projectDescription,
      scrumMasterId: user.id,
      scrumMasterName: user.name,
      developers: selectedDevelopers,
      startDate,
      endDate,
      status: 'planning',
      createdAt: new Date(),
    };

    const updatedProjects = [...projects, newProject];
    setProjects(updatedProjects);
    localStorage.setItem('projects', JSON.stringify(updatedProjects));

    // Send notifications to assigned developers
    selectedDevelopers.forEach((devId) => {
      const dev = developers.find((d) => d.id === devId);
      if (dev) {
        addNotification({
          type: 'project_assigned',
          title: 'New Project Assignment',
          message: `You have been assigned to project: ${projectName}`,
          projectId: newProject.id,
        });
      }
    });

    toast({
      title: 'Success',
      description: 'Project created and developers notified',
    });

    // Reset form
    setProjectName('');
    setProjectDescription('');
    setStartDate('');
    setEndDate('');
    setSelectedDevelopers([]);
    setIsCreateDialogOpen(false);
  };

  const handleAddDeveloper = () => {
    const newDev: Developer = {
      id: Math.random().toString(36).substr(2, 9),
      name: devName,
      email: devEmail,
      skills: devSkills.split(',').map((s) => s.trim()),
    };

    const updatedDevs = [...developers, newDev];
    setDevelopers(updatedDevs);
    localStorage.setItem('developers', JSON.stringify(updatedDevs));

    toast({
      title: 'Success',
      description: 'Developer added successfully',
    });

    setDevName('');
    setDevEmail('');
    setDevSkills('');
    setIsAddDevDialogOpen(false);
  };

  const handleDeleteProject = (projectId: string) => {
    const updatedProjects = projects.filter((p) => p.id !== projectId);
    setProjects(updatedProjects);
    localStorage.setItem('projects', JSON.stringify(updatedProjects));

    toast({
      title: 'Success',
      description: 'Project deleted',
    });
  };

  const toggleDeveloperSelection = (devId: string) => {
    setSelectedDevelopers((prev) =>
      prev.includes(devId) ? prev.filter((id) => id !== devId) : [...prev, devId]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">
            {isScrumMaster ? 'Manage your projects and team' : 'View your assigned projects'}
          </p>
        </div>
        {isScrumMaster && (
          <div className="flex gap-2">
            <Dialog open={isAddDevDialogOpen} onOpenChange={setIsAddDevDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Add Developer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Developer</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="devName">Name</Label>
                    <Input
                      id="devName"
                      value={devName}
                      onChange={(e) => setDevName(e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="devEmail">Email</Label>
                    <Input
                      id="devEmail"
                      type="email"
                      value={devEmail}
                      onChange={(e) => setDevEmail(e.target.value)}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="devSkills">Skills (comma separated)</Label>
                    <Input
                      id="devSkills"
                      value={devSkills}
                      onChange={(e) => setDevSkills(e.target.value)}
                      placeholder="React, Node.js, TypeScript"
                    />
                  </div>
                  <Button onClick={handleAddDeveloper} className="w-full">
                    Add Developer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Project</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="projectName">Project Name</Label>
                    <Input
                      id="projectName"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="E-commerce Platform"
                    />
                  </div>
                  <div>
                    <Label htmlFor="projectDescription">Description</Label>
                    <Textarea
                      id="projectDescription"
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      placeholder="Describe the project goals and requirements..."
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Assign Developers</Label>
                    <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                      {developers.map((dev) => (
                        <div
                          key={dev.id}
                          className="flex items-center justify-between p-2 hover:bg-accent rounded cursor-pointer"
                          onClick={() => toggleDeveloperSelection(dev.id)}
                        >
                          <div className="flex-1">
                            <p className="font-medium text-sm">{dev.name}</p>
                            <p className="text-xs text-muted-foreground">{dev.email}</p>
                            <div className="flex gap-1 mt-1">
                              {dev.skills.map((skill) => (
                                <Badge key={skill} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedDevelopers.includes(dev.id)}
                            onChange={() => {}}
                            className="h-4 w-4"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleCreateProject} className="w-full">
                    Create Project
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Projects Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{project.name}</CardTitle>
                  <CardDescription className="mt-1">
                    by {project.scrumMasterName}
                  </CardDescription>
                </div>
                {isScrumMaster && project.scrumMasterId === user?.id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteProject(project.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {project.description}
              </p>

              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {project.startDate} - {project.endDate}
                  </span>
                </div>
                <div className="flex items-center text-sm">
                  <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {project.developers.length} developers
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Badge className={getStatusColor(project.status)}>
                  {project.status}
                </Badge>
                <FolderKanban className="h-5 w-5 text-muted-foreground" />
              </div>

              {project.developers.length > 0 && (
                <div className="pt-2 border-t">
                  <p className="text-xs font-medium mb-2">Team Members:</p>
                  <div className="flex flex-wrap gap-1">
                    {project.developers.map((devId) => {
                      const dev = developers.find((d) => d.id === devId);
                      return dev ? (
                        <Badge key={devId} variant="outline" className="text-xs">
                          {dev.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {projects.length === 0 && (
        <Card className="p-12">
          <div className="text-center">
            <FolderKanban className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">
              {isScrumMaster
                ? 'Create your first project to get started'
                : 'No projects have been assigned to you yet'}
            </p>
          </div>
        </Card>
      )}

      {/* Developers List for Scrum Master */}
      {isScrumMaster && (
        <Card>
          <CardHeader>
            <CardTitle>Developer Team</CardTitle>
            <CardDescription>Manage your development team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {developers.map((dev) => (
                <div
                  key={dev.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">{dev.name}</p>
                    <p className="text-sm text-muted-foreground">{dev.email}</p>
                    <div className="flex gap-1 mt-2">
                      {dev.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {projects.filter((p) => p.developers.includes(dev.id)).length} projects
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
