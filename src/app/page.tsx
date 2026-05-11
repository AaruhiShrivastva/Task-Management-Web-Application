"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import TaskList from "@/components/TaskList";
import TaskModal from "@/components/TaskModal";
import TaskStats from "@/components/TaskStats";
import { Task, Priority } from "@/types/task";
import { Plus, Search, Filter } from "lucide-react";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "COMPLETED">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "ALL">("ALL");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchTasks();
    }
  }, [status]);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (Array.isArray(data)) {
        setTasks(data);
        
        // Simple notification for overdue tasks
        const overdueCount = data.filter(t => 
          t.status === "PENDING" && 
          t.dueDate && 
          new Date(t.dueDate) < new Date()
        ).length;
        
        if (overdueCount > 0) {
          console.log(`You have ${overdueCount} overdue tasks!`);
          // Note: In a real app, I'd use a toast library here.
        }
      }
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                             task.description?.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || task.status === statusFilter;
        const matchesPriority = priorityFilter === "ALL" || task.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => a.order - b.order);
  }, [tasks, search, statusFilter, priorityFilter]);

  const handleCreateOrUpdate = async (data: Partial<Task>) => {
    const url = editingTask ? `/api/tasks/${editingTask.id}` : "/api/tasks";
    const method = editingTask ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      fetchTasks();
    }
  };

  const handleToggleComplete = async (id: string, newStatus: string) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus as any } : t));
    
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    
    // Optimistic update
    setTasks(prev => prev.filter(t => t.id !== id));
    
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  };

  const handleReorder = async (reorderedTasks: Task[]) => {
    setTasks(reorderedTasks);
    
    await fetch("/api/tasks/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tasks: reorderedTasks.map(t => ({ id: t.id, order: t.order }))
      }),
    });
  };

  if (status === "loading" || loading) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>Loading...</div>;
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)" }}>
      <Navbar />
      
      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div className="dashboard-grid">
          
          {/* Main Task Section */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Your Tasks</h2>
                <button 
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
                  className="btn btn-primary"
                >
                  <Plus size={20} />
                  Add Task
                </button>
              </div>

              {/* Filters & Search */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
                <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
                  <Search size={18} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
                  <input 
                    type="text" 
                    placeholder="Search tasks..." 
                    className="btn btn-outline" 
                    style={{ paddingLeft: "2.5rem", width: "100%", textAlign: "left", cursor: "text" }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                
                <select 
                  className="btn btn-outline" 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                >
                  <option value="ALL">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                
                <select 
                  className="btn btn-outline"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as any)}
                >
                  <option value="ALL">All Priority</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>

            <TaskList 
              tasks={filteredTasks} 
              onReorder={handleReorder}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
              onEdit={(task) => { setEditingTask(task); setIsModalOpen(true); }}
            />
            
            {filteredTasks.length === 0 && !loading && (
              <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--muted-foreground)" }}>
                <p>No tasks found. Try adjusting your filters or add a new task.</p>
              </div>
            )}
          </div>

          {/* Sidebar Section */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <TaskStats tasks={tasks} />
            
            <div className="premium-card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
               <h3 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Quick Filters</h3>
               <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                 <button onClick={() => {setStatusFilter("PENDING"); setPriorityFilter("HIGH");}} className="btn btn-outline" style={{ fontSize: "0.75rem" }}>High Priority Pending</button>
                 <button onClick={() => setStatusFilter("COMPLETED")} className="btn btn-outline" style={{ fontSize: "0.75rem" }}>Recently Completed</button>
                 <button onClick={() => {setStatusFilter("ALL"); setPriorityFilter("ALL"); setSearch("");}} className="btn btn-outline" style={{ fontSize: "0.75rem" }}>Clear All</button>
               </div>
            </div>
          </div>

        </div>
      </main>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateOrUpdate}
        initialTask={editingTask}
      />
    </div>
  );
}
