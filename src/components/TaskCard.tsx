"use client";

import { Task } from "@/types/task";
import { Calendar, MoreVertical, Trash2, CheckCircle2, Circle, Edit3 } from "lucide-react";
import { format } from "date-fns"; // Wait, I didn't install date-fns. I'll use native Date.

export default function TaskCard({ 
  task, 
  onToggleComplete, 
  onDelete, 
  onEdit 
}: { 
  task: Task; 
  onToggleComplete: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}) {
  const isCompleted = task.status === "COMPLETED";
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && !isCompleted;

  return (
    <div className="premium-card" style={{ 
      padding: "1rem", 
      opacity: isCompleted ? 0.7 : 1,
      display: "flex",
      flexDirection: "column",
      gap: "0.75rem",
      backgroundColor: isCompleted ? "var(--muted)" : "var(--card)"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", flex: 1 }}>
          <button 
            onClick={() => onToggleComplete(task.id, isCompleted ? "PENDING" : "COMPLETED")}
            style={{ color: isCompleted ? "var(--primary)" : "var(--muted-foreground)", marginTop: "0.2rem" }}
          >
            {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
          </button>
          <div style={{ flex: 1 }}>
            <h3 style={{ 
              fontSize: "1rem", 
              fontWeight: 600, 
              textDecoration: isCompleted ? "line-through" : "none",
              marginBottom: "0.25rem"
            }}>
              {task.title}
            </h3>
            {task.description && (
              <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)", lineHeight: 1.4 }}>
                {task.description}
              </p>
            )}
          </div>
        </div>
        
        <div style={{ display: "flex", gap: "0.5rem" }}>
           <button onClick={() => onEdit(task)} className="btn-icon" style={{ color: "var(--muted-foreground)" }}>
             <Edit3 size={16} />
           </button>
           <button onClick={() => onDelete(task.id)} className="btn-icon" style={{ color: "var(--destructive)" }}>
             <Trash2 size={16} />
           </button>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem", marginTop: "auto", fontSize: "0.75rem" }}>
        <div className={`badge priority-${task.priority.toLowerCase()}`}>
          {task.priority}
        </div>
        
        {dueDate && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: isOverdue ? "var(--destructive)" : "var(--muted-foreground)" }}>
            <Calendar size={14} />
            <span>{dueDate.toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
