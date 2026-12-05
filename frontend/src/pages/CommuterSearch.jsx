import React, { useState, useEffect, useMemo } from "react";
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
  AlertCircle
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

export default function CommuterSearch({ user, role }) {
  const { theme, toggleTheme } = useTheme();
  const { isOnline, dataSaver } = useNetworkStatus();
  const { t } = useTranslation();

  const [query, setQuery] = useState("");
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [buses, setBuses] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [activeTracking, setActiveTracking] = useState(null);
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

        // Hydrate stops per route if not embedded on the route object
        const hydratedRoutes = await Promise.all(
          rawRoutes.map(async (r) => {
            if (Array.isArray(r.stops) && r.stops.length > 0) return r;
            try {
              const sRes = await getStops(r.routeId || r._id);
              const stopsArr = Array.isArray(sRes?.data || sRes) ? (sRes?.data || sRes) : [];
              return {
                ...r,
                stops: stopsArr.length > 0 ? stopsArr : (TIER2_DEMO_STOPS[r.routeId] || []),
              };
            } catch {
              return { ...r, stops: TIER2_DEMO_STOPS[r.routeId] || [] };
            }
          })
        );

        const finalRoutes = hydratedRoutes.length > 0 ? hydratedRoutes : buildFallbackData().routesData;
        const finalBuses = rawBuses.length > 0 ? rawBuses : TIER2_DEMO_BUSES;

        const allStopsMap = new Map();
        finalRoutes.forEach((r) => {
          (r.stops || []).forEach((sRef) => {
            const stopObj = sRef.stopId && typeof sRef.stopId === "object" ? sRef.stopId : sRef;
            const key = stopObj.stopId || stopObj._id || stopObj.name_en || stopObj.name;
            if (key && (stopObj.name_en || stopObj.name)) {
              allStopsMap.set(key, {
                ...stopObj,
                _id: stopObj._id || stopObj.stopId || key,
                name: stopObj.name_en || stopObj.name,
                routeId: stopObj.routeId || r.routeId,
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
          // ignore storage errors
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
          const nearbyRoute = routes.find(
            (r) =>
              r.routeId === closestStop.routeId ||
              (r.stops || []).some((st) => {
                const refId = st.stopId?._id || st.stopId || st._id;
                return refId === closestStop._id || refId === closestStop.stopId;
              })
          );

          if (nearbyRoute) {
            handleSelect({
              type: "route",
              title: nearbyRoute.name,
              subtitle: `Nearest stop: ${closestStop.name_en || closestStop.name} (${minDistance.toFixed(1)} km away)`,
              data: nearbyRoute,
              id: nearbyRoute.routeId || nearbyRoute._id,
            });
          } else {
            showFeedback(`Closest stop is ${closestStop.name_en || closestStop.name}, no active route linked yet.`);
          }
        } else {
          showFeedback("No nearby bus stands with GPS coordinates found.");
        }
      },
      () => {
        setIsSearchingNearby(false);
        showFeedback("Location permission denied. Enable GPS or search your town above.");
      },
      { timeout: 8000 }
    );
  };

  const handleSelect = (item) => {
    saveRecentSearch(item);
    setActiveTracking(item);
  };

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    const matchedRoutes = routes
      .filter((r) => fuzzyMatch(r.name, query) || fuzzyMatch(r.routeId, query) || fuzzyMatch(r.agency, query))
      .map((r) => {
        const stopCount = r.stops?.length || 0;
        const activeBus = buses.find((b) => b.routeId === r.routeId || b.routeId === r._id);
        return {
          type: "route",
          title: r.name,
          subtitle: `${r.routeId || "Route"} · ${stopCount} stops${activeBus ? ` · ${activeBus.busId} live` : ""}`,
          data: r,
          id: r.routeId || r._id,
          isLive: Boolean(activeBus),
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
          subtitle: `${route ? route.name : "Active Route"} · ${b.busStatus || "On Route"}`,
          data: b,
          id: b.busId,
          isLive: true,
        };
      });

    const matchedStops = stops
      .filter((s) => fuzzyMatch(s.name_en || s.name, query))
      .map((s) => {
        const parentRoute = routes.find(
          (r) =>
            r.routeId === s.routeId ||
            (r.stops || []).some((st) => (st.stopId || st._id) === (s.stopId || s._id))
        );
        return {
          type: "stop",
          title: s.name_en || s.name,
          subtitle: parentRoute ? `Stop on ${parentRoute.name}` : "Bus Stop",
          data: parentRoute || s,
          id: s.stopId || s._id,
          isLive: Boolean(parentRoute),
        };
      });

    return [...matchedRoutes, ...matchedBuses, ...matchedStops].slice(0, 10);
  }, [query, routes, buses, stops]);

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

            {(!isOnline || dataSaver) && (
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
        {/* Offline Banner */}
        {(!isOnline || usingCache) && lastSyncTime && !isOnline && (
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

        {/* Inline Feedback Toast */}
        {feedbackMsg && (
          <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs font-medium shadow-lg">
            <AlertCircle size={16} className="text-amber-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Minimal Search Hero */}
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
              onChange={(e) => setQuery(e.target.value)}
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

        {/* Search Results OR Recent + Popular Routes */}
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

            {/* Popular Town & Intercity Routes */}
            <section className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                {t("search.popularRoutes")}
              </h2>

              {loadingData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-20 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 p-4 animate-pulse"
                    >
                      <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded mb-2" />
                      <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800/60 rounded" />
                    </div>
                  ))}
                </div>
              ) : routes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {routes.map((r) => {
                    const liveBus = buses.find((b) => b.routeId === r.routeId || b.routeId === r._id);
                    const stopCount = r.stops?.length || 0;
                    return (
                      <button
                        key={r.routeId || r._id}
                        type="button"
                        onClick={() =>
                          handleSelect({
                            type: "route",
                            title: r.name,
                            subtitle: `${r.routeId || "Route"} · ${r.agency || "Public Transit"}`,
                            data: r,
                            id: r.routeId || r._id,
                          })
                        }
                        className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 hover:border-[#4a78d8]/60 dark:hover:border-[#82a7eb]/50 transition-all text-left group shadow-2xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                              {r.routeId}
                            </span>
                            {liveBus && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {liveBus.busId}
                              </span>
                            )}
                          </div>
                          <div className="font-semibold text-sm text-slate-900 dark:text-white mt-1.5 truncate">
                            {r.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {r.agency || "Transit Service"} {stopCount > 0 ? `· ${stopCount} stops` : ""}
                          </div>
                        </div>
                        <ChevronRight
                          size={18}
                          className="text-slate-400 group-hover:text-[#4a78d8] dark:group-hover:text-[#82a7eb] group-hover:translate-x-0.5 transition-all shrink-0"
                        />
                      </button>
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
      </main>
    </div>
  );
}
