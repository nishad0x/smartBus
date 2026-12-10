import { NavLink } from "react-router-dom";
import { Navigation, CalendarClock, LifeBuoy, Bus, Shield, LogIn } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function MobileBottomNav() {
  const { user, role } = useAuth();
  const { t } = useTranslation();

  const trackTarget = user && role !== "commuter" ? "/dashboard" : "/track";

  const tabClass = ({ isActive }) =>
    `flex-1 flex flex-col items-center justify-center gap-1 py-2 min-h-[54px] text-[11px] font-bold tracking-[-0.1px] transition-colors no-underline hover:no-underline ${
      isActive
        ? "!text-[#0064e0] dark:!text-[#3b8ef5]"
        : "!text-[#5d6c7b] dark:!text-[#9aa8b6]"
    }`;

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#0a1317] border-t border-[#dee3e9] dark:border-[#22303c] pb-safe"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around max-w-md mx-auto px-2">
        <NavLink to={trackTarget} className={tabClass}>
          {({ isActive }) => (
            <>
              <span
                className={`px-3.5 py-1 rounded-full transition-colors ${
                  isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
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
                className={`px-3.5 py-1 rounded-full transition-colors ${
                  isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
                }`}
              >
                <CalendarClock size={18} strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span>{t("nav.timetable")}</span>
            </>
          )}
        </NavLink>

        <NavLink to="/services" className={tabClass}>
          {({ isActive }) => (
            <>
              <span
                className={`px-3.5 py-1 rounded-full transition-colors ${
                  isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
                }`}
              >
                <LifeBuoy size={18} strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span>{t("nav.services")}</span>
            </>
          )}
        </NavLink>

        {(role === "operator" || role === "admin") && (
          <NavLink to="/operator" className={tabClass}>
            {({ isActive }) => (
              <>
                <span
                  className={`px-3.5 py-1 rounded-full transition-colors ${
                    isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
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
                  className={`px-3.5 py-1 rounded-full transition-colors ${
                    isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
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
                  className={`px-3.5 py-1 rounded-full transition-colors ${
                    isActive ? "bg-[#f1f4f7] dark:bg-[#142029]" : ""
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
