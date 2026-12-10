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
  WifiOff,
  LifeBuoy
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
    { name: t("nav.track"), path: "/track", icon: Navigation },
    { name: t("nav.timetable"), path: "/timetable", icon: CalendarClock },
    { name: t("nav.services"), path: "/services", icon: LifeBuoy },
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
          className="fixed inset-0 bg-[#0a1317]/40 z-[60] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-dvh w-[288px] max-w-[85vw] bg-white dark:bg-[#0a1317] border-r border-[#dee3e9] dark:border-[#22303c] flex flex-col z-[70] transition-transform duration-200 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Account Drawer"
      >
        <div className="px-5 py-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SmartBusLogo className="w-8 h-8 rounded-lg shrink-0" />
            <div className="flex flex-col leading-none">
              <span className="font-bold text-base tracking-tight text-[#0a1317] dark:text-white">
                smart<span className="text-[#0064e0] dark:text-[#3b8ef5]">Bus</span>
              </span>
              <span className="text-[10px] font-semibold text-[#5d6c7b] dark:text-[#9aa8b6] tracking-tight mt-0.5">
                @HimachalPradesh
              </span>
            </div>
          </div>
          <button
            type="button"
            className="w-9 h-9 flex items-center justify-center text-[#5d6c7b] hover:text-[#0a1317] dark:hover:text-white rounded-full bg-[#f1f4f7] dark:bg-[#142029] transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 border-b border-[#dee3e9] dark:border-[#22303c]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#25333f] flex items-center justify-center text-sm font-bold text-[#0a1317] dark:text-white shrink-0 relative">
              {getInitials(displayName)}
              <BadgeCheck
                size={15}
                className="text-[#31a24c] absolute -bottom-0.5 -right-0.5 bg-white dark:bg-[#0a1317] rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-[#0a1317] dark:text-white truncate">
                {displayName}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize bg-[#f1f4f7] dark:bg-[#142029] text-[#444950] dark:text-[#9aa8b6]">
                  {displayRole}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
                  {isOnline ? (
                    <>
                      <Wifi size={11} className="text-[#31a24c]" />
                      <span className="uppercase">{effectiveType}</span>
                    </>
                  ) : (
                    <>
                      <WifiOff size={11} className="text-[#f2a918]" />
                      <span>Offline</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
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
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-bold tracking-[-0.14px] transition-colors text-left ${
                  isActive
                    ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                    : "text-[#1c1e21] dark:text-[#f1f4f7] hover:bg-[#f1f4f7] dark:hover:bg-[#142029]"
                }`}
              >
                <Icon size={17} strokeWidth={isActive ? 2.3 : 2} />
                <span>{item.name}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#dee3e9] dark:border-[#22303c] px-1">
            <div className="text-[11px] font-bold text-[#8595a4] uppercase tracking-wider px-3 mb-2">
              Low-Connectivity Controls
            </div>
            <button
              type="button"
              onClick={toggleDataSaver}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#f1f4f7] dark:hover:bg-[#142029] transition-colors"
            >
              <span className="flex items-center gap-2.5 text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7]">
                <Zap size={15} className={manualDataSaver ? "text-[#31a24c]" : "text-[#8595a4]"} />
                <span>{t("app.dataSaver")}</span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  manualDataSaver ? "bg-[#31a24c] justify-end" : "bg-[#ced0d4] dark:bg-[#324250] justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white" />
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
                  className={`flex-1 min-h-[38px] py-2 rounded-full text-[11px] font-bold transition-colors border ${
                    currentLang === l.code
                      ? "bg-[#0a1317] text-white border-[#0a1317] dark:bg-white dark:text-[#0a1317] dark:border-white"
                      : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border-[#ced0d4] dark:border-[#324250]"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-[#dee3e9] dark:border-[#22303c] pb-safe">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-bold text-[#e41e3f] bg-[#f1f4f7] dark:bg-[#142029] transition-colors"
          >
            <LogOut size={14} />
            <span>{t("app.logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
