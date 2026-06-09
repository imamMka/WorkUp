import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Search,
  Filter,
  Calendar as CalendarIcon,
  Award,
  Settings as SettingsIcon,
  CheckCircle2,
  Trash2,
  Smartphone,
  ChevronRight,
  Info,
  Clock,
  Sparkles,
  Zap,
  RefreshCw,
  X,
  FileSpreadsheet
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import {
  db,
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  handleFirestoreError,
  OperationType
} from "./firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocFromServer
} from "firebase/firestore";

import { Task } from "./types";
import { Sidebar } from "./components/Sidebar";
import { MiniCalendar } from "./components/MiniCalendar";
import { StatsChart } from "./components/StatsChart";
import { TaskCard } from "./components/TaskCard";
import { TaskModal } from "./components/TaskModal";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Firestore tasks & general state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Filter States
  const [filterType, setFilterType] = useState<"All" | "Tasks" | "Complete Activity">("All");
  const [selectedCarouselDate, setSelectedCarouselDate] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(3);

  // Settings State fallbacks
  const [whatsappDefault, setWhatsappDefault] = useState("");
  const [usernameOverride, setUsernameOverride] = useState("");

  // Check connection to Firestore on initialization
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, "test", "connection"));
      } catch (error) {
        if (error instanceof Error && error.message.includes("the client is offline")) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  // Monitor Auth Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Sync / Read tasks from Firestore or Fallback Local Storage
  useEffect(() => {
    let unsubscribe = () => { };

    if (user) {
      // Setup authenticated Firestore sync
      const q = query(collection(db, "tasks"), where("userId", "==", user.uid));
      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const loadedTasks: Task[] = [];
          snapshot.forEach((doc) => {
            loadedTasks.push({ id: doc.id, ...doc.data() } as Task);
          });
          // Sort tasks from newest created first
          loadedTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setTasks(loadedTasks);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, "tasks");
        }
      );
    } else {
      // Local storage fallback for anonymous sandbox mode
      const localTasks = localStorage.getItem("local_tasks");
      if (localTasks) {
        try {
          setTasks(JSON.parse(localTasks));
        } catch (e) {
          setTasks([]);
        }
      } else {
        // Initial beautifully curated task list
        const initialTasks: Task[] = [
          {
            id: "init-1",
            title: "Build Imam's Premium Slate Styled To-Do app",
            userId: "sandbox",
            status: "Done!",
            date: new Date().toISOString().split("T")[0],
            remindMeWA: true,
            phoneNumber: "+62812345678",
            reminderTime: "09:30",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: "init-2",
            title: "Configure WhatsApp message dispatch webhook",
            userId: "sandbox",
            status: "On Progress",
            date: new Date().toISOString().split("T")[0],
            remindMeWA: true,
            phoneNumber: "+62812345678",
            reminderTime: "14:00",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: "init-3",
            title: "Finalize Google Auth & user persistence pipeline",
            userId: "sandbox",
            status: "On Progress",
            date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
            remindMeWA: false,
            phoneNumber: "",
            reminderTime: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        localStorage.setItem("local_tasks", JSON.stringify(initialTasks));
        setTasks(initialTasks);
      }
    }

    return () => unsubscribe();
  }, [user]);

  // Sync to local storage changes when in sandbox mode (non-logged)
  const saveLocalTasks = (updatedList: Task[]) => {
    if (!user) {
      localStorage.setItem("local_tasks", JSON.stringify(updatedList));
      setTasks(updatedList);
    }
  };

  // Auth triggers
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login failed: ", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setTasks([]);
    } catch (err) {
      console.error("Logout failed: ", err);
    }
  };

  // CRUD Tasks operations
  const handleCreateOrUpdateTask = async (taskData: any) => {
    const timestampStr = new Date().toISOString();

    if (taskData.id) {
      // Update action
      const taskId = taskData.id;
      const updatedFields = {
        title: taskData.title,
        date: taskData.date,
        status: taskData.status,
        remindMeWA: taskData.remindMeWA,
        phoneNumber: taskData.phoneNumber,
        reminderTime: taskData.reminderTime,
        updatedAt: timestampStr
      };

      if (user) {
        try {
          await updateDoc(doc(db, "tasks", taskId), updatedFields);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
        }
      } else {
        const updatedList = tasks.map((t) => (t.id === taskId ? { ...t, ...updatedFields } : t));
        saveLocalTasks(updatedList);
      }
    } else {
      // Create action
      const newTaskDetails = {
        title: taskData.title,
        date: taskData.date,
        status: taskData.status,
        remindMeWA: taskData.remindMeWA,
        phoneNumber: taskData.phoneNumber || whatsappDefault,
        reminderTime: taskData.reminderTime || "12:00",
        userId: user ? user.uid : "sandbox",
        createdAt: timestampStr,
        updatedAt: timestampStr
      };

      if (user) {
        try {
          await addDoc(collection(db, "tasks"), newTaskDetails);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, "tasks");
        }
      } else {
        const newLocal: Task = {
          id: `local-${Date.now()}`,
          ...newTaskDetails
        };
        const updatedList = [newLocal, ...tasks];
        saveLocalTasks(updatedList);
      }
    }

    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleUpdateStatus = async (taskId: string, status: "On Progress" | "Done!") => {
    const timestampStr = new Date().toISOString();
    if (user) {
      try {
        await updateDoc(doc(db, "tasks", taskId), { status, updatedAt: timestampStr });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
      }
    } else {
      const updatedList = tasks.map((t) => (t.id === taskId ? { ...t, status, updatedAt: timestampStr } : t));
      saveLocalTasks(updatedList);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm("Are you sure you want to remove this task?")) {
      if (user) {
        try {
          await deleteDoc(doc(db, "tasks", taskId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
        }
      } else {
        const updatedList = tasks.filter((t) => t.id !== taskId);
        saveLocalTasks(updatedList);
      }
    }
  };

  // Generate Carousel dates (Next 5 days starting from today)
  const carouselDates = useMemo(() => {
    const dates = [];
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 0; i < 5; i++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + i);

      const yyyy = targetDate.getFullYear();
      const mm = String(targetDate.getMonth() + 1).padStart(2, "0");
      const dd = String(targetDate.getDate()).padStart(2, "0");

      dates.push({
        dateStr: `${yyyy}-${mm}-${dd}`,
        dayName: daysOfWeek[targetDate.getDay()],
        dayNum: targetDate.getDate()
      });
    }
    return dates;
  }, []);

  // Filter & Search computation
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // 1. Search filter
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Tab filter mapping ("All", "Tasks" [In Progress], "Complete Activity" [Done])
      let matchesFilter = true;
      if (filterType === "Tasks") {
        matchesFilter = task.status === "On Progress";
      } else if (filterType === "Complete Activity") {
        matchesFilter = task.status === "Done!";
      }

      // 3. Carousel selected date filter
      const matchesCarouselDate = selectedCarouselDate ? task.date === selectedCarouselDate : true;

      return matchesSearch && matchesFilter && matchesCarouselDate;
    });
  }, [tasks, filterType, selectedCarouselDate, searchQuery]);

  // Handle See More logic
  const tasksToShow = filteredTasks.slice(0, visibleCount);

  // Authenticated user's header name selection
  const userGreetingName = usernameOverride || user?.displayName || "Imam";

  return (
    <div className="min-h-screen bg-[#000000] bg-dot-pattern flex text-white font-sans" id="app_root_view">
      {/* Sidebar Integration */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Mainframe Content */}
      <main className="flex-1 lg:pl-72 min-h-screen flex flex-col justify-between pt-16 lg:pt-0" id="main_dashboard_body">
        {/* Container */}
        <div className="max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8 flex-1">
          {/* Header row hidden on mobile (handled by mobile menu header anyway) */}
          <div className="hidden lg:flex items-center justify-between" id="desktop_workspace_header">
            <div>
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest font-mono">
                Workspace Board
              </span>
              <h2 className="text-2xl font-sans font-extrabold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <span>Modern Productivity Lab</span>
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3 bg-[#1A1A1A] border border-white/5 py-1.5 px-3 rounded-full">
                  <img
                    src={user.photoURL || undefined}
                    className="w-6 h-6 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                    alt={userGreetingName}
                  />
                  <span className="text-xs font-semibold text-neutral-300 font-sans">
                    Synced Cloud ({userGreetingName})
                  </span>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="bg-white hover:bg-neutral-100 text-black px-4 py-2 rounded-full font-sans text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-white/5"
                >
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Use Saved Cloud Storage</span>
                </button>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* View Switching */}
            {activeTab === "home" && (
              <motion.div
                key="home-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                {/* Hero section */}
                <section className="flex flex-col  gap-6 items-stretch" id="hero_dashboard_section">
                  {/* Left Hero card with tagline and background highlights */}
                  <div className="relative bg-white text-[#1A1A1A] p-8 md:p-10 rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl border border-neutral-200">
                    {/* Decorative ambient visual background details */}
                    <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                    <div className="space-y-4 relative z-10">
                      <div className="inline-flex items-center gap-1.5 bg-neutral-900 text-emerald-400 px-3.5 py-1 rounded-full text-xs font-bold font-sans">
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>Maximized Focus</span>
                      </div>
                      <h1 className="font-sans font-extrabold text-3xl md:text-4xl text-neutral-800 tracking-tight leading-tight">
                        Maximize Your Productivity.
                      </h1>
                      <p className="font-sans text-neutral-500 text-sm md:text-base leading-relaxed max-w-md font-medium">
                        Streamline your workflow, record your custom goals, and stay reminded of tasks that matter. Integrate custom notifications to stay updated instantly.
                      </p>
                    </div>

                    <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10">
                      <button
                        onClick={() => {
                          setEditingTask(null);
                          setIsModalOpen(true);
                        }}
                        className="bg-[#1A1A1A] hover:bg-black text-white py-3 px-6 rounded-2xl font-bold font-sans text-sm transition flex items-center justify-center gap-2 shadow-lg"
                        id="hero_btn_add_task"
                      >
                        <Plus className="w-5 h-5 text-emerald-400" />
                        <span>Create Your First Task</span>
                      </button>
                      <button
                        onClick={() => {
                          if (user) {
                            handleLogout();
                          } else {
                            handleLogin();
                          }
                        }}
                        className="py-3 px-6 rounded-2xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 font-bold font-sans text-sm transition text-center"
                        id="hero_btn_secondary"
                      >
                        {user ? "Sign Out Cloud" : "Sign In with Google"}
                      </button>
                    </div>
                  </div>

                  {/* Right: Featured Card (Stats or Mini-Calendar) - We leverage full-width responsive slots */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Compact Interactive MiniCalendar */}
                    <MiniCalendar
                      selectedDate={selectedCarouselDate || new Date().toISOString().split("T")[0]}
                      onSelectDate={(formattedDate) => {
                        setSelectedCarouselDate(formattedDate);
                        setFilterType("All"); // Reset list categories
                      }}
                    />

                    {/* Compact circular stats completion widget */}
                    <StatsChart tasks={tasks} />
                  </div>
                </section>

                {/* Filter Pills Section */}
                <section className="space-y-4" id="dashboard_task_filters">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Pills selection */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full sm:w-auto scrollbar-none" id="filter_pills_container">
                      <button
                        onClick={() => {
                          setFilterType("All");
                          setSelectedCarouselDate(null);
                        }}
                        className={`font-sans text-xs font-bold py-2 px-5 rounded-full transition-all flex-shrink-0 select-none cursor-pointer ${filterType === "All" && !selectedCarouselDate
                            ? "bg-white text-black shadow-lg"
                            : "border border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent"
                          }`}
                        id="filter_pill_all"
                      >
                        All Activities
                      </button>

                      <button
                        onClick={() => {
                          setFilterType("Tasks");
                        }}
                        className={`font-sans text-xs font-bold py-2 px-5 rounded-full transition-all flex-shrink-0 select-none cursor-pointer ${filterType === "Tasks"
                            ? "bg-white text-black shadow-lg"
                            : "border border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent"
                          }`}
                        id="filter_pill_tasks"
                      >
                        Tasks
                      </button>

                      <button
                        onClick={() => {
                          setFilterType("Complete Activity");
                        }}
                        className={`font-sans text-xs font-bold py-2 px-5 rounded-full transition-all flex-shrink-0 select-none cursor-pointer ${filterType === "Complete Activity"
                            ? "bg-white text-black shadow-lg"
                            : "border border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent"
                          }`}
                        id="filter_pill_completed"
                      >
                        Complete Activity
                      </button>

                      {selectedCarouselDate && (
                        <button
                          onClick={() => setSelectedCarouselDate(null)}
                          className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 font-sans text-xs font-semibold py-1.5 px-3.5 rounded-full flex items-center gap-1 flex-shrink-0 transition cursor-pointer"
                          id="clear_carousel_filter_btn"
                        >
                          <span>Date: {selectedCarouselDate}</span>
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Integrated Quick-Search Field */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search current tasks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-white/5 rounded-full pl-10 pr-4 py-2 text-xs font-sans text-white focus:outline-none focus:border-white transition-all placeholder-neutral-500"
                        id="search_filter_input"
                      />
                    </div>
                  </div>

                  {/* Weekly carousel Date selection */}
                  <div className="bg-[#121212]/30 p-4 rounded-2xl border border-white/5 space-y-3 font-sans">
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold px-1">
                      <span>Quick Calendar Selector ({carouselDates[0]?.dateStr.split("-")[0]})</span>
                      <span className="text-[10px] text-neutral-500 bg-neutral-900 border border-white/5 px-2 py-0.5 rounded-md">
                        Today : {carouselDates[0]?.dayName}, {carouselDates[0]?.dayNum}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-3" id="date_carousel_grid">
                      {carouselDates.map((item) => {
                        const isActive = selectedCarouselDate === item.dateStr;
                        return (
                          <button
                            key={item.dateStr}
                            onClick={() => {
                              setSelectedCarouselDate(item.dateStr);
                            }}
                            className={`p-3 rounded-2xl text-center border transition-all flex flex-col items-center justify-center gap-1 h-20 md:h-24 select-none cursor-pointer ${isActive
                                ? "bg-white border-transparent text-black font-extrabold scale-[1.02] shadow-xl"
                                : "bg-[#1A1A1A] border-white/10 hover:border-white/20 text-neutral-300 hover:bg-neutral-800"
                              }`}
                            id={`carousel_card_${item.dateStr}`}
                          >
                            <span className="text-[10px] font-bold tracking-widest uppercase opacity-75">
                              {item.dayName}
                            </span>
                            <span className="text-xl md:text-2xl font-black">
                              {item.dayNum}
                            </span>
                            {/* Accent Dot for active style as per theme calendar-dot */}
                            {isActive && <div className="w-1.5 h-1.5 bg-[#FF4D4D] rounded-full mt-1 animate-pulse" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* Tasks List area */}
                <section className="space-y-4" id="task_feed_list_section">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <h2 className="font-sans font-extrabold text-xl md:text-2xl text-white tracking-tight">
                        Let's check this off your list.
                      </h2>
                      <p className="text-xs text-neutral-400 font-sans mt-0.5">
                        Selected filter match: <span className="text-white font-medium">{filteredTasks.length} tasks</span>
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setEditingTask(null);
                        setIsModalOpen(true);
                      }}
                      className="bg-white hover:bg-neutral-100 text-black py-2.5 px-4 rounded-full font-bold font-sans text-xs transition flex items-center gap-1.5 shadow-md shadow-white/5"
                      id="list_btn_quick_add"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Task</span>
                    </button>
                  </div>

                  {filteredTasks.length === 0 ? (
                    <div className="p-12 text-center bg-[#1A1A1A] rounded-2xl border border-white/5 space-y-3" id="empty_list_visualizer">
                      <CheckCircle2 className="w-12 h-12 text-neutral-700 mx-auto" />
                      <p className="font-sans text-neutral-400 font-medium text-sm">
                        No active tasks fit this search or date condition.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setFilterType("All");
                          setSelectedCarouselDate(null);
                        }}
                        className="text-xs font-sans font-semibold text-emerald-400 hover:underline"
                        id="reset_app_state_inline_btn"
                      >
                        Reset All View Filters
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {tasksToShow.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onUpdateStatus={handleUpdateStatus}
                          onEditTask={(t) => {
                            setEditingTask(t);
                            setIsModalOpen(true);
                          }}
                          onDeleteTask={handleDeleteTask}
                        />
                      ))}
                    </div>
                  )}

                  {/* See more button */}
                  {filteredTasks.length > 3 && (
                    <div className="flex justify-center mt-6" id="see_more_container_footer">
                      {visibleCount < filteredTasks.length ? (
                        <button
                          onClick={() => setVisibleCount((prev) => prev + 5)}
                          className="font-sans font-bold text-xs bg-[#1A1A1A] text-white hover:bg-neutral-800 py-3 px-8 rounded-full border border-white/10 transition shadow-sm"
                          id="see_more_action_btn"
                        >
                          See More
                        </button>
                      ) : (
                        <button
                          onClick={() => setVisibleCount(3)}
                          className="font-sans font-bold text-xs bg-[#1A1A1A] text-white hover:bg-neutral-800 py-3 px-8 rounded-full border border-white/10 transition shadow-sm"
                          id="see_less_action_btn"
                        >
                          See Less
                        </button>
                      )}
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {/* Achievement Tab page */}
            {activeTab === "achievement" && (
              <motion.div
                key="achievement-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-8 bg-[#1A1A1A] rounded-2xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      <Award className="w-10 h-10" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-sans font-bold text-white tracking-tight">
                        Your Productivity Scorecard
                      </h2>
                      <p className="text-sm text-neutral-400 font-sans">
                        Earn badges by completing tasks, setting alerts, and syncing with the Google Cloud backup dashboard.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                    <div className="bg-black/40 p-5 rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                        Badge Unlocked
                      </span>
                      <h4 className="text-base font-bold text-white mt-2">First Step Checklist</h4>
                      <p className="text-xs text-neutral-400">Created or loaded your first productivity task list.</p>
                    </div>

                    <div className="bg-black/40 p-5 rounded-xl border border-white/5 space-y-2">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${tasks.some(t => t.remindMeWA)
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-neutral-800 text-neutral-500"
                        }`}>
                        {tasks.some(t => t.remindMeWA) ? "Badge Unlocked" : "Locked"}
                      </span>
                      <h4 className="text-base font-bold text-white mt-2">WhatsApp Alert Pilot</h4>
                      <p className="text-xs text-neutral-400">Activated the webhook alert mechanism in a task setup.</p>
                    </div>

                    <div className="bg-black/40 p-5 rounded-xl border border-white/5 space-y-2">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${user
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-neutral-800 text-neutral-500"
                        }`}>
                        {user ? "Badge Unlocked" : "Locked"}
                      </span>
                      <h4 className="text-base font-bold text-white mt-2">Cloud Synced</h4>
                      <p className="text-xs text-neutral-400">Authenticated safely via secure Google OAuth gateways.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Your Tasks (Dedicated Board) */}
            {activeTab === "tasks" && (
              <motion.div
                key="tasks-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-sans font-bold text-white tracking-tight">
                      Master Task Repository
                    </h2>
                    <p className="text-sm text-neutral-400 font-sans">
                      All aggregated database instances owned by your active token.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setIsModalOpen(true);
                    }}
                    className="bg-white hover:bg-neutral-100 text-black py-2.5 px-6 rounded-full font-bold font-sans text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-white/5 self-start md:self-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Task</span>
                  </button>
                </div>

                {/* Display list of all tasks unconditionally */}
                <div className="space-y-4">
                  {tasks.length === 0 ? (
                    <div className="p-12 text-center bg-[#1A1A1A] rounded-2xl border border-white/5 space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-neutral-700 mx-auto" />
                      <p className="font-sans text-neutral-400 text-sm">
                        Your repository is empty. Click Create Task to fill the board.
                      </p>
                    </div>
                  ) : (
                    tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdateStatus={handleUpdateStatus}
                        onEditTask={(t) => {
                          setEditingTask(t);
                          setIsModalOpen(true);
                        }}
                        onDeleteTask={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <motion.div
                key="settings-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-8 bg-[#1A1A1A] rounded-2xl border border-white/5 space-y-6">
                  <div>
                    <h2 className="text-2xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
                      <SettingsIcon className="w-6 h-6 text-emerald-400" />
                      <span>Workspace Configuration</span>
                    </h2>
                    <p className="text-sm text-neutral-400 font-sans mt-1">
                      Customize defaults for your user dashboard and alert notifications.
                    </p>
                  </div>

                  <div className="space-y-4 max-w-md">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-sans block">
                        Preferred Display Name
                      </label>
                      <input
                        type="text"
                        value={usernameOverride}
                        onChange={(e) => setUsernameOverride(e.target.value)}
                        placeholder="e.g. Imam"
                        className="w-full bg-[#000000] border border-white/10 rounded-xl px-4 py-3 text-white font-sans focus:outline-none focus:border-white transition-colors"
                      />
                      <p className="text-[10px] text-neutral-500 font-sans">
                        Overrides the header greeting text display (fallback: Firebase token name).
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-sans block">
                        Default WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={whatsappDefault}
                        onChange={(e) => setWhatsappDefault(e.target.value)}
                        placeholder="+62812345678"
                        className="w-full bg-[#000000] border border-white/10 rounded-xl px-4 py-3 text-white font-sans focus:outline-none focus:border-white transition-colors"
                      />
                      <p className="text-[10px] text-neutral-500 font-sans">
                        Auto-fills the WhatsApp number field during new task creation.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Beautiful Footer */}
        <footer className="py-6 border-t border-white/5 text-center text-xs text-neutral-500 font-sans">
          <span>{new Date().getFullYear()} Modern productivity workspace for </span>
          <span className="text-white font-semibold">{userGreetingName}</span>.
        </footer>
      </main>

      {/* Unified Task Modal controller for CRUD operations */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleCreateOrUpdateTask}
        editingTask={editingTask}
      />
    </div>
  );
}
