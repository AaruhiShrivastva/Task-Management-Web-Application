"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Task } from "@/types/task";

export default function TaskStats({ tasks }: { tasks: Task[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Small delay to ensure parent dimensions are calculated
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const completedCount = tasks.filter(t => t.status === "COMPLETED").length;
  const pendingCount = tasks.length - completedCount;
  
  const data = [
    { name: "Completed", value: completedCount, color: "var(--primary)" },
    { name: "Pending", value: pendingCount, color: "var(--muted-foreground)" },
  ];

  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="premium-card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <h3 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Overview</h3>
      
      <div style={{ height: "200px", width: "100%", minWidth: "250px" }}>
        {mounted && tasks.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", border: "2px dashed var(--border)", borderRadius: "var(--radius)", color: "var(--muted-foreground)", fontSize: "0.875rem" }}>
            {mounted ? "Add tasks to see stats" : "Loading stats..."}
          </div>
        )}
      </div>
      
      <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
        <div>
          <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>{tasks.length}</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>Total Tasks</p>
        </div>
        <div>
          <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--primary)" }}>{completionRate}%</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>Completion</p>
        </div>
      </div>
    </div>
  );
}
