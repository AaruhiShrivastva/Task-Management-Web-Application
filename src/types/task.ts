export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type Status = "PENDING" | "COMPLETED";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}
