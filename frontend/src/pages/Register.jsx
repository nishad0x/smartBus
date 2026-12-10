import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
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
    else nav("/track");
  };

  const canSubmit = name.trim() && password;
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
        <div className="page-enter w-full max-w-[440px]">
          <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] p-5 sm:p-8">
            <div className="flex flex-col items-center text-center mb-6">
              <SmartBusLogo className="w-14 h-14 rounded-2xl mb-3" />
              <h1 className="heading-editorial text-[24px] font-medium text-[#0a1317] dark:text-white m-0">
                {t("auth.createAccount")}
              </h1>
              <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 m-0">
                {t("auth.joinPlatform")}
              </p>
            </div>

            {createdUser ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-12 h-12 rounded-full bg-[#31a24c] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0a1317] dark:text-white m-0">
                    Account Ready
                  </h2>
                  <p className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1">
                    Save your generated username for password sign-in:
                  </p>
                </div>
                <div className="px-4 py-3 rounded-xl bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#22303c] font-bold text-base text-[#0064e0] dark:text-[#3b8ef5] select-all">
                  {createdUser.username}
                </div>
                <button
                  type="button"
                  onClick={handleContinue}
                  className="w-full h-12 bg-[#0064e0] active:bg-[#0457cb] text-white font-bold rounded-full transition-colors text-sm flex items-center justify-center gap-2"
                >
                  <span>Continue to smartBus</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={onRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                    {t("auth.fullName")}
                  </label>
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Anurag Thakur"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                    <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                    <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                      State
                    </label>
                    <input
                      className={inputClass}
                      value={stateLoc}
                      onChange={(e) => setStateLoc(e.target.value)}
                      placeholder="Himachal Pradesh"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                      City / Town
                    </label>
                    <input
                      className={inputClass}
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Solan, Shimla"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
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
                  <div className="flex items-start gap-2 text-[#f0284a] text-xs font-bold bg-[#f0284a]/5 p-3 rounded-lg border border-[#f0284a]">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  className="w-full h-12 bg-[#0064e0] active:bg-[#0457cb] disabled:bg-[#bcc0c4] disabled:cursor-not-allowed text-white font-bold rounded-full transition-colors text-sm flex items-center justify-center gap-2"
                  type="submit"
                  disabled={!canSubmit || loading}
                >
                  <span>{loading ? t("auth.creating") : t("auth.signUp")}</span>
                  {!loading && <ArrowRight size={16} />}
                </button>

                <div className="text-[#5d6c7b] dark:text-[#9aa8b6] text-xs text-center pt-1">
                  {t("auth.alreadyHaveAccount")}{" "}
                  <Link
                    to="/login"
                    className="font-bold text-[#0064e0] dark:text-[#3b8ef5] hover:underline"
                  >
                    {t("app.login")}
                  </Link>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
