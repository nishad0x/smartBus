import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
import useTheme from "../hooks/useTheme";
import {
  MapPin,
  CalendarDays,
  Bus,
  ArrowLeftRight,
  Navigation,
  ExternalLink
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { TIER2_DEMO_ROUTES, TIER2_DEMO_STOPS } from "../utils/api_mock";
import { HRTC_PORTALS } from "../data/hrtcOfficial";

const QUICK_CORRIDORS = [
  { label: "Shimla ↔ Chandigarh (HRTC)", routeId: "HRTC-SML-CHD", from: "Shimla ISBT Tutikandi", to: "Chandigarh ISBT-43" },
  { label: "Shimla ↔ Delhi Volvo", routeId: "HRTC-SML-DEL", from: "Shimla ISBT Tutikandi", to: "ISBT Kashmiri Gate Delhi" },
  { label: "Mandi ↔ Chandigarh (HRTC)", routeId: "HRTC-MND-CHD", from: "Mandi Bus Stand", to: "Chandigarh ISBT-43" },
  { label: "Dharamshala ↔ Chandigarh", routeId: "HRTC-DRM-CHD", from: "Dharamshala ISBT", to: "Chandigarh ISBT-43" },
  { label: "Shimla City Loop", routeId: "CITY-SML-1", from: "Tutikandi ISBT", to: "Sanjauli Chowk" },
  { label: "Patiala ↔ Chandigarh", routeId: "PTL-CHD", from: "Patiala", to: "Chandigarh" }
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
    <div className="relative min-h-dvh bg-white dark:bg-[#0a1317] flex flex-col font-sans text-[#1c1e21] dark:text-[#f1f4f7] pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop />
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter relative z-10 flex-1 w-full max-w-[1040px] mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-6">
        <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] p-4 sm:p-8 space-y-4 sm:space-y-5">
          <div>
            <h1 className="heading-editorial text-[24px] sm:text-[32px] font-medium tracking-tight text-[#0a1317] dark:text-white m-0">
              {t("timetable.selectRoute")}
            </h1>
            <p className="text-xs sm:text-sm text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 m-0">
              {t("timetable.cityBusTimetable")} · {t("timetable.terminalDepartures")}
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUICK_CORRIDORS.map((c) => (
              <button
                key={c.routeId}
                type="button"
                onClick={() => handleQuickCorridor(c)}
                className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                  activeRoute.routeId === c.routeId
                    ? "bg-[#0a1317] text-white border-[#0a1317] dark:bg-white dark:text-[#0a1317] dark:border-white"
                    : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border-[#ced0d4] dark:border-[#324250]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_170px] gap-3 items-end">
            <div>
              <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                From Bus Stand
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6c7b] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-sm font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]"
                  placeholder="e.g. Shimla ISBT"
                />
              </div>
            </div>

            <div className="flex justify-center md:pb-0.5">
              <button
                type="button"
                onClick={handleSwap}
                className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white flex items-center justify-center transition-colors"
                aria-label="Swap origin and destination"
                title="Swap"
              >
                <ArrowLeftRight size={15} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                To Bus Stand
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6c7b] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-sm font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]"
                  placeholder="e.g. Chandigarh"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                Date
              </label>
              <div className="relative">
                <CalendarDays
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6c7b] pointer-events-none"
                />
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-sm font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <h2 className="text-base font-bold text-[#0a1317] dark:text-white m-0">
                {activeRoute.name}
              </h2>
              <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] m-0">
                {departures.length} departures · {activeRoute.frequency} · {new Date(searchDate).toLocaleDateString()}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 self-start">
              {[
                { id: "all", label: t("timetable.allDays") },
                { id: "weekdays", label: t("timetable.weekdays") },
                { id: "weekends", label: t("timetable.weekends") }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDayFilter(tab.id)}
                  className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                    dayFilter === tab.id
                      ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                      : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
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
                className="bg-white dark:bg-[#111b22] rounded-2xl border border-[#dee3e9] dark:border-[#22303c] p-4 sm:p-5 hover:border-[#0064e0] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] flex items-center justify-center shrink-0">
                      <Bus size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0a1317] dark:text-white">
                          {dep.busType}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[10px] font-bold text-[#1c1e21] dark:text-white">
                          {dep.routeId}
                        </span>
                      </div>
                      <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-0.5">
                        {dep.frequency} · Est. {dep.duration}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:flex sm:items-center sm:justify-center items-center gap-2 sm:gap-5 py-2.5 sm:py-0 border-y sm:border-y-0 border-[#dee3e9] dark:border-[#22303c] min-w-0">
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-bold text-[#0a1317] dark:text-white tabular-nums">
                        {dep.depTime}
                      </div>
                      <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] truncate">
                        {dep.fromName}
                      </div>
                    </div>

                    <div className="flex flex-col items-center px-1 sm:px-2 shrink-0">
                      <span className="text-[10px] font-bold text-[#8595a4] mb-1 whitespace-nowrap">
                        {dep.duration}
                      </span>
                      <div className="w-10 sm:w-20 h-px bg-[#ced0d4] dark:bg-[#324250] relative">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#0064e0] absolute right-0 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="min-w-0 text-right sm:text-left">
                      <div className="text-sm sm:text-base font-bold text-[#0a1317] dark:text-white tabular-nums">
                        {dep.arrTime}
                      </div>
                      <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] truncate">
                        {dep.toName}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:flex-col sm:items-end gap-2">
                    <div className="text-base font-bold text-[#0a1317] dark:text-[#31a24c] tabular-nums">
                      {dep.fare}
                    </div>
                    <div className="flex items-center gap-2">
                      {dep.routeId.startsWith("HRTC") && (
                        <a
                          href={HRTC_PORTALS.onlineBooking}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 min-h-[38px] px-3.5 py-2 rounded-full bg-[#f1f4f7] dark:bg-[#142029] border border-[#ced0d4] dark:border-[#324250] text-[#0a1317] dark:text-white text-xs font-bold no-underline hover:no-underline"
                        >
                          <span>Book</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/track?route=${encodeURIComponent(dep.routeId)}`)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold transition-colors"
                      >
                        <Navigation size={13} />
                        <span>Track Live</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="pt-2 pb-4 flex items-center justify-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
            <span className="w-2 h-2 rounded-full bg-[#f7b928]" />
            <span>{t("app.initiative")}</span>
          </span>
        </footer>
      </main>

      <MobileBottomNav />
    </div>
  );
}
