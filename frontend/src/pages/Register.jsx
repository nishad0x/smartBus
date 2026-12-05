import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import SmartBusLogo from "../components/SmartBusLogo";
import { useAuth } from "../contexts/AuthContext";
import useTheme from "../hooks/useTheme";
import { useTranslation } from "react-i18next";

export default function Register() {
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [stateLoc, setStateLoc] = useState("");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  async function onRegister(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const activeUser = await register(
        name.trim(),
        email.trim(),
        mobile.trim(),
        stateLoc.trim(),
        district.trim(),
        password
      );
      setCreatedUser(activeUser);
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }

  const handleContinue = () => {
    if (createdUser?.role === "admin") nav("/admin");
    else if (createdUser?.role === "operator") nav("/operator");
    else nav("/dashboard");
  };

  const canSubmit = name.trim() && password;
  const inputClass =
    "w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] focus:ring-2 focus:ring-[#4a78d8]/20 transition-all text-base sm:text-sm";

  return (
    <div className="min-h-dvh flex flex-col bg-[#f8fafc] dark:bg-[#060b16] font-sans pb-16 md:pb-0 transition-colors">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          className="w-full max-w-[440px]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <section className="bg-white dark:bg-[#0d1526] rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <SmartBusLogo className="w-14 h-14 rounded-2xl shadow-sm mb-3" />
              <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight m-0">
                {t("auth.createAccount")}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 m-0">
                {t("auth.joinPlatform")}
              </p>
            </div>

            {createdUser ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={26} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white m-0">
                    Account Ready
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Save your generated username for password sign-in:
                  </p>
                </div>
                <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-base text-[#0b1f4d] dark:text-[#82a7eb] select-all">
                  {createdUser.username}
                </div>
                <button
                  type="button"
                  onClick={handleContinue}
                  className="w-full h-12 bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white font-semibold rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                >
                  <span>Continue to smartBus</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={onRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t("auth.fullName")}
                  </label>
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gurpreet Singh"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      className={inputClass}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      className={inputClass}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      type="email"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      State
                    </label>
                    <input
                      className={inputClass}
                      value={stateLoc}
                      onChange={(e) => setStateLoc(e.target.value)}
                      placeholder="e.g. Punjab"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      City / Town
                    </label>
                    <input
                      className={inputClass}
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Patiala"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {t("auth.password")}
                  </label>
                  <input
                    className={inputClass}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    type="password"
                    autoComplete="new-password"
                    required
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  className="w-full h-12 bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm shadow-sm flex items-center justify-center gap-2"
                  type="submit"
                  disabled={!canSubmit || loading}
                >
                  <span>{loading ? t("auth.creating") : t("auth.signUp")}</span>
                  {!loading && <ArrowRight size={16} />}
                </button>

                <div className="text-slate-500 dark:text-slate-400 text-xs text-center pt-1">
                  {t("auth.alreadyHaveAccount")}{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-[#4a78d8] dark:text-[#82a7eb] hover:underline"
                  >
                    {t("app.login")}
                  </Link>
                </div>
              </form>
            )}
          </section>
        </motion.div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
