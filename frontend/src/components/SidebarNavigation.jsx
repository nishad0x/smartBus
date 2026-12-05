import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";
import useNetworkStatus from "../hooks/useNetworkStatus";
import SmartBusLogo from "./SmartBusLogo";
import {
  Navigation,
  CalendarClock,
  Bus,
  Shield,
  LogOut,
  X,
  BadgeCheck,
  Zap,
  Wifi,
  WifiOff
} from "lucide-react";

export default function SidebarNavigation() {
  const { user, role, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { isOnline, manualDataSaver, toggleDataSaver, effectiveType } = useNetworkStatus();

  useEffect(() => {
    const handleToggle = () => setIsOpen((prev) => !prev);
    window.addEventListener("smartbus:toggle-sidebar", handleToggle);
    return () => window.removeEventListener("smartbus:toggle-sidebar", handleToggle);
  }, []);

  if (!user) return null;

  const menuItems = [
    { name: t("nav.track"), path: "/dashboard", icon: Navigation },
    { name: t("nav.timetable"), path: "/timetable", icon: CalendarClock },
    ...(role === "operator" || role === "admin"
      ? [{ name: t("nav.operator"), path: "/operator", icon: Bus }]
      : []),
    ...(role === "admin"
      ? [{ name: t("nav.admin"), path: "/admin", icon: Shield }]
      : []),
  ];

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    navigate("/welcome");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const displayName = user.name || user.username || "Commuter";
  const displayRole = role || "commuter";
  const currentLang = (i18n.language || "en").split("-")[0];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[60] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-dvh w-[288px] max-w-[85vw] bg-white dark:bg-[#081020] border-r border-slate-200 dark:border-slate-800 flex flex-col z-[70] transition-transform duration-300 ease-out shadow-2xl ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Account Drawer"
      >
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SmartBusLogo className="w-8 h-8 rounded-lg" />
            <span className="font-bold text-base tracking-tight text-[#06335e] dark:text-white">
              smart<span className="text-[#4a78d8] dark:text-[#82a7eb]">Bus</span>
            </span>
          </div>
          <button
            type="button"
            className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Profile Summary */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#0b1f4d]/5 dark:bg-[#82a7eb]/10 border border-[#0b1f4d]/15 dark:border-[#82a7eb]/25 flex items-center justify-center text-sm font-bold text-[#0b1f4d] dark:text-[#82a7eb] shrink-0 relative">
              {getInitials(displayName)}
              <BadgeCheck
                size={15}
                className="text-emerald-500 absolute -bottom-1 -right-1 bg-white dark:bg-[#081020] rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                {displayName}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {displayRole}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isOnline ? (
                    <>
                      <Wifi size={11} className="text-emerald-500" />
                      <span className="uppercase">{effectiveType}</span>
                    </>
                  ) : (
                    <>
                      <WifiOff size={11} className="text-amber-500" />
                      <span>Offline</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate(item.path);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors text-left ${
                  isActive
                    ? "bg-[#0b1f4d] text-white dark:bg-[#4a78d8] dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.3 : 2} />
                <span>{item.name}</span>
              </button>
            );
          })}

          {/* Tier-2 Town Data Saver Switch */}
          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 px-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2.5 mb-2">
              Preferences
            </div>
            <button
              type="button"
              onClick={toggleDataSaver}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Zap size={16} className={manualDataSaver ? "text-emerald-500" : "text-slate-400"} />
                <span>{t("app.dataSaver")}</span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  manualDataSaver ? "bg-emerald-500 justify-end" : "bg-slate-300 dark:bg-slate-700 justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
            </button>

            <div className="flex items-center gap-1.5 px-2.5 mt-2">
              {[
                { code: "en", label: "EN" },
                { code: "hi", label: "हिन्दी" },
                { code: "pa", label: "ਪੰਜਾਬੀ" },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => i18n.changeLanguage(l.code)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-colors border ${
                    currentLang === l.code
                      ? "bg-[#0b1f4d] text-white border-[#0b1f4d] dark:bg-[#4a78d8] dark:border-[#4a78d8]"
                      : "bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Sign Out */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 pb-safe">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 transition-colors"
          >
            <LogOut size={15} />
            <span>{t("app.logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
