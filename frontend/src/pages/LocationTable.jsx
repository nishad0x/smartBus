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
  CheckCircle2,
  Star,
  ArrowLeftRight,
  Users,
  MessageCircle,
  RefreshCw
} from "lucide-react";
import { useTranslation } from "react-i18next";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { TIER2_DEMO_STOPS } from "../utils/api_mock";

const RouteMapView = lazy(() => import("../components/RouteMapView"));

function formatFreshness(ts) {
  if (!ts) return "Updated just now";
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
  if (diffSec < 15) return "Updated just now";
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const mins = Math.round(diffSec / 60);
  return `Updated ${mins}m ago`;
}

function occupancyBadge(occ) {
  if (occ === "Crowded" || occ === "High") return "bg-[#e41e3f] text-white";
  if (occ === "Filling Fast" || occ === "Medium") return "bg-[#f2a918] text-white";
  return "bg-[#31a24c] text-white";
}

export default function LocationTable({
  trackingData,
  allRoutes = [],
  allStops = [],
  allBuses = [],
  initialDirection = "outbound",
  isFavorite,
  onToggleFavorite
}) {
  const { t } = useTranslation();
  const { isOnline, dataSaver } = useNetworkStatus();

  const [direction, setDirection] = useState(initialDirection);
  const [selectedBusId, setSelectedBusId] = useState(
    trackingData.type === "bus" ? trackingData.data?.busId : null
  );
  const [currentStopIndex, setCurrentStopIndex] = useState(1);
  const [viewMode, setViewMode] = useState("timeline");
  const [toastMsg, setToastMsg] = useState("");
  const [lastPingAt, setLastPingAt] = useState(() => Date.now());
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const routeBuses = useMemo(() => {
    if (!activeRoute) return [];
    return allBuses.filter(
      (b) => b.routeId === activeRoute.routeId || b.routeId === activeRoute._id
    );
  }, [allBuses, activeRoute]);

  const activeBus = useMemo(() => {
    if (selectedBusId) {
      const found = routeBuses.find((b) => b.busId === selectedBusId);
      if (found) return found;
    }
    if (trackingData.type === "bus") return trackingData.data;
    return routeBuses[0] || null;
  }, [selectedBusId, routeBuses, trackingData]);

  const routeStops = useMemo(() => {
    const rawStops =
      Array.isArray(activeRoute?.stops) && activeRoute.stops.length > 0
        ? activeRoute.stops
        : TIER2_DEMO_STOPS[activeRoute?.routeId] || TIER2_DEMO_STOPS["HRTC-SML-CHD"];

    const normalized = rawStops.map((sRef, idx) => {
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

    return direction === "return" ? [...normalized].reverse() : normalized;
  }, [activeRoute, allStops, direction]);

  const safeCurrentIndex = Math.min(currentStopIndex, Math.max(0, routeStops.length - 1));

  useEffect(() => {
    if (routeStops.length <= 1) return;
    let internalIndex = typeof activeBus?.stopIndex === "number"
      ? Math.min(activeBus.stopIndex, routeStops.length - 1)
      : 1;
    const pollMs = dataSaver ? 9000 : 5500;

    const interval = setInterval(() => {
      internalIndex = internalIndex + 1 >= routeStops.length ? 0 : internalIndex + 1;
      setCurrentStopIndex(internalIndex);
      setLastPingAt(Date.now());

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
  }, [routeStops.length, activeRoute, activeBus?.stopIndex, dataSaver, triggerNotification]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastPingAt(Date.now());
      setIsRefreshing(false);
      showToast("Live ETA synced");
    }, 350);
  };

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
      <div className="text-center p-8 bg-white dark:bg-[#111b22] rounded-2xl border border-[#dee3e9] dark:border-[#22303c] text-[#5d6c7b] text-sm">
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
  const currentSpeed = isTerminal ? 0 : activeBus?.speed ? Math.round(activeBus.speed) : 38;
  const occupancy = activeBus?.occupancy || "Seats Available";

  const nextStop = isTerminal
    ? routeStops[safeCurrentIndex]
    : routeStops[safeCurrentIndex + 1] || routeStops[safeCurrentIndex];
  const nextEtaMins = isTerminal ? 0 : 5;

  const getDeterministicEtaLabel = (idx) => {
    if (idx < safeCurrentIndex) return t("tracking.passed");
    if (idx === safeCurrentIndex) return t("tracking.liveNow");
    const mins = (idx - safeCurrentIndex) * 5;
    return `in ${mins} ${t("tracking.mins")}`;
  };

  const shareMessage = `smartBus: ${activeBus?.busId || activeRouteId} (${activeRoute.name}) — Next stop: ${nextStop?.name}${!isTerminal ? ` in ~${nextEtaMins} min` : ""}.`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "smartBus Live Trip", text: shareMessage, url: window.location.href });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareMessage).catch(() => {});
      showToast("Trip status copied to clipboard");
    }
  };

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`, "_blank", "noopener,noreferrer");
  };

  const mapCoords = routeStops
    .filter((s) => typeof s.lat === "number" && typeof s.lng === "number")
    .map((s) => [s.lat, s.lng]);
  const busStop = routeStops[safeCurrentIndex];
  const busPos =
    typeof busStop?.lat === "number" && typeof busStop?.lng === "number"
      ? [busStop.lat, busStop.lng]
      : mapCoords[0] || [31.0972, 77.1476];

  const pinned = isFavorite ? isFavorite(activeRouteId) : false;

  return (
    <div className="w-full space-y-4 pb-16 md:pb-4">
      {toastMsg && (
        <div className="bg-[#0a1317] text-white rounded-full px-5 py-3 flex items-center gap-2.5 text-xs font-bold">
          <CheckCircle2 size={16} className="text-[#31a24c] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {globalAlarm && activeStopsAway > 0 && (
        <div className="bg-[#0a1317] text-white rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#f7b928] text-[#0a1317] flex items-center justify-center shrink-0">
              <BellRing size={17} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {t("tracking.alertSet")}: {globalAlarm.stopName}
              </div>
              <div className="text-[11px] text-white/75">
                {activeStopsAway} stop{activeStopsAway > 1 ? "s" : ""} away
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleAlarm(globalAlarm.stopId, globalAlarm.stopName, globalAlarm.stopIndex)}
            className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      <section className="bg-white dark:bg-[#111b22] rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
        <div className="px-5 sm:px-7 pt-6 pb-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="px-3 py-0.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0a1317] dark:text-white text-[11px] font-bold">
                {activeBus?.busId || activeRouteId}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${occupancyBadge(occupancy)}`}>
                <Users size={11} />
                {occupancy}
              </span>
              {activeRoute.fareRange && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] text-[11px] font-bold">
                  {activeRoute.fareRange}
                </span>
              )}
            </div>

            <h1 className="heading-editorial text-[20px] sm:text-[26px] font-medium text-[#0a1317] dark:text-white m-0 leading-snug">
              {activeRoute.name}
            </h1>
            <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 flex items-center gap-2 flex-wrap">
              <span>{activeRoute.busType || activeRoute.agency || "Public Transit"}</span>
              {activeRoute.frequency && <span>· {activeRoute.frequency}</span>}
              <span>· {formatFreshness(activeBus?.timestamp || lastPingAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleManualRefresh}
              className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] flex items-center justify-center text-[#1c1e21] dark:text-white"
              aria-label="Refresh telemetry"
              title="Refresh live status"
            >
              <RefreshCw size={15} className={isRefreshing ? "animate-spin" : ""} />
            </button>
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    type: "route",
                    id: activeRouteId,
                    title: activeRoute.name,
                    subtitle: `${activeRouteId} · ${activeRoute.fareRange || activeRoute.agency || "Transit"}`,
                    data: activeRoute,
                  })
                }
                className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] flex items-center justify-center text-[#5d6c7b] transition-colors"
                aria-label="Pin route"
              >
                <Star size={15} className={pinned ? "fill-[#f7b928] text-[#f7b928]" : ""} />
              </button>
            )}
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="w-10 h-10 sm:w-auto sm:px-4 rounded-full bg-[#31a24c] text-white flex items-center justify-center gap-1.5 text-xs font-bold transition-colors"
              title="Share on WhatsApp"
            >
              <MessageCircle size={15} />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white flex items-center justify-center transition-colors"
              aria-label="Share trip link"
              title={t("tracking.shareTrip")}
            >
              <Share2 size={15} />
            </button>
          </div>
        </div>

        {/* Multi-Bus Switcher + Direction Toggle */}
        <div className="px-5 sm:px-7 py-3 bg-[#f1f4f7] dark:bg-[#142029] border-b border-[#dee3e9] dark:border-[#22303c] flex flex-wrap items-center justify-between gap-2.5">
          {routeBuses.length > 1 ? (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-bold text-[#5d6c7b] mr-1">Active buses:</span>
              {routeBuses.map((b) => (
                <button
                  key={b.busId}
                  type="button"
                  onClick={() => {
                    setSelectedBusId(b.busId);
                    if (b.direction) setDirection(b.direction);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                    activeBus?.busId === b.busId
                      ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                      : "bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] text-[#1c1e21] dark:text-[#f1f4f7]"
                  }`}
                >
                  {b.busId}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
              Towards <span className="font-bold text-[#0a1317] dark:text-white">{routeStops[routeStops.length - 1]?.name}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDirection((d) => (d === "outbound" ? "return" : "outbound"))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] text-xs font-bold text-[#1c1e21] dark:text-white transition-colors"
          >
            <ArrowLeftRight size={13} />
            <span>{direction === "outbound" ? "Switch to Return" : "Return Trip"}</span>
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Next Stop Summary Card */}
          <div className="rounded-2xl bg-[#f1f4f7] dark:bg-[#142029] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5d6c7b] dark:text-[#9aa8b6]">
                {isTerminal ? t("tracking.tripCompleted") : t("tracking.nextStop")}
              </div>
              <div className="text-[22px] sm:text-[26px] font-bold text-[#0a1317] dark:text-white mt-0.5">
                {nextStop?.name}
              </div>
            </div>

            {!isTerminal && (
              <div className="flex items-baseline gap-1.5 sm:text-right shrink-0">
                <span className="text-xs font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
                  {t("tracking.expected")}
                </span>
                <span className="text-3xl font-bold text-[#0064e0] dark:text-[#3b8ef5] tabular-nums">
                  {nextEtaMins}
                </span>
                <span className="text-xs font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
                  {t("tracking.mins")}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[#5d6c7b] dark:text-[#9aa8b6] mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#0a1317] dark:text-white tabular-nums">
                <Navigation size={13} className="text-[#0064e0]" />
                {currentSpeed} km/h
              </span>
              <span className="tabular-nums">
                Stop {safeCurrentIndex + 1} of {routeStops.length}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#f1f4f7] dark:bg-[#19252e] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0064e0] dark:bg-[#3b8ef5] transition-all duration-500 ease-out"
                style={{ width: `${Math.max(6, progressPercentage)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode("timeline")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  viewMode === "timeline"
                    ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                    : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                }`}
              >
                <ListIcon size={14} />
                <span>{t("tracking.listView")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                  viewMode === "map"
                    ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                    : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                }`}
              >
                <MapIcon size={14} />
                <span>{t("tracking.mapView")}</span>
              </button>
            </div>
            <span className="text-[11px] text-[#8595a4] hidden sm:inline">
              Tap bell on upcoming stop for arrival alert
            </span>
          </div>
        </div>
      </section>

      {viewMode === "map" ? (
        <section className="bg-white dark:bg-[#111b22] rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
          {!isOnline || dataSaver ? (
            <div className="p-8 text-center space-y-3">
              <WifiOff size={24} className="mx-auto text-[#f2a918]" />
              <div className="text-sm font-bold text-[#0a1317] dark:text-white">
                Map paused in Offline / Data Saver mode
              </div>
              <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] max-w-sm mx-auto">
                Switch back to Timeline view to track stops and ETAs using minimal data.
              </p>
              <button
                type="button"
                onClick={() => setViewMode("timeline")}
                className="px-6 py-2.5 rounded-full bg-[#0064e0] text-white text-xs font-bold"
              >
                Open Timeline
              </button>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[340px] sm:h-[420px] flex items-center justify-center text-xs text-[#5d6c7b]">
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
        <section className="bg-white dark:bg-[#111b22] rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] p-5 sm:p-7">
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
                    !isLast ? "pb-4" : ""
                  }`}
                >
                  {!isLast && (
                    <div
                      className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                        isPast
                          ? "bg-[#31a24c]"
                          : isCurrent
                          ? "bg-[#0064e0]"
                          : "bg-[#dee3e9] dark:bg-[#25333f]"
                      }`}
                    />
                  )}

                  <div className="relative z-10 flex flex-col items-center pt-1.5 shrink-0">
                    {isCurrent ? (
                      <div className="w-8 h-8 rounded-full bg-[#0064e0] text-white flex items-center justify-center ring-4 ring-[#0064e0]/15">
                        <Bus size={15} />
                      </div>
                    ) : isPast ? (
                      <div className="w-8 h-8 rounded-full bg-[#31a24c] text-white flex items-center justify-center">
                        <Check size={14} strokeWidth={2.5} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#f1f4f7] dark:bg-[#142029] border border-[#ced0d4] dark:border-[#324250] text-[#1c1e21] dark:text-white flex items-center justify-center text-xs font-bold tabular-nums">
                        {idx + 1}
                      </div>
                    )}
                  </div>

                  <div
                    className={`flex-1 min-w-0 flex items-center justify-between gap-3 p-4 rounded-2xl border transition-colors ${
                      isCurrent
                        ? "bg-[#f1f4f7] dark:bg-[#142029] border-2 border-[#0143b5] dark:border-[#1876f2]"
                        : isPast
                        ? "bg-white dark:bg-[#111b22] border-[#dee3e9] dark:border-[#22303c] opacity-60"
                        : "bg-white dark:bg-[#111b22] border-[#dee3e9] dark:border-[#22303c]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#0a1317] dark:text-white truncate">
                        {stop.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] tabular-nums">
                          {stop.scheduled}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                            isCurrent
                              ? "bg-[#31a24c] text-white"
                              : isPast
                              ? "bg-[#f1f4f7] dark:bg-[#142029] text-[#5d6c7b]"
                              : "bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5]"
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
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          hasAlarm
                            ? "bg-[#0064e0] text-white"
                            : "bg-[#f1f4f7] dark:bg-[#142029] text-[#5d6c7b] hover:text-[#0064e0]"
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

      {/* Sticky Mobile Quick-Action Rail (Meta PDP Mobile Sticky Bar Pattern) */}
      <div className="md:hidden fixed bottom-[56px] inset-x-0 z-30 bg-white dark:bg-[#0a1317] border-t border-[#dee3e9] dark:border-[#22303c] px-4 py-2.5 shadow-[0_1px_4px_rgba(20,22,26,0.2)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6] truncate">
            {isTerminal ? "Arrived" : `Next · ${nextStop?.name}`}
          </div>
          <div className="text-sm font-bold text-[#0a1317] dark:text-white tabular-nums">
            {isTerminal ? "Final Stop" : `~${nextEtaMins} min · ${currentSpeed} km/h`}
          </div>
        </div>
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="px-4 py-2 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold shrink-0"
        >
          Share ETA
        </button>
      </div>
    </div>
  );
}
