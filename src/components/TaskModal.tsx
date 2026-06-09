import React, { useState, useEffect } from "react";
import { X, Calendar, ShieldCheck, HelpCircle, Smartphone, Send, Clock, Check } from "lucide-react";
import { Task } from "../types";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Omit<Task, "id" | "userId" | "createdAt" | "updatedAt"> & { id?: string }) => void;
  editingTask: Task | null;
}

export function TaskModal({ isOpen, onClose, onSave, editingTask }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<"On Progress" | "Done!">("On Progress");
  const [remindMeWA, setRemindMeWA] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [reminderTime, setReminderTime] = useState("");

  const [simulationStatus, setSimulationStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [simulationMsg, setSimulationMsg] = useState("");

  // Initialize fields on open or edit change
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDate(editingTask.date);
      setStatus(editingTask.status);
      setRemindMeWA(editingTask.remindMeWA || false);
      setPhoneNumber(editingTask.phoneNumber || "");
      setReminderTime(editingTask.reminderTime || "");
    } else {
      setTitle("");
      // Default to today's date
      setDate(new Date().toISOString().split("T")[0]);
      setStatus("On Progress");
      setRemindMeWA(false);
      setPhoneNumber("");
      setReminderTime("12:00");
    }
    setSimulationStatus("idle");
    setSimulationMsg("");
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: editingTask?.id,
      title,
      date,
      status,
      remindMeWA,
      phoneNumber,
      reminderTime,
    });
  };

  // Simulation webhook endpoint dispatcher
  const handleTestWhatsAppWebhook = async () => {
    if (!phoneNumber.trim()) {
      alert("Please provide a WhatsApp Phone Number to test.");
      return;
    }
    setSimulationStatus("sending");
    setSimulationMsg("Preparing payload parameters...");

    const mockWebhookPayload = {
      toNumber: phoneNumber,
      message: `🔔 REMINDER: "${title}" is scheduled on ${date} at ${reminderTime}. Keep up the great work!`,
      scheduledAt: `${date}T${reminderTime}:00`,
      meta: {
        engine: "Twilio/Fonnte webhook gateway",
        client: "Imam's To-Do List WebApp",
      },
    };

    setTimeout(() => {
      setSimulationStatus("success");
      setSimulationMsg(
        `Payload successfully dispatched to webhook! Payload: ${JSON.stringify(
          mockWebhookPayload,
          null,
          2
        )}`
      );
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div
        className="bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]"
        id="task_modal_window"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5 bg-[#121212]">
          <h2 className="font-sans font-bold text-lg md:text-xl text-white">
            {editingTask ? "Modify Your Task" : "Create A New Task"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
            id="modal_close_button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form Scroll container */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Task Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-sans block">
              Task Heading / Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Code the WhatsApp webhook integration"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 text-white font-sans placeholder-neutral-500 focus:outline-none focus:border-white transition-colors"
              id="model_title_input"
            />
          </div>

          {/* Grid for Date & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Task Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-sans flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span>Target Date *</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 text-white font-sans focus:outline-none focus:border-white transition-colors"
                id="modal_date_input"
              />
            </div>

            {/* Task Status */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-sans block">
                Current Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "On Progress" | "Done!")}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 text-white font-sans focus:outline-none focus:border-white transition-colors"
                id="modal_status_select"
              >
                <option value="On Progress" className="bg-neutral-900 text-amber-400">On Progress</option>
                <option value="Done!" className="bg-neutral-900 text-emerald-400">Done!</option>
              </select>
            </div>
          </div>

          <div className="p-0 px-1 border-t border-white/5 my-2" />

          {/* WhatsApp Reminder Section */}
          <div className="bg-[#121212] p-4 rounded-xl border border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-sans font-bold text-white text-sm flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Remind Me via WhatsApp</span>
                </span>
                <p className="text-[10px] text-neutral-400 font-sans">
                  Capture alert variables to trigger backend notification service
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={remindMeWA}
                  onChange={(e) => setRemindMeWA(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            {remindMeWA && (
              <div className="space-y-4 pt-1 transition-all duration-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone number */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans block">
                      WA Phone Number (intl)
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +62812345678"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-sm placeholder-neutral-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      id="modal_wa_phone"
                    />
                  </div>

                  {/* Reminder Time */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 font-sans block">
                      Reminder Time
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-white font-sans text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                        id="modal_wa_time"
                      />
                    </div>
                  </div>
                </div>

                {/* Simulation button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleTestWhatsAppWebhook}
                    className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-2 px-4 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-2 transition border border-emerald-500/20"
                    id="simulate_webhook_btn"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Test Send WhatsApp Webhook Trigger</span>
                  </button>
                </div>

                {/* Simulation Output message */}
                {simulationStatus !== "idle" && (
                  <div
                    className={`p-3 rounded-xl text-xs font-mono border ${
                      simulationStatus === "sending"
                        ? "bg-neutral-900 border-yellow-500/20 text-yellow-400"
                        : simulationStatus === "success"
                        ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-300"
                        : "bg-red-950/20 border-red-500/20 text-red-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 font-sans font-bold">
                      {simulationStatus === "sending" && <Clock className="w-3.5 h-3.5 animate-spin" />}
                      {simulationStatus === "success" && <Check className="w-3.5 h-3.5" />}
                      <span>WhatsApp API Webhook Status</span>
                    </div>
                    <pre className="whitespace-pre-wrap overflow-x-auto max-h-[140px] text-[10px] bg-black/40 p-2 rounded">
                      {simulationMsg}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer buttons */}
        <div className="p-5 border-t border-white/5 bg-[#121212] flex gap-3 justify-end items-center">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 rounded-xl border border-white/10 hover:bg-neutral-800 text-white font-sans text-sm font-semibold transition"
            id="cancel_modal_btn"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="py-2.5 px-6 rounded-xl bg-white text-black font-sans text-sm font-bold shadow-md hover:bg-neutral-100 transition"
            id="save_modal_btn"
          >
            {editingTask ? "Save Edits" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
