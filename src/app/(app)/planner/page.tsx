
"use client"
import { useState, useEffect } from "react"
import { db } from "@/lib/firebase/firebase"
import { collection, getDocs, addDoc, updateDoc, doc, Timestamp, query, orderBy, where, deleteDoc } from "firebase/firestore"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusCircle, Loader2, Calendar as CalendarIcon, Trash2 } from "lucide-react"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ja } from "date-fns/locale"

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Timestamp;
  dueDate: Timestamp | null;
  userId: string;
}

export default function PlannerPage() {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setIsLoading(false);
        return;
    };
    
    const fetchTasks = async () => {
      setIsLoading(true);
      try {
        const tasksCollection = collection(db, "tasks");
        const q = query(tasksCollection, where("userId", "==", user.uid), orderBy("createdAt", "desc"));
        const taskSnapshot = await getDocs(q);
        const tasksList = taskSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
        setTasks(tasksList);
      } catch (error) {
        console.error("Error fetching tasks: ", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTasks();
  }, [user]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim() || !user) return;

    try {
      const newTask = {
        text: newTaskText,
        completed: false,
        createdAt: Timestamp.now(),
        dueDate: dueDate ? Timestamp.fromDate(dueDate) : null,
        userId: user.uid
      };
      const docRef = await addDoc(collection(db, "tasks"), newTask);
      setTasks(prevTasks => [{ ...newTask, id: docRef.id }, ...prevTasks]);
      setNewTaskText("");
      setDueDate(undefined);
    } catch (error) {
      console.error("Error adding task: ", error);
    }
  };

  const toggleTaskCompletion = async (taskId: string, completed: boolean) => {
    try {
      const taskRef = doc(db, "tasks", taskId);
      await updateDoc(taskRef, { completed });
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId ? { ...task, completed } : task
        )
      );
    } catch (error) {
      console.error("Error updating task: ", error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
        await deleteDoc(doc(db, "tasks", taskId));
        setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    } catch (error) {
        console.error("Error deleting task: ", error);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.sidebar.planner}</h1>
      <Card className="shadow-strong">
        <CardHeader>
          <CardTitle>{t.planner.cardTitle}</CardTitle>
          <CardDescription>{t.planner.cardDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center h-24">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
          ) : (
            <div className="space-y-2">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center space-x-3 p-3 rounded-md transition-colors hover:bg-muted/50 border">
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.completed}
                    onCheckedChange={(checked) => toggleTaskCompletion(task.id, !!checked)}
                  />
                  <div className="flex-1">
                    <label
                      htmlFor={`task-${task.id}`}
                      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${task.completed ? 'line-through text-muted-foreground' : ''}`}
                    >
                      {task.text}
                    </label>
                     {task.dueDate && (
                        <p className="text-xs text-muted-foreground mt-1">
                            {t.planner.dueDate}: {format(task.dueDate.toDate(), 'PPP', { locale: language === 'ja' ? ja : undefined })}
                        </p>
                    )}
                  </div>
                   <Button variant="ghost" size="icon" onClick={() => handleDeleteTask(task.id)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter>
          <form onSubmit={handleAddTask} className="flex w-full flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
            <Input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder={t.planner.placeholder}
              className="flex-1"
              disabled={!user}
            />
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                    variant={"outline"}
                    className={cn(
                        "w-full sm:w-[280px] justify-start text-left font-normal",
                        !dueDate && "text-muted-foreground"
                    )}
                    disabled={!user}
                    >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, "PPP") : <span>{t.planner.pickDate}</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                    />
                </PopoverContent>
            </Popover>

            <Button type="submit" className="w-full sm:w-auto" disabled={!user}>
                <PlusCircle className="mr-2 h-4 w-4" /> {t.planner.addTask}
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  )
}
