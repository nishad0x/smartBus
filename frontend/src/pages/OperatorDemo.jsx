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
    "w-full h-11 px-3.5 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-sm font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]";

  return (
    <div className="min-h-dvh bg-white dark:bg-[#0a1317] flex flex-col font-sans text-[#1c1e21] dark:text-[#f1f4f7] transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter flex-1 w-full max-w-[1040px] mx-auto px-3 sm:px-6 py-4 sm:py-8 pb-8 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/track"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] text-xs font-bold text-[#1c1e21] dark:text-white no-underline hover:no-underline"
          >
            <ArrowLeft size={14} />
            <span>Back to Live View</span>
          </Link>

          <span
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold ${
              isSharing
                ? "bg-[#31a24c] text-white"
                : "bg-[#f1f4f7] dark:bg-[#142029] text-[#5d6c7b] dark:text-[#9aa8b6]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isSharing ? "bg-white animate-pulse" : "bg-[#8595a4]"
              }`}
            />
            {isSharing ? "GPS Live" : "GPS Paused"}
          </span>
        </div>

        <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
          <div className="px-4 sm:px-7 py-4 sm:py-5 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] flex items-center justify-center shrink-0">
                <Bus size={20} />
              </div>
              <div>
                <h1 className="heading-editorial text-[20px] sm:text-[24px] font-medium text-[#0a1317] dark:text-white m-0">
                  Driver Console
                </h1>
                <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] m-0">
                  Started {sessionStartTime} · {status}
                  {gpsAccuracy !== null ? ` (±${gpsAccuracy}m)` : ""}
                  {sending ? " · Updating..." : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-7 space-y-5 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                  Speed (km/h)
                </label>
                <div className="relative">
                  <Gauge
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6c7b] pointer-events-none"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                      className={`min-h-[44px] py-2 px-1.5 sm:px-2 rounded-lg text-xs font-bold leading-tight border transition-colors ${
                        occupancy === occ
                          ? "bg-white dark:bg-[#142029] text-[#0143b5] dark:text-[#3b8ef5] border-2 border-[#0143b5] dark:border-[#1876f2]"
                          : "bg-white dark:bg-[#0a1317] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                      }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                className="h-13 rounded-full bg-[#0064e0] active:bg-[#0457cb] disabled:bg-[#bcc0c4] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <Radio size={18} className={isSharing ? "animate-pulse" : ""} />
                <span>{isSharing ? "Broadcasting Live GPS" : "Start Live GPS"}</span>
              </button>

              <button
                type="button"
                onClick={stop}
                disabled={!isSharing}
                className="h-13 rounded-full bg-[#e41e3f] disabled:bg-[#bcc0c4] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2.5"
              >
                <Square size={15} />
                <span>Stop Broadcasting</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#dee3e9] dark:border-[#22303c]">
              <button
                type="button"
                onClick={handleAnnounce}
                className="h-11 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0a1317] dark:text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Megaphone size={15} className="text-[#0064e0]" />
                <span>Announce Next Stop</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDelayModal(true)}
                className="h-11 rounded-full bg-[#f7b928] text-[#0a1317] font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <AlertTriangle size={15} />
                <span>Report Route Delay</span>
              </button>
            </div>

            {(err || geoErrTooltip) && (
              <div className="bg-[#f0284a]/5 border border-[#f0284a] rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle size={18} className="text-[#f0284a] shrink-0 mt-0.5" />
                <div className="text-xs font-bold text-[#f0284a]">
                  {err || geoErrTooltip}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[999] bg-[#0a1317] text-white px-5 py-3 rounded-full flex items-center gap-2.5 text-xs font-bold max-w-[90vw]">
          <CheckCircle2 size={16} className="text-[#31a24c] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {showDelayModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#0a1317]/60 p-4">
          <div className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#f7b928] text-[#0a1317] flex items-center justify-center">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="m-0 text-sm font-bold text-[#0a1317] dark:text-white">
                  Report Delay
                </h3>
                <p className="m-0 text-xs text-[#5d6c7b] dark:text-[#9aa8b6]">
                  Notify commuters on this route
                </p>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="grid grid-cols-2 gap-2.5">
                {["Traffic", "Mechanical", "Weather", "Roadblock"].map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer text-xs font-bold transition-colors ${
                      delayReason === r
                        ? "bg-white dark:bg-[#142029] border-2 border-[#0143b5] text-[#0a1317] dark:text-white"
                        : "bg-white dark:bg-[#0a1317] border-[#ced0d4] dark:border-[#324250] text-[#1c1e21] dark:text-[#f1f4f7]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="delayReason"
                      value={r}
                      checked={delayReason === r}
                      onChange={(e) => setDelayReason(e.target.value)}
                      className="accent-[#0064e0]"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white"
                  onClick={() => setShowDelayModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0064e0] active:bg-[#0457cb] text-white"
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
