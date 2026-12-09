import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Radio,
  Square,
  Megaphone,
  AlertTriangle,
  CheckCircle2,
  Bus,
  Gauge,
  Users
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import useTheme from "../hooks/useTheme";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE, authHeaders } from "../api";
import { TIER2_DEMO_ROUTES } from "../utils/api_mock";

export default function OperatorDemo() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth() || {};
  const jwtBusId = user?.busId || "";

  const [busId, setBusId] = useState(jwtBusId || "HP-03-4102");
  const [routeId, setRouteId] = useState("HRTC-SML-CHD");
  const [direction, setDirection] = useState("outbound");
  const [occupancy, setOccupancy] = useState("Seats Available");
  const [speed, setSpeed] = useState(32);
  const [status, setStatus] = useState("Idle");
  const [busStatus, setBusStatus] = useState("On Route");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);

  const [toastMsg, setToastMsg] = useState("");
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [delayReason, setDelayReason] = useState("Traffic");

  const [isSharing, setIsSharing] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [geoErrTooltip, setGeoErrTooltip] = useState("");

  const [sessionStartTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  const watchIdRef = useRef(null);
  const lastSentRef = useRef(0);

  async function sendUpdate({ lat, lng }) {
    setErr("");
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/gps/update`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        credentials: "include",
        body: JSON.stringify({
          busId: busId.trim(),
          routeId: routeId.trim(),
          direction,
          occupancy,
          lat,
          lng,
          speed: Number(speed) || 0,
          busStatus,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || `GPS update failed: ${res.status}`);
      setStatus(`Synced at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`);
    } catch (e) {
      setErr(String(e?.message || e));
      setStatus("Sync Error");
    } finally {
      setSending(false);
    }
  }

  function handleAnnounce() {
    setToastMsg("Announcement sent: 'Approaching next bus stand. Please get ready.'");
    setTimeout(() => setToastMsg(""), 3500);
  }

  function handleReportDelayConfirm() {
    setToastMsg(`Delay reported: ${delayReason}`);
    setTimeout(() => setToastMsg(""), 4000);
    setShowDelayModal(false);
  }

  function start() {
    setErr("");
    setGeoErrTooltip("");
    if (!navigator.geolocation) {
      setErr("Location services are not supported on this device.");
      return;
    }
    if (!busId.trim()) {
      setErr("Bus ID is required before starting.");
      return;
    }

    setStatus("Starting GPS...");
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setIsSharing(true);
        setGpsAccuracy(Math.round(pos.coords.accuracy));

        const now = Date.now();
        if (now - lastSentRef.current < 2500) return;
        lastSentRef.current = now;
        sendUpdate({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (e) => {
        setIsSharing(false);
        setGpsAccuracy(null);
        if (e.code === 1) {
          setGeoErrTooltip("Location permission blocked. Please allow GPS access in your browser.");
        } else {
          setErr(e?.message || "Unable to read GPS signal.");
        }
        setStatus("Offline");
      },
      { enableHighAccuracy: true, maximumAge: 1500, timeout: 10000 }
    );
    watchIdRef.current = id;
  }

  function stop() {
    if (watchIdRef.current != null) {
      try {
        navigator.geolocation.clearWatch(watchIdRef.current);
      } catch {
        // ignore
      }
      watchIdRef.current = null;
    }
    setIsSharing(false);
    setGpsAccuracy(null);
    setStatus("Paused");
  }

  useEffect(() => () => stop(), []);

  const inputClass =
    "w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all";

  return (
    <div className="min-h-dvh bg-[#f8fafc] dark:bg-[#060b16] flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/track"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 no-underline hover:no-underline"
          >
            <ArrowLeft size={14} />
            <span>Back to Live View</span>
          </Link>

          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
              isSharing
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                : "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isSharing ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
              }`}
            />
            {isSharing ? "GPS Live" : "GPS Paused"}
          </span>
        </div>

        <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
          <div className="px-5 sm:px-7 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#0b1f4d] dark:text-[#82a7eb] flex items-center justify-center shrink-0">
                <Bus size={22} />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white m-0">
                  Driver Console
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                  Started {sessionStartTime} · {status}
                  {gpsAccuracy !== null ? ` (±${gpsAccuracy}m)` : ""}
                  {sending ? " · Updating..." : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Bus ID
                </label>
                <input
                  className={`${inputClass} ${jwtBusId ? "opacity-70 cursor-not-allowed" : ""}`}
                  value={busId}
                  onChange={(e) => setBusId(e.target.value)}
                  readOnly={!!jwtBusId}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Assigned Route
                </label>
                <select
                  className={inputClass}
                  value={routeId}
                  onChange={(e) => setRouteId(e.target.value)}
                >
                  {TIER2_DEMO_ROUTES.map((r) => (
                    <option key={r.routeId} value={r.routeId}>
                      {r.routeId} — {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Trip Direction
                </label>
                <select
                  className={inputClass}
                  value={direction}
                  onChange={(e) => setDirection(e.target.value)}
                >
                  <option value="outbound">Outbound</option>
                  <option value="return">Return Trip</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Speed (km/h)
                </label>
                <div className="relative">
                  <Gauge
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="number"
                    min="0"
                    className={`${inputClass} pl-9 tabular-nums`}
                    value={speed}
                    onChange={(e) => setSpeed(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Crowd / Occupancy Selector + Trip Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={13} />
                    Crowd / Seat Availability
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Seats Available", "Filling Fast", "Crowded"].map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccupancy(occ)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                        occupancy === occ
                          ? occ === "Crowded"
                            ? "bg-rose-600 text-white border-rose-600"
                            : occ === "Filling Fast"
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 dark:bg-[#081020] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Trip Status
                </label>
                <select
                  className={inputClass}
                  value={busStatus}
                  onChange={(e) => setBusStatus(e.target.value)}
                >
                  <option value="On Route">On Route</option>
                  <option value="Stopped">At Bus Stand</option>
                  <option value="Out of Service">Out of Service</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={start}
                disabled={isSharing}
                className="h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <Radio size={18} className={isSharing ? "animate-pulse" : ""} />
                <span>{isSharing ? "Broadcasting Live GPS" : "Start Live GPS"}</span>
              </button>

              <button
                type="button"
                onClick={stop}
                disabled={!isSharing}
                className="h-14 rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <Square size={16} />
                <span>Stop Broadcasting</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <button
                type="button"
                onClick={handleAnnounce}
                className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Megaphone size={16} className="text-[#4a78d8] dark:text-[#82a7eb]" />
                <span>Announce Next Stop</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDelayModal(true)}
                className="h-12 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <AlertTriangle size={16} />
                <span>Report Route Delay</span>
              </button>
            </div>

            {(err || geoErrTooltip) && (
              <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle size={18} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs font-medium text-rose-800 dark:text-rose-300">
                  {err || geoErrTooltip}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[999] bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-medium max-w-[90vw]">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {showDelayModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#0d1526] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="m-0 text-sm font-bold text-slate-900 dark:text-white">
                  Report Delay
                </h3>
                <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                  Notify commuters on this route
                </p>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 gap-2.5">
                {["Traffic", "Mechanical", "Weather", "Roadblock"].map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-semibold transition-colors ${
                      delayReason === r
                        ? "bg-amber-50 dark:bg-amber-950/30 border-amber-500 text-amber-800 dark:text-amber-300"
                        : "bg-slate-50 dark:bg-[#081020] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="delayReason"
                      value={r}
                      checked={delayReason === r}
                      onChange={(e) => setDelayReason(e.target.value)}
                      className="accent-amber-600"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                  onClick={() => setShowDelayModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors"
                  onClick={handleReportDelayConfirm}
                >
                  Send Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
