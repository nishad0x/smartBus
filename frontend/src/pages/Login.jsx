import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Smartphone, KeyRound, AlertCircle } from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
import SmartBusLogo from "../components/SmartBusLogo";
import { useAuth } from "../contexts/AuthContext";
import useTheme from "../hooks/useTheme";
import { useTranslation } from "react-i18next";
import { sendOtp } from "../api";

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  const { login, loginWithOtp } = useAuth();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [authMode, setAuthMode] = useState("otp");
  const [otpStep, setOtpStep] = useState(1);
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(loc.search);
    if (q.get("demo") === "1") {
      setAuthMode("password");
      setIdentity("admin");
      setPassword("pass");
    }
  }, [loc.search]);

  async function onLogin(e) {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const activeUser = await login(identity.trim(), password);
      if (activeUser?.role === "admin") nav("/admin");
      else if (activeUser?.role === "operator") nav("/operator");
      else nav("/dashboard");
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function onSendOtp(e) {
    if (e) e.preventDefault();
    if (!mobileNumber.trim()) return;
    setError("");
    setLoading(true);
    try {
      await sendOtp(mobileNumber.trim());
      setOtpStep(2);
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function onVerifyOtp(e) {
    if (e) e.preventDefault();
    if (!otpCode.trim()) return;
    setError("");
    setLoading(true);
    try {
      const activeUser = await loginWithOtp(mobileNumber.trim(), otpCode.trim());
      if (activeUser?.role === "admin") nav("/admin");
      else if (activeUser?.role === "operator") nav("/operator");
      else nav("/dashboard");
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  const canSubmitPassword = identity.trim() && password;
  const canSubmitMobile = mobileNumber.trim().length >= 10;
  const canSubmitOtp = otpCode.trim().length >= 4;

  function loadDemo(i, p) {
    setAuthMode("password");
    setError("");
    setIdentity(i);
    setPassword(p);
  }

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#f8fafc] dark:bg-[#060b16] font-sans pb-16 md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop />
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="page-enter w-full max-w-[400px]">
          <div className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <SmartBusLogo className="w-14 h-14 rounded-2xl shadow-sm mb-3" />
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
                {t("auth.welcomeBack")}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 m-0">
                Sign in to track buses and save stop alerts
              </p>
            </div>

            {/* Segmented Mode Control */}
            <div className="grid grid-cols-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-6 border border-slate-200/60 dark:border-slate-800">
              <button
                type="button"
                onClick={() => { setAuthMode("otp"); setError(""); }}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                  authMode === "otp"
                    ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Smartphone size={14} />
                <span>Mobile OTP</span>
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("password"); setError(""); }}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                  authMode === "password"
                    ? "bg-white dark:bg-[#152036] text-[#0b1f4d] dark:text-[#82a7eb] shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <KeyRound size={14} />
                <span>Password</span>
              </button>
            </div>

            {authMode === "password" && (
              <form onSubmit={onLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t("auth.emailOrMobile")}
                  </label>
                  <input
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all text-base sm:text-sm"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    placeholder="Username, email, or mobile"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t("auth.password")}
                  </label>
                  <input
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all text-base sm:text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    type="password"
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  className="w-full h-12 bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white font-semibold rounded-xl transition-colors text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                  type="submit"
                  disabled={!canSubmitPassword || loading}
                >
                  <span>{loading ? t("auth.authenticating") : t("auth.signIn")}</span>
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>
            )}

            {authMode === "otp" && (
              <div className="space-y-4">
                {otpStep === 1 ? (
                  <form onSubmit={onSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Mobile Number
                      </label>
                      <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] focus-within:border-[#4a78d8] focus-within:ring-2 focus-within:ring-[#4a78d8]/20 transition-all overflow-hidden">
                        <span className="pl-3.5 pr-2 text-sm font-semibold text-slate-500 dark:text-slate-400 border-r border-slate-200 dark:border-slate-700">
                          +91
                        </span>
                        <input
                          className="w-full h-12 px-3 bg-transparent text-slate-900 dark:text-white focus:outline-none text-base sm:text-sm tabular-nums"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="10-digit mobile number"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="flex items-start gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      className="w-full h-12 bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white font-semibold rounded-xl transition-colors text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      type="submit"
                      disabled={!canSubmitMobile || loading}
                    >
                      <span>{loading ? "Sending OTP..." : "Send OTP"}</span>
                      {!loading && <ArrowRight size={16} />}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={onVerifyOtp} className="space-y-4">
                    <div className="text-center bg-slate-50 dark:bg-slate-900/70 rounded-xl p-3 border border-slate-200/70 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        OTP sent to <span className="font-bold text-slate-900 dark:text-white">+91 {mobileNumber}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setOtpStep(1); setError(""); }}
                        className="text-xs font-semibold text-[#4a78d8] dark:text-[#82a7eb] hover:underline mt-1"
                      >
                        Change number
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                        Enter 6-digit OTP (Demo: 123456)
                      </label>
                      <input
                        className="w-full h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all text-center text-lg font-bold tracking-[0.4em] tabular-nums"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="••••••"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="one-time-code"
                      />
                    </div>

                    {error && (
                      <div className="flex items-start gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      type="submit"
                      disabled={!canSubmitOtp || loading}
                    >
                      {loading ? "Verifying..." : "Verify & Sign In"}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-5">
              New to smartBus?{" "}
              <Link to="/register" className="font-semibold text-[#4a78d8] dark:text-[#82a7eb] hover:underline">
                {t("auth.createAccount")}
              </Link>
            </div>

            {/* Optional Collapsible Demo / Staff Access */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-center">
              <button
                type="button"
                onClick={() => setShowDemo((v) => !v)}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                {showDemo ? "Hide Staff / Demo Quick-Fill" : "Staff / Demo Quick-Fill"}
              </button>
              {showDemo && (
                <div className="flex flex-wrap gap-2 justify-center mt-3">
                  {["passenger", "bus101", "admin"].map((demoUser) => (
                    <button
                      key={demoUser}
                      onClick={() => loadDemo(demoUser, "pass")}
                      type="button"
                      className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {demoUser}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
