import React from "react";
import { Home, Award, CheckSquare, Settings, LogOut, LogIn, Menu, X, Bell } from "lucide-react";
import { User } from "firebase/auth";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function Sidebar({
  activeTab,
  setActiveTab,
  user,
  onLogin,
  onLogout,
  isOpen,
  setIsOpen,
}: SidebarProps) {
  // Navigation menu items
  const menuItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "achievement", label: "Achievement", icon: Award },
    { id: "tasks", label: "Your Tasks", icon: CheckSquare },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const displayName = user?.displayName || "Guys";
  const userPhoto = user?.photoURL || "https://unsplash.com/photos/silhouette-of-man-illustration-2LowviVHZ-E";

  return (
    <>
      {/* Mobile Header overlay */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#F8F9FA] border-b border-neutral-200 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-3">
          <img
            src={userPhoto}
            alt="User profile pointer"
            className="w-10 h-10 rounded-full border border-neutral-300 object-cover"
            id="mobile_user_photo"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="font-sans font-semibold text-neutral-800 text-sm leading-tight">
              Welcome back,
            </h1>
            <p className="font-sans font-medium text-neutral-500 text-xs">
              {displayName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-700 transition"
            id="mobile_sidebar_toggle"
            aria-label="Toggle Sidebar"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-[#F8F9FA] z-50 transform lg:transform-none transition-transform duration-300 ease-in-out border-r border-neutral-200/80 flex flex-col justify-between ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        id="side_navigation_bar"
      >
        <div className="flex flex-col p-6 flex-1">
          {/* Close button for mobile inside sidebar */}
          <div className="lg:hidden flex justify-end mb-4">
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-stone-200 text-neutral-600 transition"
              id="sidebar_close_btn_mobile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Welcome Header */}
          <div className="mb-10 px-2" id="sidebar_user_header">
            <h2 className="text-xs uppercase tracking-widest text-neutral-400 font-extrabold mb-1 font-sans">
              PROFILE
            </h2>
            <p className="text-xl font-extrabold text-[#1A1A1A] leading-tight">
              Welcome Back, <span className="text-neutral-900 block truncate font-black mt-1">{displayName}!</span>
            </p>
          </div>

          {/* Menu section */}
          <div className="flex-1">
            <p className="font-sans text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-4 px-2">
              Menu Navigation
            </p>
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4.5 py-3.5 rounded-xl font-sans text-sm font-medium transition-all ${isActive
                      ? "bg-[#1A1A1A] text-white shadow-md shadow-neutral-900/10"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                      }`}
                    id={`sidebar_menu_btn_${item.id}`}
                  >
                    <Icon className={`w-4.5 h-4.5 ${isActive ? "text-emerald-400" : "text-neutral-500"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Auth Footer area */}
        <div className="p-6 border-t border-neutral-200/50 bg-neutral-100/40">
          <div className="mb-4 p-4 bg-white rounded-xl border border-neutral-200/50">
            <p className="text-[10px] text-neutral-400 font-extrabold tracking-widest uppercase mb-1.5 font-sans">
              SYNC STATUS
            </p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${user ? "bg-emerald-500 animate-pulse" : "bg-neutral-300"}`} />
              <span className="text-xs text-neutral-700 font-sans font-bold">
                {user ? "Firebase Connected" : "Local Saved Storage"}
              </span>
            </div>
          </div>

          {user ? (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-neutral-400 font-sans font-medium px-1 block truncate">
                {user.email}
              </span>
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 font-sans text-xs font-bold transition cursor-pointer"
                id="sign_out_button"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                onClick={() => {
                  onLogin();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A1A1A] hover:bg-black text-white font-sans text-xs font-bold transition shadow-sm cursor-pointer"
                id="sign_in_button"
              >
                <LogIn className="w-4 h-4 text-white" />
                <span>Sign In with Google</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Dimmed backdrop overlay for mobile sidebar */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
          id="mobile_backdrop_overlay"
        />
      )}
    </>
  );
}
