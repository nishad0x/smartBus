import React, { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from "react";
import {
  Navigation,
  Bell,
  BellRing,
  Share2,
  Map as MapIcon,
  List as ListIcon,
  Check,
  Bus,
  WifiOff,
  CheckCircle2
} from "lucide-react";
import { useTranslation } from "react-i18next";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { TIER2_DEMO_STOPS } from "../utils/api_mock";

const RouteMapView = lazy(() => import("../components/RouteMapView"));

export default function LocationTable({ trackingData, allRoutes = [], allStops = [], allBuses = [] }) {
  const { t } = useTranslation();
  const { isOnline, dataSaver } = useNetworkStatus();

  const [currentStopIndex, setCurrentStopIndex] = useState(1);
  const [viewMode, setViewMode] = useState("timeline");
  const [toastMsg, setToastMsg] = useState("");

  const [alarms, setAlarms] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("smartbus_alarms")) || [];
    } catch {
      return [];
    }
  });

  const alarmsRef = useRef(alarms);
  useEffect(() => {
    alarmsRef.current = alarms;
  }, [alarms]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  }, []);

  const triggerNotification = useCallback(
    (title, body) => {
      showToast(`${title}: ${body}`);
      if (!("Notification" in window)) return;
      if (Notification.permission === "granted") {
        navigator.serviceWorker?.ready
          .then((sw) => {
            sw.showNotification(title, { body, icon: "/pwa-192x192.png" });
          })
          .catch(() => {
            new Notification(title, { body });
          });
      }
    },
    [showToast]
  );

  const activeRoute = useMemo(() => {
    if (trackingData.type === "route") return trackingData.data;
    return allRoutes.find(
      (r) =>
        r._id === trackingData.data?.routeId ||
        r.routeId === trackingData.data?.routeId
    );
  }, [trackingData, allRoutes]);

  const activeBus = useMemo(() => {
    if (trackingData.type === "bus") return trackingData.data;
    return allBuses.find(
      (b) =>
        b.routeId === activeRoute?.routeId ||
        b.routeId === activeRoute?._id
    );
  }, [trackingData, allBuses, activeRoute]);

  const routeStops = useMemo(() => {
    const rawStops =
      Array.isArray(activeRoute?.stops) && activeRoute.stops.length > 0
        ? activeRoute.stops
        : TIER2_DEMO_STOPS[activeRoute?.routeId] || TIER2_DEMO_STOPS["CHD-LDH"];

    return rawStops.map((sRef, idx) => {
      const sId =
        typeof sRef === "string"
          ? sRef
          : sRef.stopId?._id || sRef.stopId || sRef._id || `stop-${idx}`;
      const hydrated =
        allStops.find((s) => s._id === sId || s.stopId === sId) || sRef;
      return {
        id: sId,
        name: hydrated.name_en || hydrated.name || sRef.name_en || sRef.name || `Stop ${idx + 1}`,
        scheduled:
          sRef.scheduled ||
          hydrated.scheduled ||
          `${8 + Math.floor(idx / 2)}:${idx % 2 === 0 ? "00" : "30"} AM`,
        lat: hydrated.lat ?? sRef.lat,
        lng: hydrated.lng ?? sRef.lng,
      };
    });
  }, [activeRoute, allStops]);

  const safeCurrentIndex = Math.min(currentStopIndex, Math.max(0, routeStops.length - 1));

  useEffect(() => {
    if (routeStops.length <= 1) return;
    let internalIndex = 1;
    if (internalIndex >= routeStops.length) internalIndex = 0;
    const pollMs = dataSaver ? 9000 : 5500;

    const interval = setInterval(() => {
      internalIndex = internalIndex + 1 >= routeStops.length ? 0 : internalIndex + 1;
      setCurrentStopIndex(internalIndex);

      const currentRouteId = activeRoute?.routeId || activeRoute?._id;
      let modified = false;
      const nextAlarms = alarmsRef.current.map((a) => {
        if (a.routeId === currentRouteId && !a.triggered) {
          const stopsAway = a.stopIndex - internalIndex;
          if (stopsAway <= 2 && stopsAway > 0) {
            triggerNotification(
              "Bus Approaching",
              `${a.stopName} is ${stopsAway} stop${stopsAway > 1 ? "s" : ""} away.`
            );
            modified = true;
            return { ...a, triggered: true };
          } else if (stopsAway <= 0) {
            modified = true;
            return { ...a, triggered: true };
          }
        }
        return a;
      });

      if (modified) {
        const activeRemaining = nextAlarms.filter((a) => !a.triggered);
        setAlarms(activeRemaining);
        try {
          localStorage.setItem("smartbus_alarms", JSON.stringify(activeRemaining));
        } catch {
          // ignore
        }
      }
    }, pollMs);

    return () => clearInterval(interval);
  }, [routeStops.length, activeRoute, dataSaver, triggerNotification]);

  const toggleAlarm = async (stopId, stopName, targetIndex) => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission().catch(() => {});
    }

    const currentRouteId = activeRoute?.routeId || activeRoute?._id;
    const existingIdx = alarms.findIndex(
      (a) => a.stopId === stopId && a.routeId === currentRouteId
    );

    let next;
    if (existingIdx > -1) {
      next = alarms.filter((_, i) => i !== existingIdx);
      showToast(`Alert removed for ${stopName}`);
    } else {
      next = [
        ...alarms,
        { routeId: currentRouteId, stopId, stopName, stopIndex: targetIndex, triggered: false },
      ];
      showToast(`Alert set for ${stopName}`);
    }

    setAlarms(next);
    try {
      localStorage.setItem("smartbus_alarms", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  if (!activeRoute) {
    return (
      <div className="text-center p-8 bg-white dark:bg-[#0d1526] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-sm">
        Unable to load route details. Please return and select another route.
      </div>
    );
  }

  const activeRouteId = activeRoute.routeId || activeRoute._id;
  const globalAlarm = alarms.find((a) => a.routeId === activeRouteId);
  const activeStopsAway = globalAlarm ? globalAlarm.stopIndex - safeCurrentIndex : null;

  const totalSegments = Math.max(1, routeStops.length - 1);
  const progressPercentage = Math.min(100, Math.max(0, (safeCurrentIndex / totalSegments) * 100));
  const isTerminal = safeCurrentIndex === totalSegments;
  const currentSpeed = isTerminal ? 0 : activeBus?.speed ? Math.round(activeBus.speed) : 44;

  const nextStop = isTerminal
    ? routeStops[safeCurrentIndex]
    : routeStops[safeCurrentIndex + 1] || routeStops[safeCurrentIndex];
  const nextEtaMins = isTerminal ? 0 : 6;

  const getDeterministicEtaLabel = (idx) => {
    if (idx < safeCurrentIndex) return t("tracking.passed");
    if (idx === safeCurrentIndex) return t("tracking.liveNow");
    const mins = (idx - safeCurrentIndex) * 6;
    return `in ${mins} ${t("tracking.mins")}`;
  };

  const handleShare = async () => {
    const text = `smartBus live update: ${activeRoute.name} (${activeBus?.busId || activeRouteId}). Next stop: ${nextStop?.name}${!isTerminal ? ` in ~${nextEtaMins} min` : ""}.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "smartBus Live Trip", text, url: window.location.href });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text).catch(() => {});
      showToast("Trip status copied to clipboard");
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`);
    }
  };

  const mapCoords = routeStops
    .filter((s) => typeof s.lat === "number" && typeof s.lng === "number")
    .map((s) => [s.lat, s.lng]);
  const busStop = routeStops[safeCurrentIndex];
  const busPos =
    typeof busStop?.lat === "number" && typeof busStop?.lng === "number"
      ? [busStop.lat, busStop.lng]
      : mapCoords[0] || [30.7333, 76.7794];

  return (
    <div className="w-full space-y-4">
      {toastMsg && (
        <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs font-medium shadow-lg">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {globalAlarm && activeStopsAway > 0 && (
        <div className="bg-[#0b1f4d] dark:bg-[#152852] border border-[#d7b354]/40 text-white rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#d7b354]/20 text-[#d7b354] flex items-center justify-center shrink-0">
              <BellRing size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {t("tracking.alertSet")}: {globalAlarm.stopName}
              </div>
              <div className="text-[11px] text-blue-100/80">
                {activeStopsAway} stop{activeStopsAway > 1 ? "s" : ""} away
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleAlarm(globalAlarm.stopId, globalAlarm.stopName, globalAlarm.stopIndex)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold">
                {activeBus?.busId || activeRouteId}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  currentSpeed > 0
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    currentSpeed > 0 ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                  }`}
                />
                {isTerminal
                  ? t("tracking.tripCompleted")
                  : currentSpeed > 0
                  ? t("tracking.onTime")
                  : t("tracking.atStop")}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white m-0 leading-snug">
              {activeRoute.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors shrink-0"
          >
            <Share2 size={14} />
            <span className="hidden sm:inline">{t("tracking.shareTrip")}</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {isTerminal ? t("tracking.tripCompleted") : t("tracking.nextStop")}
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[#0b1f4d] dark:text-[#82a7eb] mt-0.5">
                {nextStop?.name}
              </div>
            </div>

            {!isTerminal && (
              <div className="flex items-baseline gap-1.5 sm:text-right shrink-0">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t("tracking.expected")}
                </span>
                <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {nextEtaMins}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t("tracking.mins")}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#0b1f4d] dark:text-[#82a7eb] font-semibold tabular-nums">
                <Navigation size={13} />
                {currentSpeed} km/h
              </span>
              <span className="tabular-nums">
                Stop {safeCurrentIndex + 1} of {routeStops.length}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0b1f4d] to-[#4a78d8] dark:from-[#4a78d8] dark:to-[#82a7eb] transition-all duration-700 ease-out"
                style={{ width: `${Math.max(6, progressPercentage)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="inline-flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode("timeline")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === "timeline"
                    ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <ListIcon size={14} />
                <span>{t("tracking.listView")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === "map"
                    ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <MapIcon size={14} />
                <span>{t("tracking.mapView")}</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Tap bell on upcoming stop for arrival alert
            </span>
          </div>
        </div>
      </section>

      {viewMode === "map" ? (
        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xs">
          {!isOnline || dataSaver ? (
            <div className="p-8 text-center space-y-2">
              <WifiOff size={24} className="mx-auto text-amber-500" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Map paused in Offline / Data Saver mode
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Switch back to Timeline view to track stops and ETAs using minimal data.
              </p>
              <button
                type="button"
                onClick={() => setViewMode("timeline")}
                className="mt-2 px-4 py-2 rounded-xl bg-[#0b1f4d] text-white text-xs font-semibold"
              >
                Open Timeline
              </button>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[340px] sm:h-[420px] flex items-center justify-center text-xs text-slate-400">
                  Loading map...
                </div>
              }
            >
              <RouteMapView
                busPos={busPos}
                mapCoords={mapCoords}
                routeStops={routeStops}
                activeBusLabel={activeBus?.busId || activeRoute.name}
                currentSpeed={currentSpeed}
              />
            </Suspense>
          )}
        </section>
      ) : (
        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs p-4 sm:p-6">
          <div className="relative">
            {routeStops.map((stop, idx) => {
              const isPast = idx < safeCurrentIndex;
              const isCurrent = idx === safeCurrentIndex;
              const isFuture = idx > safeCurrentIndex;
              const isLast = idx === routeStops.length - 1;
              const hasAlarm = alarms.some(
                (a) => a.stopId === stop.id && a.routeId === activeRouteId
              );

              return (
                <div
                  key={`${stop.id}-${idx}`}
                  className={`relative flex items-stretch gap-3.5 sm:gap-4 ${
                    !isLast ? "pb-5" : ""
                  }`}
                >
                  {!isLast && (
                    <div
                      className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                        isPast
                          ? "bg-emerald-400/70"
                          : isCurrent
                          ? "bg-gradient-to-b from-emerald-500 to-slate-200 dark:to-slate-700"
                          : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                  )}

                  <div className="relative z-10 flex flex-col items-center pt-1 shrink-0">
                    {isCurrent ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md ring-4 ring-emerald-500/20">
                        <Bus size={15} />
                      </div>
                    ) : isPast ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Check size={14} strokeWidth={2.5} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-bold tabular-nums">
                        {idx + 1}
                      </div>
                    )}
                  </div>

                  <div
                    className={`flex-1 min-w-0 flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
                      isCurrent
                        ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60"
                        : isPast
                        ? "bg-slate-50/50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/50 opacity-65"
                        : "bg-white dark:bg-[#081020]/60 border-slate-200/70 dark:border-slate-800/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {stop.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {stop.scheduled}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                            isCurrent
                              ? "bg-emerald-500 text-white"
                              : isPast
                              ? "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                              : "bg-blue-50 dark:bg-blue-950/50 text-[#4a78d8] dark:text-[#82a7eb]"
                          }`}
                        >
                          {getDeterministicEtaLabel(idx)}
                        </span>
                      </div>
                    </div>

                    {isFuture && (
                      <button
                        type="button"
                        onClick={() => toggleAlarm(stop.id, stop.name, idx)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors border ${
                          hasAlarm
                            ? "bg-[#0b1f4d] text-white border-[#0b1f4d] dark:bg-[#4a78d8] dark:border-[#4a78d8]"
                            : "bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-[#4a78d8] hover:text-[#4a78d8]"
                        }`}
                        aria-label={hasAlarm ? `Remove alert for ${stop.name}` : `Alert me before ${stop.name}`}
                        title={hasAlarm ? t("tracking.alertSet") : t("tracking.notifyStop")}
                      >
                        <Bell size={16} className={hasAlarm ? "animate-pulse" : ""} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
