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
  LifeBuoy,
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
    `inline-flex items-center gap-1.5 px-3 lg:px-4 py-2 rounded-full text-[13px] font-bold tracking-[-0.14px] whitespace-nowrap transition-colors no-underline hover:no-underline ${
      isActive
        ? "bg-[#0a1317] !text-white dark:bg-white dark:!text-[#0a1317]"
        : "bg-white !text-[#1c1e21] border border-[#ced0d4] dark:bg-[#111b22] dark:!text-[#f1f4f7] dark:border-[#324250]"
    }`;

  return (
    <header
      className="sticky top-0 z-50 w-full bg-white dark:bg-[#0a1317] border-b border-[#dee3e9] dark:border-[#22303c] transition-colors"
      role="banner"
    >
      <div className="max-w-[1280px] mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Brand & Drawer Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink">
          {isAuthed && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("smartbus:toggle-sidebar"))}
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center text-[#1c1e21] dark:text-[#f1f4f7] bg-[#f1f4f7] dark:bg-[#142029] rounded-full transition-colors focus:outline-none"
              aria-label="Open navigation menu"
            >
              <Menu size={18} strokeWidth={2.2} />
            </button>
          )}

          <Link
            to="/welcome"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 group focus:outline-none no-underline hover:no-underline"
          >
            <SmartBusLogo className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl shrink-0" />
            <div className="flex flex-col leading-none min-w-0">
              <div className="flex items-center text-[18px] sm:text-[22px] tracking-tight">
                <span className="font-bold text-[#0a1317] dark:text-white">smart</span>
                <span className="font-bold text-[#0064e0] dark:text-[#3b8ef5]">Bus</span>
              </div>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#5d6c7b] dark:text-[#9aa8b6] tracking-tight mt-0.5 truncate">
                @HimachalPradesh
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Pill Tab Navigation */}
        <nav className="hidden md:flex items-center gap-2" aria-label="Main Navigation">
          <NavLink to={trackTarget} className={navLinkClass}>
            <Navigation size={14} />
            <span>{t("nav.track")}</span>
          </NavLink>
          <NavLink to="/timetable" className={navLinkClass}>
            <CalendarClock size={14} />
            <span>{t("nav.timetable")}</span>
          </NavLink>
          <NavLink to="/services" className={navLinkClass}>
            <LifeBuoy size={14} />
            <span>{t("nav.services")}</span>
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

        {/* Right Circular Controls + Cobalt Action */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {!isOnline ? (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#f7b928] text-[#0a1317]"
              title="Offline mode active"
            >
              <WifiOff size={12} />
              <span className="hidden sm:inline">{t("app.down")}</span>
            </span>
          ) : dataSaver ? (
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#31a24c] text-white"
              title="Low-data mode active"
            >
              <Zap size={12} />
              <span>{t("app.dataSaver")}</span>
            </span>
          ) : null}

          {/* Service Notices */}
          <div className="relative" ref={noticesRef}>
            <button
              type="button"
              onClick={handleNoticesClick}
              className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#1c1e21] dark:text-[#f1f4f7] bg-[#f1f4f7] active:bg-[#dee3e9] dark:bg-[#142029] rounded-full transition-colors focus:outline-none"
              aria-label={t("nav.notices")}
              title={t("nav.notices")}
            >
              <Bell size={17} strokeWidth={2} />
              {effectiveNoticesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 bg-[#e41e3f] rounded-full ring-2 ring-white dark:ring-[#0a1317]" />
              )}
            </button>

            {noticesOpen && (
              <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[60px] sm:top-auto sm:mt-2 sm:w-80 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#25333f] rounded-2xl shadow-[0_4px_16px_rgba(20,22,26,0.16)] z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#dee3e9] dark:border-[#25333f] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0a1317] dark:text-white">
                    {t("nav.notices")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNoticesOpen(false)}
                    className="w-8 h-8 flex items-center justify-center text-[#5d6c7b] hover:text-[#0a1317] dark:hover:text-white rounded-full"
                    aria-label="Close notices"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="divide-y divide-[#dee3e9] dark:divide-[#25333f] max-h-64 overflow-y-auto">
                  {PUBLIC_NOTICES.map((n) => (
                    <div key={n.id} className="p-3.5 text-left">
                      <div className="text-xs font-bold text-[#0a1317] dark:text-white mb-1">
                        {n.title}
                      </div>
                      <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] leading-relaxed m-0">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 bg-[#f1f4f7] dark:bg-[#142029] border-t border-[#dee3e9] dark:border-[#25333f] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
                      HRTC Helpline (HP)
                    </span>
                    <a
                      href="tel:1100"
                      className="inline-flex items-center gap-1 font-bold text-[#0064e0] dark:text-[#3b8ef5] hover:underline"
                    >
                      <Phone size={12} />
                      <span>1100</span>
                    </a>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
                      Outside HP (Toll-Free)
                    </span>
                    <a
                      href="tel:18001808185"
                      className="inline-flex items-center gap-1 font-bold text-[#0064e0] dark:text-[#3b8ef5] hover:underline tabular-nums"
                    >
                      <span>1800-180-8185</span>
                    </a>
                  </div>
                  <Link
                    to="/services"
                    onClick={() => setNoticesOpen(false)}
                    className="block text-center pt-1 text-[11px] font-bold text-[#0a1317] dark:text-white hover:underline"
                  >
                    All Bus Stand Numbers & Passes →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Language Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              className="h-9 sm:h-10 px-2.5 sm:px-3 flex items-center gap-1 sm:gap-1.5 rounded-full text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] bg-[#f1f4f7] active:bg-[#dee3e9] dark:bg-[#142029] transition-colors focus:outline-none shrink-0"
              aria-expanded={langOpen}
              aria-label="Select Language"
            >
              <Globe size={15} className="text-[#5d6c7b] dark:text-[#9aa8b6]" />
              <span>{currentLangObj.short}</span>
              <ChevronDown
                size={13}
                className={`opacity-60 transition-transform ${langOpen ? "rotate-180" : ""}`}
              />
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#25333f] rounded-2xl shadow-[0_1px_4px_rgba(20,22,26,0.2)] py-1.5 z-50">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLang(lang.code)}
                    className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center justify-between transition-colors ${
                      currentLang === lang.code
                        ? "text-[#0064e0] dark:text-[#3b8ef5] bg-[#f1f4f7] dark:bg-[#19252e]"
                        : "text-[#1c1e21] dark:text-[#f1f4f7]"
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
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-[#1c1e21] dark:text-[#f1f4f7] bg-[#f1f4f7] active:bg-[#dee3e9] dark:bg-[#142029] transition-colors focus:outline-none shrink-0"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            title={themeLabel === "night" ? t("app.day") : t("app.night")}
          >
            {themeLabel === "night" ? (
              <Sun size={17} className="text-[#f7b928]" />
            ) : (
              <Moon size={17} className="text-[#1c1e21]" />
            )}
          </button>

          {/* Auth Pill CTA */}
          {isAuthed ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                nav("/welcome");
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-xs font-bold text-[#e41e3f] bg-[#f1f4f7] dark:bg-[#142029] transition-colors"
              title={t("app.logout")}
            >
              <LogOut size={14} />
              <span>{t("app.logout")}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-full bg-[#0064e0] active:bg-[#0457cb] !text-white text-[13px] font-bold tracking-[-0.14px] transition-colors no-underline hover:no-underline"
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
