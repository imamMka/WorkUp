import React from "react";
import { Calendar, Bell, Edit2, Trash2, Smartphone } from "lucide-react";
import { Task } from "../types";

interface TaskCardProps {
  key?: React.Key | null;
  task: Task;
  onUpdateStatus: (taskId: string, status: "On Progress" | "Done!") => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export function TaskCard({ task, onUpdateStatus, onEditTask, onDeleteTask }: TaskCardProps) {
  // Format the date to look human-readable (e.g., Jun 9, 2026)
  const formatTaskDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  const isDone = task.status === "Done!";

  return (
    <div
      className={`relative bg-white text-[#1A1A1A] p-6 md:p-8 rounded-[20px] shadow-[0_10px_30px_rgba(0,0,0,0.18)] border border-neutral-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 hover:shadow-[0_15px_35px_rgba(0,0,0,0.25)] hover:-translate-y-0.5 ${
        isDone ? "opacity-90 border-l-[6px] border-l-neutral-400" : "border-l-[6px] border-l-[#1A1A1A]"
      }`}
      id={`task_card_${task.id}`}
    >
      <div className="flex-1 space-y-3">
        {/* Category Label uppercase tracing from theme */}
        <span className="text-[#1A1A1A]/40 text-[10px] font-bold uppercase tracking-widest block">
          {task.remindMeWA ? "WhatsApp Reminder" : "Productivity Objective"}
        </span>

        {/* Task Title & Icons */}
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`font-sans font-bold text-lg md:text-xl tracking-tight leading-tight text-[#1A1A1A] ${
              isDone ? "line-through text-neutral-400 font-medium" : ""
            }`}
            id={`task_title_${task.id}`}
          >
            {task.title}
          </h3>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => onEditTask(task)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 transition"
              id={`edit_task_btn_${task.id}`}
              title="Edit Task"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDeleteTask(task.id)}
              className="p-1.5 rounded-lg hover:bg-rose-50 text-neutral-400 hover:text-rose-600 transition"
              id={`delete_task_btn_${task.id}`}
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Task Details / Badges */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
          <div className="flex items-center gap-1 bg-neutral-100 px-2.5 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-neutral-600" />
            <span className="font-sans font-medium">{formatTaskDate(task.date)}</span>
          </div>

          {task.remindMeWA && (
            <div className="flex items-center gap-1 bg-[#F8F9FA] text-neutral-700 px-2.5 py-1 rounded-full border border-neutral-200 font-sans font-medium">
              <Smartphone className="w-3.5 h-3.5 text-neutral-600" />
              <span>Remind WA: {task.phoneNumber} at {task.reminderTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action buttons stacked vertically styled as btn-done and btn-progress */}
      <div className="flex flex-row md:flex-col gap-2 min-w-[130px] justify-start md:justify-center md:items-end" id={`task_actions_${task.id}`}>
        <button
          onClick={() => onUpdateStatus(task.id, "Done!")}
          className={`font-sans font-semibold text-sm py-2 px-6 rounded-full transition-all text-center select-none cursor-pointer ${
            isDone
              ? "bg-[#1A1A1A] text-white font-bold shadow-sm"
              : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
          }`}
          id={`btn_task_done_${task.id}`}
        >
          Done!
        </button>

        <button
          onClick={() => onUpdateStatus(task.id, "On Progress")}
          className={`font-sans font-semibold text-sm py-2 px-6 rounded-full border transition-all text-center select-none cursor-pointer ${
            !isDone
              ? "bg-white text-[#1A1A1A] border-[#1A1A1A] font-bold shadow-sm"
              : "bg-white text-neutral-400 border-neutral-200 hover:bg-neutral-50"
          }`}
          id={`btn_task_progress_${task.id}`}
        >
          On Progress
        </button>
      </div>
    </div>
  );
}
