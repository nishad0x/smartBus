import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  Search,
  Clock,
  MapPin,
  ChevronRight,
  ArrowLeft,
  WifiOff,
  LocateFixed,
  Bus,
  Route as RouteIcon,
  X,
  AlertCircle,
  Star,
  Users
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import useTheme from "../hooks/useTheme";
import useNetworkStatus from "../hooks/useNetworkStatus";
import { getRoutes, getStops, getLiveBuses } from "../api";
import {
  TIER2_DEMO_ROUTES,
  TIER2_DEMO_STOPS,
  TIER2_DEMO_BUSES
} from "../utils/api_mock";
import LocationTable from "./LocationTable";
import { useTranslation } from "react-i18next";

const FAVORITES_KEY = "smartbus_favorites_v1";

const fuzzyMatch = (str, pattern) => {
  if (!pattern || !str) return false;
  const s = String(str).toLowerCase().replace(/\s+/g, "");
  const p = String(pattern).toLowerCase().replace(/\s+/g, "");
  if (s.includes(p)) return true;
  let pIdx = 0;
  for (let i = 0; i < s.length && pIdx < p.length; i++) {
    if (s[i] === p[pIdx]) pIdx++;
  }
  return pIdx === p.length;
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return Infinity;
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
};

function buildFallbackData() {
  const routesWithStops = TIER2_DEMO_ROUTES.map((r) => ({
    ...r,
    stops: TIER2_DEMO_STOPS[r.routeId] || [],
  }));
  const flatStops = Object.values(TIER2_DEMO_STOPS).flat();
  return { routesData: routesWithStops, flatStops, busesData: TIER2_DEMO_BUSES };
}

function getOccupancyColor(occ) {
  if (occ === "Crowded" || occ === "High") {
    return "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300";
  }
  if (occ === "Filling Fast" || occ === "Medium") {
    return "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
  }
  return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
}

export default function CommuterSearch({ user, role }) {
  const { theme, toggleTheme } = useTheme();
  const { isOnline } = useNetworkStatus();
  const { t } = useTranslation();
  const location = useLocation();

  const [query, setQuery] = useState("");
  const [routeFilter, setRouteFilter] = useState("all"); // 'all' | 'city' | 'intercity'
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [buses, setBuses] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [activeTracking, setActiveTracking] = useState(null);
  const [selectedStopBoard, setSelectedStopBoard] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  const [usingCache, setUsingCache] = useState(!navigator.onLine);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [isSearchingNearby, setIsSearchingNearby] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    if (role === "operator" && buses.length > 0 && routes.length > 0 && !activeTracking) {
      const assignedBus = buses.find(
        (b) => b.operatorId?._id === user?._id || b.operatorId === user?._id || b.busId === user?.busId
      );
      if (assignedBus) {
        const assignedRoute = routes.find(
          (r) => r._id === assignedBus.routeId?._id || r._id === assignedBus.routeId || r.routeId === assignedBus.routeId
        );
        setActiveTracking({
          type: "bus",
          title: `Bus ${assignedBus.busId}`,
          subtitle: assignedRoute?.name || "Assigned Route",
          data: assignedBus,
          id: assignedBus._id || assignedBus.busId,
        });
      }
    }
  }, [role, user, buses, routes, activeTracking]);

  const hydrateFromCache = () => {
    try {
      const cache = JSON.parse(localStorage.getItem("smartbus_offline_tracker_cache"));
      if (cache && Array.isArray(cache.routes) && cache.routes.length > 0) {
        setRoutes(cache.routes);
        setStops(cache.stops || []);
        setBuses(cache.buses || []);
        setLastSyncTime(cache.timestamp);
        setUsingCache(true);
        return;
      }
    } catch (e) {
      console.error("Cache Hydration Failed", e);
    }
    const fb = buildFallbackData();
    setRoutes(fb.routesData);
    setStops(fb.flatStops);
    setBuses(fb.busesData);
    setLastSyncTime(Date.now());
    setUsingCache(true);
  };

  useEffect(() => {
    let mounted = true;

    async function loadTransitData() {
      setLoadingData(true);
      if (!navigator.onLine) {
        hydrateFromCache();
        if (mounted) setLoadingData(false);
        return;
      }

      try {
        const [rRes, bRes] = await Promise.all([getRoutes(), getLiveBuses()]);
        const rawRoutes = Array.isArray(rRes?.data || rRes) ? (rRes?.data || rRes) : [];
        const rawBuses = Array.isArray(bRes?.data || bRes) ? (bRes?.data || bRes) : [];

        const hydratedRoutes = await Promise.all(
          rawRoutes.map(async (r) => {
            const metaFallback = TIER2_DEMO_ROUTES.find((d) => d.routeId === r.routeId) || {};
            const enrichedRoute = { ...metaFallback, ...r };
            if (Array.isArray(r.stops) && r.stops.length > 0) return enrichedRoute;
            try {
              const sRes = await getStops(r.routeId || r._id);
              const stopsArr = Array.isArray(sRes?.data || sRes) ? (sRes?.data || sRes) : [];
              return {
                ...enrichedRoute,
                stops: stopsArr.length > 0 ? stopsArr : (TIER2_DEMO_STOPS[r.routeId] || []),
              };
            } catch {
              return { ...enrichedRoute, stops: TIER2_DEMO_STOPS[r.routeId] || [] };
            }
          })
        );

        const finalRoutes = hydratedRoutes.length > 0 ? hydratedRoutes : buildFallbackData().routesData;
        const finalBuses = rawBuses.length > 0 ? rawBuses : TIER2_DEMO_BUSES;

        const allStopsMap = new Map();
        finalRoutes.forEach((r) => {
          (r.stops || []).forEach((sRef) => {
            const stopObj = sRef.stopId && typeof sRef.stopId === "object" ? sRef.stopId : sRef;
            const name = stopObj.name_en || stopObj.name;
            const key = name ? name.toLowerCase() : (stopObj.stopId || stopObj._id);
            if (key && name) {
              const prev = allStopsMap.get(key);
              const routeIds = prev ? Array.from(new Set([...prev.routeIds, r.routeId])) : [r.routeId];
              allStopsMap.set(key, {
                ...stopObj,
                _id: stopObj._id || stopObj.stopId || key,
                name,
                routeId: stopObj.routeId || r.routeId,
                routeIds,
              });
            }
          });
        });
        const flatStops = Array.from(allStopsMap.values());

        if (!mounted) return;
        setRoutes(finalRoutes);
        setStops(flatStops);
        setBuses(finalBuses);
        setUsingCache(false);
        setLastSyncTime(Date.now());

        try {
          localStorage.setItem(
            "smartbus_offline_tracker_cache",
            JSON.stringify({
              routes: finalRoutes,
              stops: flatStops,
              buses: finalBuses,
              timestamp: Date.now(),
            })
          );
        } catch {
          // ignore
        }
      } catch (err) {
        console.warn("Network fetch failed, using cached/demo data", err);
        if (mounted) hydrateFromCache();
      } finally {
        if (mounted) setLoadingData(false);
      }
    }

    loadTransitData();

    try {
      const saved = JSON.parse(localStorage.getItem("smartbus_recent_searches")) || [];
      setRecentSearches(saved);
    } catch {
      setRecentSearches([]);
    }

    return () => {
      mounted = false;
    };
  }, []);

  // Support deep linking from Timetable (?route=CHD-LDH)
  useEffect(() => {
    if (routes.length === 0) return;
    const params = new URLSearchParams(location.search);
    const routeParam = params.get("route");
    if (routeParam) {
      const match = routes.find(
        (r) =>
          (r.routeId || "").toLowerCase() === routeParam.toLowerCase() ||
          fuzzyMatch(r.name, routeParam)
      );
      if (match) {
        setActiveTracking({
          type: "route",
          title: match.name,
          subtitle: `${match.routeId} · ${match.agency || "Transit"}`,
          data: match,
          id: match.routeId || match._id,
        });
      }
    }
  }, [location.search, routes]);

  const toggleFavorite = useCallback((favItem) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === favItem.id);
      const next = exists
        ? prev.filter((f) => f.id !== favItem.id)
        : [favItem, ...prev].slice(0, 6);
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (id) => favorites.some((f) => f.id === id),
    [favorites]
  );

  const saveRecentSearch = (item) => {
    const newRecent = [item, ...recentSearches.filter((i) => i.id !== item.id)].slice(0, 4);
    setRecentSearches(newRecent);
    try {
      localStorage.setItem("smartbus_recent_searches", JSON.stringify(newRecent));
    } catch {
      // ignore
    }
  };

  const showFeedback = (msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(""), 4000);
  };

  const handleSelect = (item) => {
    saveRecentSearch(item);
    if (item.type === "stop") {
      setSelectedStopBoard(item.data);
      setActiveTracking(null);
      return;
    }
    setSelectedStopBoard(null);
    setActiveTracking(item);
  };

  const handleNearbySearch = () => {
    if (!navigator.geolocation) {
      showFeedback("Location access is not available on this device.");
      return;
    }
    setIsSearchingNearby(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsSearchingNearby(false);
        const { latitude, longitude } = pos.coords;
        let closestStop = null;
        let minDistance = Infinity;

        stops.forEach((s) => {
          if (s.lat !== undefined && s.lng !== undefined) {
            const dist = calculateDistance(latitude, longitude, s.lat, s.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestStop = s;
            }
          }
        });

        if (closestStop) {
          setSelectedStopBoard({
            ...closestStop,
            distanceKm: minDistance.toFixed(1),
          });
          setActiveTracking(null);
        } else {
          showFeedback("No nearby bus stands with GPS coordinates found.");
        }
      },
      () => {
        setIsSearchingNearby(false);
        showFeedback("Location permission denied. Search your bus stand above.");
      },
      { timeout: 8000 }
    );
  };

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    const matchedRoutes = routes
      .filter((r) => fuzzyMatch(r.name, query) || fuzzyMatch(r.routeId, query) || fuzzyMatch(r.agency, query))
      .map((r) => {
        const stopCount = r.stops?.length || 0;
        const activeBuses = buses.filter((b) => b.routeId === r.routeId || b.routeId === r._id);
        return {
          type: "route",
          title: r.name,
          subtitle: `${r.routeId} · ${stopCount} stops${r.fareRange ? ` · ${r.fareRange}` : ""}`,
          data: r,
          id: r.routeId || r._id,
          isLive: activeBuses.length > 0,
        };
      });

    const matchedBuses = buses
      .filter((b) => {
        const route = routes.find((r) => r._id === b.routeId || r.routeId === b.routeId);
        const routeName = route ? route.name : "";
        return fuzzyMatch(`${b.busId} ${routeName}`, query);
      })
      .map((b) => {
        const route = routes.find((r) => r._id === b.routeId || r.routeId === b.routeId);
        return {
          type: "bus",
          title: b.busId,
          subtitle: `${route ? route.name : "Active Route"} · ${b.occupancy || "On Route"}`,
          data: b,
          id: b.busId,
          isLive: true,
        };
      });

    const matchedStops = stops
      .filter((s) => fuzzyMatch(s.name_en || s.name, query))
      .map((s) => ({
        type: "stop",
        title: s.name_en || s.name,
        subtitle: `Bus Stand · ${(s.routeIds?.length || 1)} route${(s.routeIds?.length || 1) > 1 ? "s" : ""}`,
        data: s,
        id: s.stopId || s._id || s.name,
        isLive: true,
      }));

    return [...matchedStops, ...matchedRoutes, ...matchedBuses].slice(0, 12);
  }, [query, routes, buses, stops]);

  const stopBoardDepartures = useMemo(() => {
    if (!selectedStopBoard) return [];
    const targetName = (selectedStopBoard.name_en || selectedStopBoard.name || "").toLowerCase();
    const matchingRoutes = routes.filter((r) =>
      (r.stops || []).some((s) => (s.name_en || s.name || "").toLowerCase() === targetName)
    );

    const list = [];
    matchingRoutes.forEach((r) => {
      const stopIdx = (r.stops || []).findIndex(
        (s) => (s.name_en || s.name || "").toLowerCase() === targetName
      );
      const routeBuses = buses.filter((b) => b.routeId === r.routeId || b.routeId === r._id);
      if (routeBuses.length > 0) {
        routeBuses.forEach((b, idx) => {
          const busStopIdx = typeof b.stopIndex === "number" ? b.stopIndex : 1;
          const stopsAway = Math.abs(stopIdx - busStopIdx);
          const etaMins = Math.max(2, stopsAway * 5 + idx * 3);
          list.push({
            bus: b,
            route: r,
            etaMins,
            occupancy: b.occupancy || "Seats Available",
          });
        });
      } else {
        list.push({
          bus: { busId: `${r.routeId}-1`, routeId: r.routeId, occupancy: "Scheduled" },
          route: r,
          etaMins: 14,
          occupancy: "Scheduled",
        });
      }
    });

    return list.sort((a, b) => a.etaMins - b.etaMins);
  }, [selectedStopBoard, routes, buses]);

  const filteredRoutes = useMemo(() => {
    if (routeFilter === "himachal") {
      return routes.filter((r) => r.region === "himachal" || (r.agency || "").includes("HRTC") || (r.routeId || "").startsWith("HRTC"));
    }
    if (routeFilter === "city") {
      return routes.filter((r) => r.region === "city" || (r.routeId || "").startsWith("CITY") || (r.busType || "").toLowerCase().includes("city"));
    }
    if (routeFilter === "north") {
      return routes.filter((r) => r.region === "north" || (!((r.agency || "").includes("HRTC")) && !(r.routeId || "").startsWith("CITY")));
    }
    return routes;
  }, [routes, routeFilter]);

  if (activeTracking) {
    return (
      <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors">
        <GovHeader
          onToggleTheme={toggleTheme}
          themeLabel={theme === "dark" ? "night" : "day"}
        />

        <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-20">
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTracking(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-colors"
            >
              <ArrowLeft size={14} />
              <span>{t("tracking.returnSearch")}</span>
            </button>

            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
                <WifiOff size={12} />
                <span>{t("tracking.offlineWarning")}</span>
              </span>
            )}
          </div>

          <LocationTable
            trackingData={activeTracking}
            allRoutes={routes}
            allStops={stops}
            allBuses={buses}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        {!isOnline && usingCache && lastSyncTime && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl px-4 py-3.5 flex items-start gap-3">
            <WifiOff size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                {t("search.offlineAlert")}
              </div>
              <div className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                {t("search.offlineDesc")} {new Date(lastSyncTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
              </div>
            </div>
          </div>
        )}

        {feedbackMsg && (
          <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs font-medium shadow-lg">
            <AlertCircle size={16} className="text-amber-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Search Hero */}
        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                {t("search.searchTitle")}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 m-0">
                {t("search.searchSubtitle")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNearbySearch}
              disabled={isSearchingNearby}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-950/80 text-[#0b1f4d] dark:text-[#82a7eb] border border-blue-200/70 dark:border-blue-800/60 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <LocateFixed size={15} className={isSearchingNearby ? "animate-spin" : ""} />
              <span>{isSearchingNearby ? t("search.searching") : t("search.findNearby")}</span>
            </button>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              className="w-full h-12 sm:h-13 pl-11 pr-11 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-base sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all placeholder:text-slate-400"
              placeholder={t("search.placeholder")}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setSelectedStopBoard(null);
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </section>

        {/* Stop Departure Board (Next Buses at This Bus Stand) */}
        {selectedStopBoard && (
          <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4a78d8] dark:text-[#82a7eb] uppercase tracking-wider">
                  <MapPin size={12} />
                  <span>Bus Stand Departures</span>
                  {selectedStopBoard.distanceKm && (
                    <span>· {selectedStopBoard.distanceKm} km away</span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 m-0">
                  {selectedStopBoard.name_en || selectedStopBoard.name}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    toggleFavorite({
                      type: "stop",
                      id: selectedStopBoard.stopId || selectedStopBoard._id || selectedStopBoard.name,
                      title: selectedStopBoard.name_en || selectedStopBoard.name,
                      subtitle: "Pinned Bus Stand",
                      data: selectedStopBoard,
                    })
                  }
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-amber-500 transition-colors"
                  aria-label="Pin bus stand"
                >
                  <Star
                    size={16}
                    className={
                      isFavorite(selectedStopBoard.stopId || selectedStopBoard._id || selectedStopBoard.name)
                        ? "fill-amber-400 text-amber-400"
                        : ""
                    }
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStopBoard(null)}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  aria-label="Close stop board"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {stopBoardDepartures.length > 0 ? (
              <div className="space-y-2.5">
                {stopBoardDepartures.map((dep, idx) => (
                  <button
                    key={`${dep.bus.busId}-${idx}`}
                    type="button"
                    onClick={() =>
                      handleSelect({
                        type: "route",
                        title: dep.route.name,
                        subtitle: `${dep.route.routeId} · ${dep.route.agency || "Transit"}`,
                        data: dep.route,
                        id: dep.route.routeId || dep.route._id,
                      })
                    }
                    className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800 hover:border-[#4a78d8] transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                          {dep.bus.busId}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${getOccupancyColor(dep.occupancy)}`}>
                          <Users size={10} />
                          {dep.occupancy}
                        </span>
                      </div>
                      <div className="font-semibold text-sm text-slate-900 dark:text-white mt-1 truncate">
                        {dep.route.name}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {dep.etaMins} min
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {dep.route.fareRange || "Track live"}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 py-4 text-center">
                No upcoming buses matched for this stop right now.
              </div>
            )}
          </section>
        )}

        {/* Search Results OR Favorites + Recent + Routes */}
        {query.trim() ? (
          <section className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              {t("search.searchResults")}
            </h2>
            {searchResults.length > 0 ? (
              <div className="space-y-2">
                {searchResults.map((item, idx) => (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 hover:border-[#4a78d8]/60 dark:hover:border-[#82a7eb]/50 transition-all text-left group shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#0b1f4d] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                        {item.type === "bus" ? (
                          <Bus size={18} />
                        ) : item.type === "stop" ? (
                          <MapPin size={18} />
                        ) : (
                          <RouteIcon size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm text-slate-900 dark:text-white truncate m-0">
                            {item.title}
                          </h3>
                          {item.isLive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 m-0">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      size={18}
                      className="text-slate-400 group-hover:text-[#4a78d8] dark:group-hover:text-[#82a7eb] group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-8 text-slate-500 dark:text-slate-400 text-sm">
                {t("search.noResults")} <span className="font-semibold text-slate-800 dark:text-slate-200">"{query}"</span>
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-6">
            {/* Pinned Favorites (1-Tap Daily Commute) */}
            {favorites.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-1.5">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  <span>Pinned Routes & Stops</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {favorites.map((fav) => (
                    <div
                      key={`fav-${fav.id}`}
                      className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-white dark:bg-[#0d1526] border border-amber-200/80 dark:border-amber-800/40 shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(fav)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                          {fav.type === "stop" ? <MapPin size={16} /> : <RouteIcon size={16} />}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                            {fav.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {fav.subtitle}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(fav)}
                        className="p-2 text-amber-400 hover:text-slate-400 transition-colors"
                        aria-label="Unpin"
                      >
                        <Star size={15} className="fill-current" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                  {t("search.recentSearches")}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recentSearches.map((item, idx) => (
                    <button
                      key={`recent-${idx}`}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 hover:border-[#4a78d8]/60 transition-all text-left group shadow-2xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                          <Clock size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* City & Intercity Routes */}
            <section className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 m-0">
                  {t("search.popularRoutes")}
                </h2>

                <div className="inline-flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800 self-start overflow-x-auto max-w-full no-scrollbar">
                  {[
                    { id: "all", label: "All" },
                    { id: "himachal", label: "Himachal (HRTC)" },
                    { id: "city", label: "City Shuttles" },
                    { id: "north", label: "North Region" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRouteFilter(tab.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        routeFilter === tab.id
                          ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-2xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-24 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 p-4 animate-pulse"
                    >
                      <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded mb-2" />
                      <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800/60 rounded" />
                    </div>
                  ))}
                </div>
              ) : filteredRoutes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {filteredRoutes.map((r) => {
                    const liveRouteBuses = buses.filter((b) => b.routeId === r.routeId || b.routeId === r._id);
                    const stopCount = r.stops?.length || 0;
                    const favId = r.routeId || r._id;
                    const favObj = {
                      type: "route",
                      title: r.name,
                      subtitle: `${r.routeId} · ${r.agency || "Transit"}`,
                      data: r,
                      id: favId,
                    };

                    return (
                      <div
                        key={favId}
                        className="flex items-center justify-between gap-2 p-4 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 hover:border-[#4a78d8]/60 dark:hover:border-[#82a7eb]/50 transition-all shadow-2xs"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelect(favObj)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                              {r.routeId}
                            </span>
                            {r.busType && (
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {r.busType}
                              </span>
                            )}
                            {liveRouteBuses.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {liveRouteBuses.length} live
                              </span>
                            )}
                          </div>
                          <div className="font-semibold text-sm text-slate-900 dark:text-white mt-1.5 truncate">
                            {r.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {r.fareRange || r.agency || "Transit"}
                            {r.frequency ? ` · ${r.frequency}` : ""}
                            {stopCount > 0 ? ` · ${stopCount} stops` : ""}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(favObj)}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-amber-400 dark:text-slate-600 dark:hover:text-amber-400 transition-colors shrink-0"
                          aria-label={`Pin ${r.name}`}
                        >
                          <Star
                            size={16}
                            className={isFavorite(favId) ? "fill-amber-400 text-amber-400" : ""}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-8 text-slate-500 text-xs">
                  {t("search.noRecent")}
                </div>
              )}
            </section>
          </div>
        )}

        <footer className="pt-2 pb-4 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-[#0d1526]/80 border border-slate-200/80 dark:border-slate-800/80 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d7b354]" />
            <span>{t("app.initiative")}</span>
          </span>
        </footer>
      </main>
    </div>
  );
}
