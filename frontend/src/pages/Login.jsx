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
      else nav("/track");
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
      else nav("/track");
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

  const inputClass =
    "w-full h-11 px-3.5 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2] text-base sm:text-sm";

  return (
    <div className="relative min-h-dvh flex flex-col bg-white dark:bg-[#0a1317] font-sans pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop />
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-4 py-5 sm:py-8">
        <div className="page-enter w-full max-w-[400px]">
          <div className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] p-5 sm:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <SmartBusLogo className="w-14 h-14 rounded-2xl mb-3" />
              <h1 className="heading-editorial text-[24px] font-medium text-[#0a1317] dark:text-white m-0">
                {t("auth.welcomeBack")}
              </h1>
              <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 m-0">
                Sign in to save alerts or open Operator / Admin tools
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-6">
              <button
                type="button"
                onClick={() => { setAuthMode("otp"); setError(""); }}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-full transition-colors ${
                  authMode === "otp"
                    ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                    : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                }`}
              >
                <Smartphone size={14} />
                <span>Mobile OTP</span>
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("password"); setError(""); }}
                className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-full transition-colors ${
                  authMode === "password"
                    ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                    : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                }`}
              >
                <KeyRound size={14} />
                <span>Password</span>
              </button>
            </div>

            {authMode === "password" && (
              <form onSubmit={onLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                    {t("auth.emailOrMobile")}
                  </label>
                  <input
                    className={inputClass}
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    placeholder="Username, email, or mobile"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                    {t("auth.password")}
                  </label>
                  <input
                    className={inputClass}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    type="password"
                    autoComplete="current-password"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 text-[#f0284a] text-xs font-bold bg-[#f0284a]/5 p-3 rounded-lg border border-[#f0284a]">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  className="w-full h-12 bg-[#0064e0] active:bg-[#0457cb] text-white font-bold rounded-full transition-colors text-sm disabled:bg-[#bcc0c4] disabled:cursor-not-allowed flex justify-center items-center gap-2"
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
                      <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                        Mobile Number
                      </label>
                      <div className="flex items-center rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] focus-within:border-2 focus-within:border-[#1876f2] overflow-hidden">
                        <span className="pl-3.5 pr-2 text-sm font-bold text-[#5d6c7b] border-r border-[#dee3e9] dark:border-[#22303c]">
                          +91
                        </span>
                        <input
                          className="w-full h-11 px-3 bg-transparent text-[#1c1e21] dark:text-white focus:outline-none text-base sm:text-sm tabular-nums"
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
                      <div className="flex items-start gap-2 text-[#f0284a] text-xs font-bold bg-[#f0284a]/5 p-3 rounded-lg border border-[#f0284a]">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      className="w-full h-12 bg-[#0064e0] active:bg-[#0457cb] text-white font-bold rounded-full transition-colors text-sm disabled:bg-[#bcc0c4] disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      type="submit"
                      disabled={!canSubmitMobile || loading}
                    >
                      <span>{loading ? "Sending OTP..." : "Send OTP"}</span>
                      {!loading && <ArrowRight size={16} />}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={onVerifyOtp} className="space-y-4">
                    <div className="text-center bg-[#f1f4f7] dark:bg-[#142029] rounded-xl p-3">
                      <div className="text-xs font-medium text-[#5d6c7b] dark:text-[#9aa8b6]">
                        OTP sent to <span className="font-bold text-[#0a1317] dark:text-white">+91 {mobileNumber}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setOtpStep(1); setError(""); }}
                        className="text-xs font-bold text-[#0064e0] hover:underline mt-1"
                      >
                        Change number
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                        Enter 6-digit OTP (Demo: 123456)
                      </label>
                      <input
                        className={`${inputClass} text-center text-lg font-bold tracking-[0.4em] tabular-nums`}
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
                      <div className="flex items-start gap-2 text-[#f0284a] text-xs font-bold bg-[#f0284a]/5 p-3 rounded-lg border border-[#f0284a]">
                        <AlertCircle size={15} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      className="w-full h-12 bg-[#31a24c] text-white font-bold rounded-full transition-colors text-sm disabled:bg-[#bcc0c4] disabled:cursor-not-allowed"
                      type="submit"
                      disabled={!canSubmitOtp || loading}
                    >
                      {loading ? "Verifying..." : "Verify & Sign In"}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="text-center text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-5">
              New to smartBus?{" "}
              <Link to="/register" className="font-bold text-[#0064e0] dark:text-[#3b8ef5] hover:underline">
                {t("auth.createAccount")}
              </Link>
            </div>

            <div className="mt-6 pt-4 border-t border-[#dee3e9] dark:border-[#22303c] text-center">
              <button
                type="button"
                onClick={() => setShowDemo((v) => !v)}
                className="text-[11px] font-bold text-[#8595a4] hover:text-[#1c1e21] dark:hover:text-white transition-colors"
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
                      className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white border border-[#ced0d4] dark:border-[#324250]"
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
