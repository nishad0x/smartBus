import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  WifiOff,
  Compass,
  Mountain,
  BellRing,
  ChevronDown,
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

const FAQS = [
  {
    q: "Does smartBus work in weak-signal mountain valleys or on 2G?",
    a: "Yes. Once opened, smartBus caches routes, bus stands, and schedules directly on your phone and uses an ultra-lightweight live timeline instead of heavy map tiles so ETAs load instantaneously with minimal data."
  },
  {
    q: "Do commuters need an account to track HRTC or local buses?",
    a: "No account is needed. Tap 'Track Live Buses' to search routes, view the Bus Stand Departure Board, pin daily favorites, and set stop alerts right away."
  },
  {
    q: "How do I see every bus coming to my bus stand?",
    a: "Search your bus stand name (or tap 'Nearby Stop') on the Live Track page to open the Bus Stand Departure Board with incoming buses, estimated arrival times, fares, and seat availability."
  },
  {
    q: "How will this expand beyond Himachal Pradesh?",
    a: "Built as a Government of Himachal Pradesh initiative with HRTC and local shuttles first, the platform is already configured for North Region corridors connecting Chandigarh, Punjab, and Haryana."
  }
];

export default function Welcome() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="relative min-h-dvh bg-white dark:bg-[#0a1317] flex flex-col font-sans text-[#1c1e21] dark:text-[#f1f4f7] pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop variant="hero" />

      {/* Top Initiative Strip (promo-banner pattern) */}
      <div className="relative z-20 bg-[#0a1317] dark:bg-[#111b22] text-white px-4 py-2.5 text-center border-b border-white/10">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-center gap-2 text-xs font-bold tracking-[-0.1px]">
          <span className="px-2.5 py-0.5 rounded-full bg-[#f7b928] text-[#0a1317] text-[11px] font-bold">
            HIMACHAL PILOT
          </span>
          <span className="text-white/95">
            {t("app.initiative")} · North Region Expansion Ready
          </span>
          <Link
            to="/track"
            className="inline-flex items-center gap-1 text-[#0091ff] hover:underline ml-1"
          >
            <span>Open Live Tracker</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>

      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-14 space-y-10 sm:space-y-16">
        {/* Hero Band (32px card, dual-CTA black primary + outlined secondary, full-bleed HRTC photo) */}
        <section className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] sm:rounded-[32px] p-5 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#31a24c] text-white text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{t("welcome.liveWorking")}</span>
              </div>

              <h1 className="heading-editorial text-[32px] sm:text-[44px] lg:text-[52px] font-medium tracking-tight text-[#0a1317] dark:text-white leading-[1.14] m-0">
                {t("welcome.mainTitle")}
              </h1>

              <p className="heading-editorial text-[18px] sm:text-[22px] font-light text-[#444950] dark:text-[#9aa8b6] leading-[1.32] m-0">
                {t("welcome.mainSubtitle")}
              </p>

              {/* Dual-CTA Hero Pattern */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to="/track"
                  className="inline-flex items-center justify-center gap-2 px-[30px] py-[14px] rounded-full bg-black active:bg-[#444950] dark:bg-white dark:active:bg-[#dee3e9] !text-white dark:!text-[#0a1317] text-[14px] font-bold tracking-[-0.14px] transition-colors no-underline hover:no-underline"
                >
                  <span>{t("welcome.loginBtn")}</span>
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/timetable"
                  className="inline-flex items-center justify-center gap-2 px-[28px] py-[12px] rounded-full bg-transparent !text-[#0a1317] dark:!text-white border-2 border-[#0a1317] dark:border-white text-[14px] font-bold tracking-[-0.14px] transition-colors no-underline hover:no-underline"
                >
                  <CalendarClock size={16} />
                  <span>{t("welcome.timetableBtn")}</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 py-2 font-bold text-[#0064e0] dark:text-[#3b8ef5] hover:underline"
                >
                  <UserPlus size={14} />
                  <span>{t("welcome.registerBtn")}</span>
                </Link>
                <span className="text-[#ced0d4] dark:text-[#324250]">·</span>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 py-2 font-bold text-[#5d6c7b] dark:text-[#9aa8b6] hover:text-[#0a1317] dark:hover:text-white"
                >
                  <LogIn size={13} />
                  <span>Operator / Staff Sign In</span>
                </Link>
              </div>
            </div>

            {/* Clean Photographic HRTC Bus Showcase (32px rounding, zero chrome clutter) */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[32px] overflow-hidden bg-white border border-[#dee3e9] dark:border-[#22303c]">
                <img
                  src={hrtcWelcomeImg}
                  alt="HRTC Himachal Road Transport Corporation Bus with Himalayan Mountains"
                  width={1024}
                  height={682}
                  decoding="async"
                  className="w-full h-auto block object-cover select-none"
                  draggable={false}
                />
                <div className="px-5 py-3.5 bg-[#f1f4f7] dark:bg-[#142029] border-t border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#0a1317] dark:text-white truncate">
                      HRTC · Shimla ↔ Chandigarh
                    </div>
                    <div className="text-[#5d6c7b] dark:text-[#9aa8b6] mt-0.5">
                      HP-03-4102 · Real-Time Mountain Telemetry
                    </div>
                  </div>
                  <Link
                    to="/track?route=HRTC-SML-CHD"
                    className="inline-flex items-center justify-center min-h-[36px] px-4 py-2 rounded-full bg-[#0064e0] active:bg-[#0457cb] !text-white font-bold text-xs shrink-0 no-underline hover:no-underline"
                  >
                    Track Route
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Up Reassurance Row (why-buy-tile pattern: 16px rounded, hairline-soft border) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="heading-editorial text-[26px] sm:text-[34px] font-medium text-[#0a1317] dark:text-white leading-tight m-0">
                Built for hills, towns & low signal
              </h2>
              <p className="text-[16px] text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 m-0">
                Fast on entry-level smartphones and resilient across 2G mountain highways.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-6 space-y-3">
              <Mountain size={26} className="text-[#0064e0] dark:text-[#3b8ef5]" strokeWidth={1.8} />
              <h3 className="text-[17px] font-bold text-[#0a1317] dark:text-white m-0">
                {t("welcome.aboutTitle")}
              </h3>
              <p className="text-[14px] text-[#5d6c7b] dark:text-[#9aa8b6] leading-[1.43] m-0">
                {t("welcome.aboutDesc")}
              </p>
            </div>

            <div className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-6 space-y-3">
              <WifiOff size={26} className="text-[#f2a918]" strokeWidth={1.8} />
              <h3 className="text-[17px] font-bold text-[#0a1317] dark:text-white m-0">
                {t("welcome.openPublic")}
              </h3>
              <p className="text-[14px] text-[#5d6c7b] dark:text-[#9aa8b6] leading-[1.43] m-0">
                Zero external font bloat, cached stand schedules, and automatic Data Saver mode on 2G.
              </p>
            </div>

            <div className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-6 space-y-3">
              <BellRing size={26} className="text-[#31a24c]" strokeWidth={1.8} />
              <h3 className="text-[17px] font-bold text-[#0a1317] dark:text-white m-0">
                Stop & Crowd Alerts
              </h3>
              <p className="text-[14px] text-[#5d6c7b] dark:text-[#9aa8b6] leading-[1.43] m-0">
                Check seat availability before boarding and get alerted 2 stops before arrival.
              </p>
            </div>

            <div className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-6 space-y-3">
              <Compass size={26} className="text-[#0a1317] dark:text-white" strokeWidth={1.8} />
              <h3 className="text-[17px] font-bold text-[#0a1317] dark:text-white m-0">
                North Region Ready
              </h3>
              <p className="text-[14px] text-[#5d6c7b] dark:text-[#9aa8b6] leading-[1.43] m-0">
                Starting across Himachal Pradesh with seamless scale to Chandigarh, Punjab & Haryana.
              </p>
            </div>
          </div>
        </section>

        {/* Commuter FAQ Accordion */}
        <section className="space-y-4">
          <h2 className="heading-editorial text-[24px] sm:text-[30px] font-medium text-[#0a1317] dark:text-white m-0">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-[16px] sm:text-[18px] font-bold text-[#0a1317] dark:text-white leading-snug">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={20}
                      className={`text-[#5d6c7b] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-[15px] text-[#444950] dark:text-[#9aa8b6] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean Minimal Footer */}
        <footer className="border-t border-[#dee3e9] dark:border-[#22303c] pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5d6c7b] dark:text-[#9aa8b6]">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck size={15} className="text-[#0064e0] dark:text-[#3b8ef5]" />
            <span>smartBus @HimachalPradesh · {t("app.initiative")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-bold">
            <Link to="/track" className="hover:text-[#0a1317] dark:hover:text-white">
              {t("nav.track")}
            </Link>
            <Link to="/timetable" className="hover:text-[#0a1317] dark:hover:text-white">
              {t("nav.timetable")}
            </Link>
            <Link to="/services" className="hover:text-[#0a1317] dark:hover:text-white">
              {t("nav.services")}
            </Link>
            <a href="tel:1100" className="hover:text-[#0a1317] dark:hover:text-white">
              HRTC Helpline 1100
            </a>
          </div>
        </footer>
      </main>

      <MobileBottomNav />
    </div>
  );
}
