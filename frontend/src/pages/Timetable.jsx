import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import useTheme from "../hooks/useTheme";
import { useAuth } from "../contexts/AuthContext";
import {
  Search,
  MapPin,
  CalendarDays,
  Bus,
  ArrowLeftRight,
  Navigation,
  AlertCircle
} from "lucide-react";
import { useTranslation } from "react-i18next";

const POPULAR_CORRIDORS = [
  { from: "Patiala", to: "Chandigarh" },
  { from: "Chandigarh", to: "Ludhiana" },
  { from: "Ludhiana", to: "Jalandhar" },
  { from: "Ambala", to: "Karnal" },
  { from: "Bathinda", to: "Patiala" }
];

const SERVICE_TYPES = [
  { label: "PRTC Ordinary", fareBase: 65 },
  { label: "PUNBUS Express", fareBase: 95 },
  { label: "Haryana Deluxe", fareBase: 110 },
  { label: "AC Seater", fareBase: 165 }
];

function buildTimetableResults(from, to) {
  return Array.from({ length: 6 }).map((_, idx) => {
    const baseHour = 6 + idx * 2;
    const depHour12 = baseHour > 12 ? baseHour - 12 : baseHour;
    const depAmPm = baseHour >= 12 ? "PM" : "AM";
    const arrHour = baseHour + 1;
    const arrHour12 = arrHour > 12 ? arrHour - 12 : arrHour;
    const arrAmPm = arrHour >= 12 ? "PM" : "AM";
    const svc = SERVICE_TYPES[idx % SERVICE_TYPES.length];

    return {
      _id: `tt-route-${idx}`,
      name: `${from} → ${to}`,
      routeId: `BUS-${210 + idx}`,
      busType: svc.label,
      fare: `₹${svc.fareBase + idx * 10}`,
      duration: "1h 35m",
      frequency: idx % 2 === 0 ? "Daily" : "Weekdays",
      stops: [
        { name: from, scheduled: `${String(depHour12).padStart(2, "0")}:00 ${depAmPm}` },
        { name: "Highway Bypass", scheduled: `${String(depHour12).padStart(2, "0")}:45 ${depAmPm}` },
        { name: to, scheduled: `${String(arrHour12).padStart(2, "0")}:35 ${arrAmPm}` }
      ]
    };
  });
}

export default function Timetable() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const todayStr = new Date().toISOString().split("T")[0];
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [searchDate, setSearchDate] = useState(todayStr);
  const [dayFilter, setDayFilter] = useState("all");
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [routes, setRoutes] = useState([]);

  const runSearch = (fromVal, toVal) => {
    const f = fromVal.trim();
    const dest = toVal.trim();
    if (!f || !dest) {
      setErrorMsg("Please enter both origin and destination towns.");
      return;
    }
    setErrorMsg("");
    setLoading(true);
    setHasSearched(true);

    setTimeout(() => {
      setRoutes(buildTimetableResults(f, dest));
      setLoading(false);
    }, 300);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(searchFrom, searchTo);
  };

  const handleQuickCorridor = (c) => {
    setSearchFrom(c.from);
    setSearchTo(c.to);
    runSearch(c.from, c.to);
  };

  const handleSwap = () => {
    setSearchFrom(searchTo);
    setSearchTo(searchFrom);
  };

  const filteredRoutes = routes.filter((r) => {
    if (dayFilter === "weekdays") return r.frequency === "Daily" || r.frequency === "Weekdays";
    if (dayFilter === "weekends") return r.frequency === "Daily";
    return true;
  });

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 pb-16 md:pb-0 transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        {/* Search Form Card */}
        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
              {t("timetable.selectRoute")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 m-0">
              {t("timetable.cityBusTimetable")} · {t("timetable.terminalDepartures")}
            </p>
          </div>

          {/* Quick Town Corridor Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {POPULAR_CORRIDORS.map((c) => (
              <button
                key={`${c.from}-${c.to}`}
                type="button"
                onClick={() => handleQuickCorridor(c)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-100 hover:bg-blue-50 dark:bg-slate-800/80 dark:hover:bg-blue-950/50 text-slate-700 dark:text-slate-200 hover:text-[#0b1f4d] dark:hover:text-[#82a7eb] border border-slate-200/70 dark:border-slate-700/80 transition-colors"
              >
                {c.from} → {c.to}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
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
                    placeholder="e.g. Patiala"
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
                    placeholder="e.g. Chandigarh"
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

            {errorMsg && (
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                <AlertCircle size={15} />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <Search size={16} />
              <span>{loading ? "Finding buses..." : "Find Buses"}</span>
            </button>
          </form>
        </section>

        {/* Results */}
        {hasSearched && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  {searchFrom} → {searchTo}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                  {filteredRoutes.length} scheduled services · {new Date(searchDate).toLocaleDateString()}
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

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-28 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 p-5 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredRoutes.length > 0 ? (
              <div className="space-y-3">
                {filteredRoutes.map((route) => (
                  <div
                    key={route._id}
                    className="bg-white dark:bg-[#0d1526] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 shadow-2xs hover:border-[#4a78d8]/50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Service Meta */}
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0b1f4d] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                          <Bus size={18} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {route.busType}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                              {route.routeId}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {route.frequency} · Est. {route.duration}
                          </div>
                        </div>
                      </div>

                      {/* Times */}
                      <div className="flex items-center justify-between sm:justify-center gap-4 py-2 sm:py-0 border-y sm:border-y-0 border-slate-100 dark:border-slate-800/80">
                        <div>
                          <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                            {route.stops[0].scheduled}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {route.stops[0].name}
                          </div>
                        </div>

                        <div className="flex flex-col items-center px-2">
                          <span className="text-[10px] font-medium text-slate-400 mb-1">
                            {route.duration}
                          </span>
                          <div className="w-16 sm:w-24 h-px bg-slate-300 dark:bg-slate-700 relative">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#4a78d8] absolute right-0 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>

                        <div className="text-right sm:text-left">
                          <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                            {route.stops[route.stops.length - 1].scheduled}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {route.stops[route.stops.length - 1].name}
                          </div>
                        </div>
                      </div>

                      {/* Fare + Action */}
                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                        <div className="text-lg font-extrabold text-[#0b1f4d] dark:text-emerald-400 tabular-nums">
                          {route.fare}
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(user ? "/dashboard" : "/login")}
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
            ) : (
              <div className="bg-white dark:bg-[#0d1526] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-8 text-center text-sm text-slate-500">
                {t("timetable.noSchedule")}
              </div>
            )}
          </section>
        )}
      </main>

      <MobileBottomNav />
    </div>
  );
}
