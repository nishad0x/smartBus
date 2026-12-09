import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  WifiOff,
  Compass,
  Mountain,
  ShieldCheck,
  UserPlus,
  LogIn
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
import hrtcWelcomeImg from "../assets/hrtc-welcome.jpg";
import useTheme from "../hooks/useTheme";
import { useTranslation } from "react-i18next";

export default function Welcome() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <div className="relative min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 pb-16 md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop variant="hero" />

      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-7 sm:py-12">
        <div className="w-full max-w-5xl space-y-5 sm:space-y-7">
          {/* Minimal Hero Card with HRTC Bus & Mountain Glance */}
          <section className="relative overflow-hidden bg-white/95 dark:bg-[#0d1526]/95 backdrop-blur-xs border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-sm">
            {/* Subtle HRTC Green, Gold & Navy Accent Line */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0b1f4d] via-[#157f4b] to-[#d7b354]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Left Copy & Actions */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/60 text-[#0b1f4d] dark:text-[#82a7eb] text-xs font-semibold">
                    <ShieldCheck size={13} />
                    <span>{t("app.initiative")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{t("welcome.liveWorking")}</span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.14] m-0">
                  {t("welcome.mainTitle")}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl m-0">
                  {t("welcome.mainSubtitle")}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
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

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#4a78d8] dark:text-[#82a7eb] hover:underline"
                  >
                    <UserPlus size={14} />
                    <span>{t("welcome.registerBtn")}</span>
                  </Link>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline"
                  >
                    <LogIn size={13} />
                    <span>Staff / Operator Sign In</span>
                  </Link>
                </div>
              </div>

              {/* Right HRTC Bus Showcase */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-slate-50/90 dark:bg-[#081020]/90 border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[#157f4b] dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-[#157f4b] dark:bg-emerald-400" />
                      HRTC · Himachal Pradesh
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">
                      North Region Ready
                    </span>
                  </div>

                  <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/70 dark:border-white/10 shadow-2xs">
                    <img
                      src={hrtcWelcomeImg}
                      alt="HRTC Himachal Road Transport Corporation Bus with Himalayan Mountains"
                      className="w-full h-auto block object-cover select-none"
                      draggable={false}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        Shimla ↔ Chandigarh
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        HP-03-4102 · Him Gaurav
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold shrink-0">
                      Live GPS
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Minimal Regional Capability Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white/95 dark:bg-[#0d1526]/95 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0b3b8c] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                <Mountain size={19} />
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

            <div className="bg-white/95 dark:bg-[#0d1526]/95 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <WifiOff size={19} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  {t("welcome.openPublic")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed m-0">
                  Built for hill valleys & low-signal corridors — cached routes stay accessible offline.
                </p>
              </div>
            </div>

            <div className="bg-white/95 dark:bg-[#0d1526]/95 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Compass size={19} />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  North Region Scalable
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed m-0">
                  Launching in Himachal Pradesh with seamless support for Chandigarh, Punjab & Haryana corridors.
                </p>
              </div>
            </div>
          </div>

          <footer className="text-center text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck size={14} />
            <span>smartBus @HimachalPradesh · {t("app.initiative")}</span>
          </footer>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
