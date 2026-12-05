import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LogIn,
  LogOut,
  Sun,
  Moon,
  Globe,
  ChevronDown,
  Bell,
  Menu,
  CalendarClock,
  Navigation,
  WifiOff,
  Zap,
  Shield,
  Bus,
  Phone,
  X
} from "lucide-react";
import SmartBusLogo from "./SmartBusLogo";
import { useAuth } from "../contexts/AuthContext";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { PUBLIC_NOTICES } from "../data/notices";

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हिं" },
  { code: "pa", label: "ਪੰਜਾਬੀ", short: "ਪੰ" }
];

export default function GovHeader({
  onToggleTheme = () => {},
  themeLabel = "day",
  unreadNoticesCount,
  onOpenNotices
}) {
  const { t, i18n } = useTranslation();
  const nav = useNavigate();
  const { user, role, logout } = useAuth();
  const isAuthed = Boolean(user);
  const { isOnline, dataSaver } = useNetworkStatus();

  const [langOpen, setLangOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const langRef = useRef(null);
  const noticesRef = useRef(null);

  const currentLang = (i18n.language || "en").split("-")[0];
  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];
  const effectiveNoticesCount = unreadNoticesCount ?? PUBLIC_NOTICES.length;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
      if (noticesRef.current && !noticesRef.current.contains(e.target)) {
        setNoticesOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  const setLang = (lng) => {
    i18n.changeLanguage(lng);
    setLangOpen(false);
  };

  const handleNoticesClick = () => {
    if (onOpenNotices) {
      onOpenNotices();
    } else {
      setNoticesOpen((prev) => !prev);
    }
  };

  const trackTarget = isAuthed && role !== "commuter" ? "/dashboard" : "/track";

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors no-underline hover:no-underline ${
      isActive
        ? "bg-[#0b1f4d] !text-white dark:bg-[#82a7eb] dark:!text-[#060b16] shadow-sm"
        : "!text-slate-600 hover:!text-slate-900 hover:bg-white/70 dark:!text-slate-300 dark:hover:!text-white dark:hover:bg-slate-800/70"
    }`;

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white/90 dark:bg-[#081020]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors"
      role="banner"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand & Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {isAuthed && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("smartbus:toggle-sidebar"))}
              className="w-10 h-10 -ml-1.5 flex items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-xl transition-colors focus:outline-none"
              aria-label="Open navigation menu"
            >
              <Menu size={20} strokeWidth={2.2} />
            </button>
          )}

          <Link
            to={trackTarget}
            className="flex items-center gap-2.5 group focus:outline-none no-underline hover:no-underline"
          >
            <SmartBusLogo className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow-sm transition-transform duration-200 group-hover:scale-105 shrink-0" />
            <div className="flex flex-col leading-none">
              <div className="flex items-center text-[20px] sm:text-[22px] tracking-tight">
                <span className="font-bold text-[#06335e] dark:text-[#f1f5f9]">smart</span>
                <span className="font-bold text-[#4a78d8] dark:text-[#82a7eb]">Bus</span>
              </div>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 tracking-wide hidden sm:block mt-0.5">
                {t("app.tagline")}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Minimal Pill Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-full border border-slate-200/80 dark:border-slate-800">
          <NavLink to={trackTarget} className={navLinkClass}>
            <Navigation size={14} />
            <span>{t("nav.track")}</span>
          </NavLink>
          <NavLink to="/timetable" className={navLinkClass}>
            <CalendarClock size={14} />
            <span>{t("nav.timetable")}</span>
          </NavLink>
          {(role === "operator" || role === "admin") && (
            <NavLink to="/operator" className={navLinkClass}>
              <Bus size={14} />
              <span>{t("nav.operator")}</span>
            </NavLink>
          )}
          {role === "admin" && (
            <NavLink to="/admin" className={navLinkClass}>
              <Shield size={14} />
              <span>{t("nav.admin")}</span>
            </NavLink>
          )}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isOnline ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60"
              title="Offline mode active"
            >
              <WifiOff size={12} />
              <span className="hidden sm:inline">{t("app.down")}</span>
            </span>
          ) : dataSaver ? (
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
              title="Low-data mode active"
            >
              <Zap size={12} />
              <span>{t("app.dataSaver")}</span>
            </span>
          ) : null}

          {/* Service Notices + Helpline */}
          <div className="relative" ref={noticesRef}>
            <button
              type="button"
              onClick={handleNoticesClick}
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-xl transition-colors focus:outline-none"
              aria-label={t("nav.notices")}
              title={t("nav.notices")}
            >
              <Bell size={18} strokeWidth={2} />
              {effectiveNoticesCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#081020]" />
              )}
            </button>

            {noticesOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {t("nav.notices")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNoticesOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                    aria-label="Close notices"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                  {PUBLIC_NOTICES.map((n) => (
                    <div key={n.id} className="p-3.5 text-left">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
                        {n.title}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed m-0">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#081020] border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Transit Support
                  </span>
                  <a
                    href="tel:1073"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b1f4d] dark:text-[#82a7eb] hover:underline"
                  >
                    <Phone size={12} />
                    <span>{t("app.helpline")}: 1073</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Language Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              className="h-9 sm:h-10 px-2.5 flex items-center gap-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors focus:outline-none"
              aria-expanded={langOpen}
              aria-label="Select Language"
            >
              <Globe size={15} className="text-slate-500 dark:text-slate-400" />
              <span>{currentLangObj.short}</span>
              <ChevronDown
                size={13}
                className={`opacity-60 transition-transform ${langOpen ? "rotate-180" : ""}`}
              />
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLang(lang.code)}
                    className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition-colors ${
                      currentLang === lang.code
                        ? "text-[#4a78d8] dark:text-[#82a7eb] bg-blue-50/70 dark:bg-blue-950/30"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span>{lang.label}</span>
                    <span className="text-[10px] opacity-60 uppercase">{lang.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors focus:outline-none"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            title={themeLabel === "night" ? t("app.day") : t("app.night")}
          >
            {themeLabel === "night" ? (
              <Sun size={18} className="text-amber-400" />
            ) : (
              <Moon size={18} className="text-slate-600" />
            )}
          </button>

          {/* Auth Action */}
          {isAuthed ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                nav("/welcome");
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-300 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors"
              title={t("app.logout")}
            >
              <LogOut size={15} />
              <span>{t("app.logout")}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-xl bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] !text-white text-xs font-semibold shadow-sm transition-colors no-underline hover:no-underline"
            >
              <LogIn size={14} />
              <span>{t("app.login")}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
