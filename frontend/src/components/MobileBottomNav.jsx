import { NavLink } from "react-router-dom";
import { Navigation, CalendarClock, Bus, Shield, LogIn } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function MobileBottomNav() {
  const { user, role } = useAuth();
  const { t } = useTranslation();

  const trackTarget = user && role !== "commuter" ? "/dashboard" : "/track";

  const tabClass = ({ isActive }) =>
    `flex-1 flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] text-[11px] font-semibold transition-colors no-underline hover:no-underline ${
      isActive
        ? "!text-[#0b1f4d] dark:!text-[#82a7eb]"
        : "!text-slate-500 dark:!text-slate-400 hover:!text-slate-800 dark:hover:!text-slate-200"
    }`;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#081020]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around max-w-md mx-auto px-2">
        <NavLink to={trackTarget} className={tabClass}>
          {({ isActive }) => (
            <>
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  isActive ? "bg-blue-50 dark:bg-blue-950/60" : ""
                }`}
              >
                <Navigation size={18} strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span>{t("nav.track")}</span>
            </>
          )}
        </NavLink>

        <NavLink to="/timetable" className={tabClass}>
          {({ isActive }) => (
            <>
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  isActive ? "bg-blue-50 dark:bg-blue-950/60" : ""
                }`}
              >
                <CalendarClock size={18} strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span>{t("nav.timetable")}</span>
            </>
          )}
        </NavLink>

        {(role === "operator" || role === "admin") && (
          <NavLink to="/operator" className={tabClass}>
            {({ isActive }) => (
              <>
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    isActive ? "bg-blue-50 dark:bg-blue-950/60" : ""
                  }`}
                >
                  <Bus size={18} strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span>{t("nav.operator")}</span>
              </>
            )}
          </NavLink>
        )}

        {role === "admin" && (
          <NavLink to="/admin" className={tabClass}>
            {({ isActive }) => (
              <>
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    isActive ? "bg-blue-50 dark:bg-blue-950/60" : ""
                  }`}
                >
                  <Shield size={18} strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span>{t("nav.admin")}</span>
              </>
            )}
          </NavLink>
        )}

        {!user && (
          <NavLink to="/login" className={tabClass}>
            {({ isActive }) => (
              <>
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    isActive ? "bg-blue-50 dark:bg-blue-950/60" : ""
                  }`}
                >
                  <LogIn size={18} strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span>{t("app.login")}</span>
              </>
            )}
          </NavLink>
        )}
      </div>
    </nav>
  );
}
