import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
import useTheme from "../hooks/useTheme";
import {
  Search,
  MapPin,
  CalendarDays,
  Bus,
  ArrowLeftRight,
  Navigation
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { TIER2_DEMO_ROUTES, TIER2_DEMO_STOPS } from "../utils/api_mock";

const QUICK_CORRIDORS = [
  { label: "Shimla ↔ Chandigarh (HRTC)", routeId: "HRTC-SML-CHD", from: "Shimla ISBT Tutikandi", to: "Chandigarh ISBT-43" },
  { label: "Mandi ↔ Chandigarh (HRTC)", routeId: "HRTC-MND-CHD", from: "Mandi Bus Stand", to: "Chandigarh ISBT-43" },
  { label: "Dharamshala ↔ Chandigarh", routeId: "HRTC-DRM-CHD", from: "Dharamshala ISBT", to: "Chandigarh ISBT-43" },
  { label: "Shimla City Loop", routeId: "CITY-SML-1", from: "Tutikandi ISBT", to: "Sanjauli Chowk" },
  { label: "Patiala ↔ Chandigarh", routeId: "PTL-CHD", from: "Patiala", to: "Chandigarh" },
  { label: "Chandigarh ↔ Ludhiana", routeId: "CHD-LDH", from: "Chandigarh", to: "Ludhiana" }
];

function generateDailyDepartures(route, fromLabel, toLabel) {
  const stops = TIER2_DEMO_STOPS[route.routeId] || [];
  const startName = fromLabel || stops[0]?.name_en || route.name.split("↔")[0]?.trim() || "Origin";
  const endName = toLabel || stops[stops.length - 1]?.name_en || route.name.split("↔")[1]?.trim() || "Destination";
  const isCity = route.routeId.startsWith("CITY");
  const slotHours = isCity ? [7, 8, 9, 10, 12, 14, 16, 18] : [6, 8, 10, 12, 15, 17];

  return slotHours.map((hour, idx) => {
    const depH = hour > 12 ? hour - 12 : hour;
    const depAmPm = hour >= 12 ? "PM" : "AM";
    const durMins = isCity ? 35 : 95;
    const totalArrMins = hour * 60 + durMins;
    const arrH24 = Math.floor(totalArrMins / 60);
    const arrM = totalArrMins % 60;
    const arrH12 = arrH24 > 12 ? arrH24 - 12 : arrH24;
    const arrAmPm = arrH24 >= 12 ? "PM" : "AM";

    return {
      _id: `${route.routeId}-${hour}`,
      routeId: route.routeId,
      name: route.name,
      busType: `${route.agency} · ${route.busType}`,
      fare: route.fareRange || "₹45",
      duration: isCity ? "35m" : "1h 35m",
      frequency: idx % 2 === 0 ? "Daily" : "Weekdays",
      depTime: `${String(depH).padStart(2, "0")}:00 ${depAmPm}`,
      arrTime: `${String(arrH12).padStart(2, "0")}:${String(arrM).padStart(2, "0")} ${arrAmPm}`,
      fromName: startName,
      toName: endName
    };
  });
}

export default function Timetable() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const todayStr = new Date().toISOString().split("T")[0];
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [searchDate, setSearchDate] = useState(todayStr);
  const [dayFilter, setDayFilter] = useState("all");
  const [selectedRouteId, setSelectedRouteId] = useState("HRTC-SML-CHD");

  const activeRoute = useMemo(() => {
    const qFrom = searchFrom.trim().toLowerCase();
    const qTo = searchTo.trim().toLowerCase();
    if (qFrom || qTo) {
      const matched = TIER2_DEMO_ROUTES.find((r) => {
        const stopsText = (TIER2_DEMO_STOPS[r.routeId] || []).map((s) => s.name_en.toLowerCase()).join(" ");
        const hay = `${r.name.toLowerCase()} ${stopsText}`;
        const okFrom = !qFrom || hay.includes(qFrom);
        const okTo = !qTo || hay.includes(qTo);
        return okFrom && okTo;
      });
      if (matched) return matched;
    }
    return TIER2_DEMO_ROUTES.find((r) => r.routeId === selectedRouteId) || TIER2_DEMO_ROUTES[0];
  }, [searchFrom, searchTo, selectedRouteId]);

  const departures = useMemo(() => {
    const all = generateDailyDepartures(activeRoute, searchFrom.trim(), searchTo.trim());
    if (dayFilter === "weekdays") return all.filter((d) => d.frequency === "Daily" || d.frequency === "Weekdays");
    if (dayFilter === "weekends") return all.filter((d) => d.frequency === "Daily");
    return all;
  }, [activeRoute, searchFrom, searchTo, dayFilter]);

  const handleQuickCorridor = (c) => {
    setSelectedRouteId(c.routeId);
    setSearchFrom(c.from);
    setSearchTo(c.to);
  };

  const handleSwap = () => {
    setSearchFrom(searchTo);
    setSearchTo(searchFrom);
  };

  return (
    <div className="relative min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 pb-16 md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop />
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
              {t("timetable.selectRoute")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 m-0">
              {t("timetable.cityBusTimetable")} · {t("timetable.terminalDepartures")}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUICK_CORRIDORS.map((c) => (
              <button
                key={c.routeId}
                type="button"
                onClick={() => handleQuickCorridor(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  activeRoute.routeId === c.routeId
                    ? "bg-[#0b1f4d] text-white border-[#0b1f4d] dark:bg-[#4a78d8] dark:border-[#4a78d8]"
                    : "bg-slate-100 hover:bg-blue-50 dark:bg-slate-800/80 dark:hover:bg-blue-950/50 text-slate-700 dark:text-slate-200 border-slate-200/70 dark:border-slate-700/80"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_170px] gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                From Bus Stand
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all"
                  placeholder="e.g. Main Bus Stand"
                />
              </div>
            </div>

            <div className="flex justify-center md:pb-1">
              <button
                type="button"
                onClick={handleSwap}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors"
                aria-label="Swap origin and destination"
                title="Swap"
              >
                <ArrowLeftRight size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                To Bus Stand
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all"
                  placeholder="e.g. Railway Station"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Date
              </label>
              <div className="relative">
                <CalendarDays
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Departure List */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                {activeRoute.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                {departures.length} departures · {activeRoute.frequency} · {new Date(searchDate).toLocaleDateString()}
              </p>
            </div>

            <div className="inline-flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800 self-start">
              {[
                { id: "all", label: t("timetable.allDays") },
                { id: "weekdays", label: t("timetable.weekdays") },
                { id: "weekends", label: t("timetable.weekends") }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDayFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    dayFilter === tab.id
                      ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-2xs"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {departures.map((dep) => (
              <div
                key={dep._id}
                className="bg-white dark:bg-[#0d1526] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 shadow-2xs hover:border-[#4a78d8]/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0b1f4d] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                      <Bus size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {dep.busType}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {dep.routeId}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {dep.frequency} · Est. {dep.duration}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-center gap-4 py-2 sm:py-0 border-y sm:border-y-0 border-slate-100 dark:border-slate-800/80">
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {dep.depTime}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                        {dep.fromName}
                      </div>
                    </div>

                    <div className="flex flex-col items-center px-2">
                      <span className="text-[10px] font-medium text-slate-400 mb-1">
                        {dep.duration}
                      </span>
                      <div className="w-16 sm:w-20 h-px bg-slate-300 dark:bg-slate-700 relative">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#4a78d8] absolute right-0 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="text-right sm:text-left">
                      <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {dep.arrTime}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                        {dep.toName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                    <div className="text-base font-extrabold text-[#0b1f4d] dark:text-emerald-400 tabular-nums">
                      {dep.fare}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/track?route=${encodeURIComponent(dep.routeId)}`)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#0b1f4d] text-slate-800 hover:text-white dark:bg-slate-800 dark:hover:bg-[#4a78d8] dark:text-slate-100 text-xs font-semibold transition-colors"
                    >
                      <Navigation size={13} />
                      <span>Track Live</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="pt-2 pb-4 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-[#0d1526]/80 border border-slate-200/80 dark:border-slate-800/80 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d7b354]" />
            <span>{t("app.initiative")}</span>
          </span>
        </footer>
      </main>

      <MobileBottomNav />
    </div>
  );
}
