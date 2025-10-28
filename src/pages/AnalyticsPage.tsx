import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bar, Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('7days');

  const productivityData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Tasks Completed',
        data: [12, 19, 15, 25, 22, 30, 28],
        backgroundColor: 'hsl(var(--primary))',
      },
      {
        label: 'Tasks Created',
        data: [8, 15, 12, 18, 16, 22, 20],
        backgroundColor: 'hsl(220, 70%, 50%)',
      },
    ],
  };

  const teamPerformanceData = {
    labels: ['Sarah J', 'Mike C', 'Emma D', 'Alex K', 'Lisa P', 'John D'],
    datasets: [
      {
        label: 'Completed Tasks',
        data: [45, 38, 52, 41, 48, 35],
        borderColor: 'hsl(var(--primary))',
        backgroundColor: 'hsla(var(--primary), 0.1)',
        tension: 0.4,
      },
    ],
  };

  const projectStatusData = {
    labels: ['On Track', 'At Risk', 'Delayed', 'Completed'],
    datasets: [
      {
        data: [35, 20, 15, 30],
        backgroundColor: [
          'hsl(142, 76%, 36%)',
          'hsl(48, 96%, 53%)',
          'hsl(var(--destructive))',
          'hsl(220, 70%, 50%)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const timeTrackingData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Hours Logged',
        data: [42, 38, 45, 40],
        backgroundColor: 'hsl(var(--primary))',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track your team's productivity and project metrics
          </p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="90days">Last 90 days</SelectItem>
            <SelectItem value="year">This year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Completion Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">3.2 days</div>
            <p className="text-xs text-green-500 mt-1">-12% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Team Velocity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">42 pts</div>
            <p className="text-xs text-green-500 mt-1">+8% from last sprint</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">94%</div>
            <p className="text-xs text-green-500 mt-1">+3% from last period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Sprints
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">5</div>
            <p className="text-xs text-muted-foreground mt-1">Across 3 projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Productivity Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Bar data={productivityData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Line data={teamPerformanceData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <Pie data={projectStatusData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Bar data={timeTrackingData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Team Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Sarah Johnson', completed: 45, inProgress: 8, efficiency: 92 },
              { name: 'Mike Chen', completed: 38, inProgress: 6, efficiency: 88 },
              { name: 'Emma Davis', completed: 52, inProgress: 10, efficiency: 95 },
              { name: 'Alex Kumar', completed: 41, inProgress: 7, efficiency: 90 },
              { name: 'Lisa Park', completed: 48, inProgress: 9, efficiency: 93 },
              { name: 'John Doe', completed: 35, inProgress: 5, efficiency: 85 },
            ].map((member) => (
              <div key={member.name} className="flex items-center justify-between pb-4 border-b last:border-0 last:pb-0">
                <div className="flex-1">
                  <p className="font-medium">{member.name}</p>
                  <div className="flex items-center space-x-4 mt-1 text-sm text-muted-foreground">
                    <span>{member.completed} completed</span>
                    <span>{member.inProgress} in progress</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{member.efficiency}%</p>
                  <p className="text-xs text-muted-foreground">Efficiency</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
