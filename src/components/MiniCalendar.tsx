import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";

interface MiniCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
}

export function MiniCalendar({ selectedDate, onSelectDate }: MiniCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Names of months
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper to adjust months
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Days in month calculation
  const getDaysInMonth = (y: number, m: number) => {
    return new Date(y, m + 1, 0).getDate();
  };

  // First day offset (0: Sunday, 1: Monday, etc.)
  const getFirstDayOfMonth = (y: number, m: number) => {
    return new Date(y, m, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyBoxes = Array.from({ length: firstDay }, (_, i) => i);

  // Formatting date helper
  const formatDateString = (day: number) => {
    const formattedMonth = String(month + 1).padStart(2, "0");
    const formattedDay = String(day).padStart(2, "0");
    return `${year}-${formattedMonth}-${formattedDay}`;
  };

  // Check if a day is today
  const isToday = (day: number) => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === month &&
      today.getFullYear() === year
    );
  };

  return (
    <div className="bg-[#1A1A1A] p-4 rounded-2xl border border-white/5 shadow-xl select-none" id="mini_calendar_container">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-emerald-400" id="calendar_icon_main" />
          <span className="font-sans font-medium text-white text-sm">
            {monthNames[month]} {year}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition"
            id="prev_month_btn"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition"
            id="next_month_btn"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-neutral-400 font-medium mb-2">
        <span>Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span>Sa</span>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {emptyBoxes.map((_, i) => (
          <div key={`empty-${i}`} className="h-7 w-7" />
        ))}
        {daysArray.map((day) => {
          const dateStr = formatDateString(day);
          const isSelected = selectedDate === dateStr;
          const today = isToday(day);

          return (
            <button
              key={day}
              onClick={() => onSelectDate(dateStr)}
              className={`h-7 w-7 text-xs font-sans rounded-full flex items-center justify-center transition-all ${
                isSelected
                  ? "bg-white text-black font-semibold scale-110 shadow-md shadow-white/10"
                  : today
                  ? "bg-emerald-500/20 text-emerald-400 font-medium border border-emerald-500/30"
                  : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
              }`}
              id={`cal_day_btn_${day}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
