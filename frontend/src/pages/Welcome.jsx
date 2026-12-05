import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  WifiOff,
  Languages,
  MapPin,
  ShieldCheck,
  UserPlus
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import SmartBusLogo from "../components/SmartBusLogo";
import useTheme from "../hooks/useTheme";
import { useTranslation } from "react-i18next";

export default function Welcome() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 pb-16 md:pb-0 transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-4xl space-y-6 sm:space-y-8">
          {/* Minimal Hero Card */}
          <section className="relative overflow-hidden bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-sm">
            {/* Subtle top accent gradient */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0b1f4d] via-[#4a78d8] to-[#d7b354]" />

            <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{t("welcome.liveWorking")}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 text-xs font-medium">
                    <ShieldCheck size={13} className="text-[#0b1f4d] dark:text-[#82a7eb]" />
                    <span>{t("app.initiative")}</span>
                  </div>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                  {t("welcome.mainTitle")}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {t("welcome.mainSubtitle")}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    to="/track"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] !text-white font-semibold text-sm shadow-sm transition-colors no-underline hover:no-underline"
                  >
                    <span>{t("welcome.loginBtn")}</span>
                    <ArrowRight size={16} />
                  </Link>

                  <Link
                    to="/timetable"
                    className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm transition-colors no-underline hover:no-underline"
                  >
                    <CalendarClock size={16} className="text-[#4a78d8] dark:text-[#82a7eb]" />
                    <span>{t("welcome.timetableBtn")}</span>
                  </Link>
                </div>

                <div className="pt-1">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4a78d8] dark:text-[#82a7eb] hover:underline"
                  >
                    <UserPlus size={14} />
                    <span>{t("welcome.registerBtn")}</span>
                  </Link>
                </div>
              </div>

              {/* Iconic Brand Visual */}
              <div className="hidden md:flex flex-col items-center justify-center shrink-0 p-6 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800/80">
                <SmartBusLogo className="w-28 h-28 rounded-3xl shadow-md" />
                <div className="mt-3 text-sm font-bold tracking-tight text-[#06335e] dark:text-white">
                  smart<span className="text-[#4a78d8] dark:text-[#82a7eb]">Bus</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t("welcome.headerSubtitle")}
                </span>
              </div>
            </div>
          </section>

          {/* 3 Clean Feature Pillars for Tier-2 Towns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#4a78d8] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                <MapPin size={19} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  {t("welcome.aboutTitle")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed m-0">
                  {t("welcome.aboutDesc")}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <WifiOff size={19} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  {t("welcome.openPublic")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed m-0">
                  Cached routes and stop schedules keep working seamlessly even in low-network areas.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Languages size={19} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  English · हिन्दी · ਪੰਜਾਬੀ
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed m-0">
                  {t("welcome.dataSafe")} — switch regional languages anytime in one tap.
                </p>
              </div>
            </div>
          </div>

          <footer className="text-center text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 pt-2">
            <ShieldCheck size={14} />
            <span>{t("app.initiative")}</span>
          </footer>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
