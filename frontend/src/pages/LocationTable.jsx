import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Navigation,
  Bell,
  BellRing,
  Share2,
  Check,
  Bus,
  CheckCircle2,
  Star,
  ArrowLeftRight,
  Users,
  MessageCircle,
  RefreshCw,
  Phone
} from "lucide-react";
import { useTranslation } from "react-i18next";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { TIER2_DEMO_STOPS } from "../utils/api_mock";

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

function haversineKm(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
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
  const { dataSaver } = useNetworkStatus();

  const [direction, setDirection] = useState(initialDirection);
  const [selectedBusId, setSelectedBusId] = useState(
    trackingData.type === "bus" ? trackingData.data?.busId : null
  );
  const [currentStopIndex, setCurrentStopIndex] = useState(1);
  const [inTransitBetween, setInTransitBetween] = useState(true);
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
        enquiryPhone: sRef.enquiryPhone || hydrated.enquiryPhone || null,
        lat: hydrated.lat ?? sRef.lat,
        lng: hydrated.lng ?? sRef.lng,
      };
    });

    const ordered = direction === "return" ? [...normalized].reverse() : normalized;

    // Compute cumulative km markers cleanly without mutating inside map
    const withDistances = [];
    for (let i = 0; i < ordered.length; i++) {
      const stop = ordered[i];
      if (i === 0) {
        withDistances.push({ ...stop, km: 0 });
      } else {
        const prev = ordered[i - 1];
        const seg = haversineKm(prev.lat, prev.lng, stop.lat, stop.lng);
        const stepKm = seg !== null ? Math.max(2, Math.round(seg * 1.25)) : 14;
        withDistances.push({ ...stop, km: withDistances[i - 1].km + stepKm });
      }
    }
    return withDistances;
  }, [activeRoute, allStops, direction]);

  const safeCurrentIndex = Math.min(currentStopIndex, Math.max(0, routeStops.length - 1));

  useEffect(() => {
    if (routeStops.length <= 1) return;
    let internalIndex = typeof activeBus?.stopIndex === "number"
      ? Math.min(activeBus.stopIndex, routeStops.length - 1)
      : 1;
    let betweenFlag = true;
    const pollMs = dataSaver ? 9000 : 5000;

    const interval = setInterval(() => {
      if (betweenFlag && internalIndex < routeStops.length - 1) {
        betweenFlag = false;
        internalIndex += 1;
      } else {
        if (internalIndex >= routeStops.length - 1) {
          internalIndex = 0;
          betweenFlag = true;
        } else {
          betweenFlag = true;
        }
      }
      setCurrentStopIndex(internalIndex);
      setInTransitBetween(betweenFlag && internalIndex < routeStops.length - 1);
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
      showToast("Live timeline updated");
    }, 320);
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
  const isTerminal = safeCurrentIndex === totalSegments;
  const isMovingBetween = inTransitBetween && !isTerminal;
  const currentSpeed = isTerminal ? 0 : activeBus?.speed ? Math.round(activeBus.speed) : 38;
  const occupancy = activeBus?.occupancy || "Seats Available";

  const currentStand = routeStops[safeCurrentIndex];
  const nextStop = isTerminal
    ? routeStops[safeCurrentIndex]
    : routeStops[safeCurrentIndex + 1] || routeStops[safeCurrentIndex];

  const kmToNext = isTerminal
    ? 0
    : Math.max(1, Math.round((nextStop.km - currentStand.km) * (isMovingBetween ? 0.55 : 1)));
  const nextEtaMins = isTerminal ? 0 : Math.max(2, Math.round((kmToNext / Math.max(20, currentSpeed)) * 60));

  const getStopEtaLabel = (idx) => {
    if (idx < safeCurrentIndex) return "Departed · On Time";
    if (idx === safeCurrentIndex) {
      return isMovingBetween ? "Crossed just now" : "At Bus Stand now";
    }
    const kmAway = Math.max(1, routeStops[idx].km - currentStand.km - (isMovingBetween ? Math.round((nextStop.km - currentStand.km) * 0.45) : 0));
    const mins = Math.max(2, Math.round((kmAway / Math.max(22, currentSpeed)) * 60));
    return `Exp. in ${mins} ${t("tracking.mins")} · ${kmAway} km`;
  };

  const shareMessage = `smartBus: ${activeBus?.busId || activeRouteId} (${activeRoute.name}) — ${
    isTerminal
      ? `Reached ${nextStop?.name}`
      : isMovingBetween
      ? `Crossed ${currentStand?.name}, next ${nextStop?.name} in ~${nextEtaMins} min`
      : `At ${currentStand?.name}, next ${nextStop?.name} in ~${nextEtaMins} min`
  }.`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "smartBus Live Status", text: shareMessage, url: window.location.href });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareMessage).catch(() => {});
      showToast("Live status copied to clipboard");
    }
  };

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`, "_blank", "noopener,noreferrer");
  };

  const pinned = isFavorite ? isFavorite(activeRouteId) : false;

  return (
    <div className="w-full space-y-4 pb-28 md:pb-6">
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

      {/* Header + Where-is-my-Bus Live Banner */}
      <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
        <div className="px-4 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-[#dee3e9] dark:border-[#22303c] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2">
              <span className="px-3 py-1 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0a1317] dark:text-white text-[11px] font-bold">
                {activeBus?.busId || activeRouteId}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${occupancyBadge(occupancy)}`}>
                <Users size={11} />
                {occupancy}
              </span>
              {activeRoute.fareRange && (
                <span className="px-2.5 py-1 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] text-[11px] font-bold whitespace-nowrap">
                  {activeRoute.fareRange}
                </span>
              )}
            </div>

            <h1 className="heading-editorial text-[19px] sm:text-[26px] font-medium text-[#0a1317] dark:text-white m-0 leading-snug">
              {activeRoute.name}
            </h1>
            <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 flex items-center gap-x-2 gap-y-0.5 flex-wrap">
              <span>{activeRoute.busType || activeRoute.agency || "Public Transit"}</span>
              {activeRoute.frequency && <span>· {activeRoute.frequency}</span>}
              <span>· {formatFreshness(activeBus?.timestamp || lastPingAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleManualRefresh}
              className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] flex items-center justify-center text-[#1c1e21] dark:text-white"
              aria-label="Refresh live timeline"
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
              className="h-10 px-3.5 sm:px-4 rounded-full bg-[#31a24c] text-white flex items-center justify-center gap-1.5 text-xs font-bold transition-colors"
              title="Share on WhatsApp"
            >
              <MessageCircle size={15} />
              <span>WhatsApp</span>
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

        {/* Active Bus Switcher & Direction Bar */}
        <div className="px-4 sm:px-7 py-3 bg-[#f1f4f7] dark:bg-[#142029] border-b border-[#dee3e9] dark:border-[#22303c] flex flex-wrap items-center justify-between gap-2.5">
          {routeBuses.length > 1 ? (
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full no-scrollbar">
              <span className="text-[11px] font-bold text-[#5d6c7b] mr-1 shrink-0">Active buses:</span>
              {routeBuses.map((b) => (
                <button
                  key={b.busId}
                  type="button"
                  onClick={() => {
                    setSelectedBusId(b.busId);
                    if (b.direction) setDirection(b.direction);
                  }}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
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
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] text-xs font-bold text-[#1c1e21] dark:text-white transition-colors"
          >
            <ArrowLeftRight size={13} />
            <span>{direction === "outbound" ? "Switch to Return" : "Return Trip"}</span>
          </button>
        </div>

        {/* Live Bus Location Strip */}
        <div className="px-4 sm:px-7 py-4 bg-[#0064e0] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Navigation size={17} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                {isTerminal
                  ? "Trip Completed"
                  : isMovingBetween
                  ? `Crossed ${currentStand?.name}`
                  : `Stopped at ${currentStand?.name}`}
              </div>
              <div className="text-sm sm:text-base font-bold leading-snug">
                {isTerminal
                  ? `Reached ${nextStop?.name}`
                  : `Next: ${nextStop?.name} · in ~${nextEtaMins} min (${kmToNext} km)`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-white/15 tabular-nums">
              {currentSpeed} km/h
            </span>
            <span className="px-3 py-1 rounded-full bg-[#31a24c]">
              On Time
            </span>
          </div>
        </div>
      </section>

      {/* Where is my Train Style Vertical Route Timeline */}
      <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
        {/* Column Headers */}
        <div className="px-3.5 sm:px-7 py-3 bg-[#f1f4f7] dark:bg-[#142029] border-b border-[#dee3e9] dark:border-[#22303c] flex items-center text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5d6c7b] dark:text-[#9aa8b6]">
          <div className="w-[66px] sm:w-[92px] shrink-0">Time / Dist</div>
          <div className="w-8 sm:w-9 shrink-0 text-center">Track</div>
          <div className="flex-1 pl-2">Bus Stand & Status</div>
          <div className="w-10 text-right shrink-0">Alert</div>
        </div>

        <div className="px-3.5 sm:px-7 py-3 sm:py-4">
          {routeStops.map((stop, idx) => {
            const isPast = idx < safeCurrentIndex;
            const isCurrent = idx === safeCurrentIndex;
            const isFuture = idx > safeCurrentIndex;
            const isLast = idx === routeStops.length - 1;
            const showBusAtStop = isCurrent && !isMovingBetween;
            const showBusAfterStop = isCurrent && isMovingBetween && !isLast;
            const hasAlarm = alarms.some(
              (a) => a.stopId === stop.id && a.routeId === activeRouteId
            );

            return (
              <div key={`${stop.id}-${idx}`} className="relative">
                {/* Stop Row */}
                <div className="flex items-stretch">
                  {/* Left: Scheduled Time + KM */}
                  <div className="w-[66px] sm:w-[92px] shrink-0 py-3 pr-1.5 sm:pr-2 flex flex-col justify-center">
                    <span
                      className={`text-xs sm:text-[13px] font-bold tabular-nums ${
                        isPast
                          ? "text-[#8595a4]"
                          : isCurrent
                          ? "text-[#0064e0] dark:text-[#3b8ef5]"
                          : "text-[#0a1317] dark:text-white"
                      }`}
                    >
                      {stop.scheduled}
                    </span>
                    <span className="text-[11px] font-medium text-[#8595a4] tabular-nums mt-0.5">
                      {stop.km} km
                    </span>
                  </div>

                  {/* Center: Continuous Track Spine + Node */}
                  <div className="w-8 sm:w-9 shrink-0 relative flex flex-col items-center justify-center">
                    {/* Upper Spine */}
                    {idx > 0 && (
                      <div
                        className={`absolute top-0 bottom-1/2 w-[3px] -translate-x-1/2 left-1/2 ${
                          isPast || isCurrent
                            ? "bg-[#0064e0] dark:bg-[#3b8ef5]"
                            : "bg-[#dee3e9] dark:bg-[#25333f]"
                        }`}
                      />
                    )}
                    {/* Lower Spine */}
                    {!isLast && (
                      <div
                        className={`absolute top-1/2 bottom-0 w-[3px] -translate-x-1/2 left-1/2 ${
                          isPast || showBusAfterStop
                            ? "bg-[#0064e0] dark:bg-[#3b8ef5]"
                            : "bg-[#dee3e9] dark:bg-[#25333f]"
                        }`}
                      />
                    )}

                    {/* Node Indicator */}
                    <div className="relative z-10">
                      {showBusAtStop ? (
                        <div className="w-8 h-8 rounded-full bg-[#0064e0] text-white flex items-center justify-center ring-4 ring-[#0064e0]/20">
                          <Bus size={15} />
                        </div>
                      ) : isPast || (isCurrent && isMovingBetween) ? (
                        <div className="w-6 h-6 rounded-full bg-[#31a24c] text-white flex items-center justify-center">
                          <Check size={13} strokeWidth={2.8} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-white dark:bg-[#111b22] border-[3px] border-[#ced0d4] dark:border-[#324250]" />
                      )}
                    </div>
                  </div>

                  {/* Right: Stand Name + ETA + Enquiry + Alert */}
                  <div
                    className={`flex-1 min-w-0 pl-2.5 py-3 flex items-center justify-between gap-2 border-b ${
                      isLast && !showBusAfterStop ? "border-b-0" : "border-[#dee3e9]/70 dark:border-[#22303c]/70"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <span
                          className={`text-[13px] sm:text-[15px] font-bold leading-snug ${
                            isPast
                              ? "text-[#5d6c7b] dark:text-[#9aa8b6]"
                              : "text-[#0a1317] dark:text-white"
                          }`}
                        >
                          {stop.name}
                        </span>
                        {stop.enquiryPhone && (
                          <a
                            href={`tel:${stop.enquiryPhone.replace(/[^0-9+]/g, "")}`}
                            className="inline-flex items-center gap-1 min-h-[28px] px-2.5 py-1 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[10px] sm:text-[11px] font-bold text-[#0064e0] dark:text-[#3b8ef5] no-underline hover:no-underline shrink-0"
                            title={`Call ${stop.name} Enquiry`}
                          >
                            <Phone size={10} />
                            <span>{stop.enquiryPhone}</span>
                          </a>
                        )}
                      </div>

                      <div
                        className={`text-xs font-bold mt-0.5 tabular-nums ${
                          isPast
                            ? "text-[#8595a4]"
                            : showBusAtStop
                            ? "text-[#31a24c]"
                            : isCurrent && isMovingBetween
                            ? "text-[#0064e0] dark:text-[#3b8ef5]"
                            : "text-[#0064e0] dark:text-[#3b8ef5]"
                        }`}
                      >
                        {getStopEtaLabel(idx)}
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
                        <Bell size={15} className={hasAlarm ? "animate-pulse" : ""} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Moving Bus Segment Between Stops (Where is my Train signature!) */}
                {showBusAfterStop && (
                  <div className="flex items-stretch">
                    <div className="w-[66px] sm:w-[92px] shrink-0 py-2 pr-1.5 sm:pr-2 flex items-center">
                      <span className="text-[10px] font-bold text-[#0064e0] dark:text-[#3b8ef5] uppercase">
                        Live
                      </span>
                    </div>
                    <div className="w-8 sm:w-9 shrink-0 relative flex items-center justify-center py-2">
                      <div className="absolute top-0 bottom-1/2 w-[3px] -translate-x-1/2 left-1/2 bg-[#0064e0] dark:bg-[#3b8ef5]" />
                      <div className="absolute top-1/2 bottom-0 w-[3px] -translate-x-1/2 left-1/2 bg-[#dee3e9] dark:bg-[#25333f]" />
                      <div className="relative z-10 w-8 h-8 rounded-full bg-[#0064e0] text-white flex items-center justify-center ring-4 ring-[#0064e0]/20">
                        <Bus size={15} className="animate-pulse" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 pl-2 sm:pl-2.5 py-2 flex items-center">
                      <div className="w-full px-3 py-2 rounded-xl bg-[#f1f4f7] dark:bg-[#142029] border border-[#0064e0]/40 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-bold text-[#0a1317] dark:text-white leading-snug">
                          On the way to {nextStop?.name}
                        </span>
                        <span className="font-bold text-[#0064e0] dark:text-[#3b8ef5] tabular-nums shrink-0">
                          {kmToNext} km · ~{nextEtaMins} min
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Mobile Quick-Action Rail */}
      <div className="md:hidden fixed bottom-[calc(62px+env(safe-area-inset-bottom,0px))] inset-x-0 z-30 bg-white dark:bg-[#0a1317] border-t border-[#dee3e9] dark:border-[#22303c] px-4 py-2.5 shadow-[0_1px_4px_rgba(20,22,26,0.2)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6] truncate">
            {isTerminal ? "Arrived" : `Next · ${nextStop?.name}`}
          </div>
          <div className="text-sm font-bold text-[#0a1317] dark:text-white tabular-nums">
            {isTerminal ? "Final Stop" : `~${nextEtaMins} min · ${kmToNext} km`}
          </div>
        </div>
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="min-h-[38px] px-4 py-2 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold shrink-0"
        >
          Share ETA
        </button>
      </div>
    </div>
  );
}
