import React from "react";
import { CheckCircle2, Circle, TrendingUp, Zap, Award } from "lucide-react";
import { Task } from "../types";

interface StatsChartProps {
  tasks: Task[];
}

export function StatsChart({ tasks }: StatsChartProps) {
  const completedCount = tasks.filter((t) => t.status === "Done!").length;
  const totalCount = tasks.length;
  const percentComplete = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Compute a simple streak based on logged completed tasks on different dates or just relative to progress
  const doneToday = tasks.filter(
    (t) => t.status === "Done!" && t.date === new Date().toISOString().split("T")[0]
  ).length;

  return (
    <div className="bg-[#1A1A1A] p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-full shadow-lg" id="stats_dashboard_widget">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-sans font-semibold text-neutral-400 text-xs uppercase tracking-wider">
            Productivity Analytics
          </span>
          <div className="flex items-center gap-1 text-emerald-400 font-sans text-xs font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full">
            <TrendingUp className="w-3 h-3" />
            <span>Active Progress</span>
          </div>
        </div>

        <div className="flex items-center gap-6 mt-4">
          {/* SVG Donut Gauge */}
          <div className="relative flex-shrink-0" id="gauge_circular_tracker">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-neutral-800"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-white transition-all duration-1000 ease-out-sine"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 38}`}
                strokeDashoffset={`${2 * Math.PI * 38 * (1 - percentComplete / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-sans font-bold text-white text-xl leading-none">
                {percentComplete}%
              </span>
              <span className="font-sans text-[10px] text-neutral-400 mt-0.5">
                Done
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-sans text-neutral-300 text-sm">Completed</span>
              </div>
              <span className="font-semibold text-white text-sm">
                {completedCount} <span className="text-neutral-500 font-normal">/ {totalCount}</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-amber-400" />
                <span className="font-sans text-neutral-300 text-sm">On Progress</span>
              </div>
              <span className="font-semibold text-white text-sm">
                {totalCount - completedCount} <span className="text-neutral-500 font-normal">left</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-400 animate-pulse" />
                <span className="font-sans text-neutral-300 text-sm">Today's Focus</span>
              </div>
              <span className="font-semibold text-white text-sm">
                {doneToday ? `${doneToday} done` : "None yet"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2 bg-white/2 p-3 rounded-xl">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          <div>
            <p className="text-xs text-white font-semibold font-sans">
              {percentComplete >= 80
                ? "Phenomenal Job!"
                : percentComplete >= 50
                ? "Over Halfway!"
                : "You Got This!"}
            </p>
            <p className="text-[10px] text-neutral-400 font-sans">
              {percentComplete === 100
                ? "All tasks checked off your list."
                : "Keep checking items to clear the board."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
