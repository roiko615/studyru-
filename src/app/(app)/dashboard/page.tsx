
"use client"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { BookOpenCheck, Clock, CheckCircle, Loader2, ListTodo, AlertTriangle } from "lucide-react"
import { db } from "@/lib/firebase/firebase"
import { collection, getDocs, query, where, Timestamp, limit, orderBy } from "firebase/firestore"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { formatDistanceToNow } from "date-fns"
import { ja } from "date-fns/locale"
import { format } from "date-fns"

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Timestamp;
  dueDate: Timestamp | null;
  userId: string;
}

interface PomodoroSession {
    duration: number;
    completedAt: Timestamp;
    userId: string;
}

export default function DashboardPage() {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0 });
  const [focusTime, setFocusTime] = useState(0);
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch tasks
        const tasksCollection = collection(db, "tasks");
        const tasksQuery = query(tasksCollection, where("userId", "==", user.uid));
        const taskSnapshot = await getDocs(tasksQuery);
        const tasksList = taskSnapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as Task));
        
        const completed = tasksList.filter(task => task.completed).length;
        const total = tasksList.length;
        setTaskStats({ completed, total });

        const upcoming = tasksList
          .filter(task => !task.completed && task.dueDate)
          .sort((a, b) => a.dueDate!.toMillis() - b.dueDate!.toMillis())
          .slice(0, 3);
        setUpcomingTasks(upcoming);
        
        // Fetch pomodoro sessions
        const pomodoroCollection = collection(db, "pomodoroSessions");
        const pomodoroQuery = query(pomodoroCollection, where("userId", "==", user.uid));
        const pomodoroSnapshot = await getDocs(pomodoroQuery);
        const totalMinutes = pomodoroSnapshot.docs
            .reduce((sum, doc) => sum + (doc.data() as PomodoroSession).duration, 0);
        setFocusTime(totalMinutes);

      } catch (error) {
        console.error("Error fetching dashboard data: ", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const completionPercentage = taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0;
  const focusHours = Math.floor(focusTime / 60);
  const focusMinutes = focusTime % 60;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.dashboard.welcome}, {user?.displayName || 'User'}!</h1>
      <p className="text-muted-foreground">{t.dashboard.description}</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-subtle">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.tasksCompleted}</CardTitle>
            <BookOpenCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : (
                <div className="text-2xl font-bold">{taskStats.completed} / {taskStats.total}</div>
            )}
            <p className="text-xs text-muted-foreground">
              {t.dashboard.taskProgress}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-subtle">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.focusTime}</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : (
                <div className="text-2xl font-bold">{focusHours}h {focusMinutes}m</div>
            )}
            <p className="text-xs text-muted-foreground">
              {t.dashboard.pomodoroSessions}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-subtle">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.taskGoal}</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
                 <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : (
                <>
                <div className="text-2xl font-bold">{completionPercentage}%</div>
                <Progress value={completionPercentage} className="mt-2 h-2" />
                </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-strong">
        <CardHeader>
          <CardTitle>{t.dashboard.upcomingDeadlines.title}</CardTitle>
          <CardDescription>{t.dashboard.upcomingDeadlines.description}</CardDescription>
        </CardHeader>
        <CardContent>
           {isLoading ? (
             <div className="flex justify-center items-center h-24">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
           ) : upcomingTasks.length > 0 ? (
            <ul className="space-y-3">
                {upcomingTasks.map(task => (
                    <li key={task.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                        <span className="flex items-center gap-2">
                            <ListTodo className="h-4 w-4 text-primary" />
                            <span>{task.text}</span>
                        </span>
                        <span className="text-sm text-muted-foreground">
                           {t.planner.dueDate}: {task.dueDate && format(task.dueDate.toDate(), 'PPP', { locale: language === 'ja' ? ja : undefined })}
                        </span>
                    </li>
                ))}
            </ul>
           ) : (
             <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                 <AlertTriangle className="h-10 w-10 mb-4" />
                <p className="font-semibold">{t.dashboard.upcomingDeadlines.noTasks.title}</p>
                <p className="text-sm">{t.dashboard.upcomingDeadlines.noTasks.description}</p>
            </div>
           )}
        </CardContent>
      </Card>
    </div>
  )
}
