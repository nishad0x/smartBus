import React, { useState, useMemo } from "react";
import {
  Phone,
  Ticket,
  CreditCard,
  Calculator,
  Bus,
  Search,
  ExternalLink,
  X,
  Mail,
  Baby,
  ShieldCheck
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import HimalayanBackdrop from "../components/HimalayanBackdrop";
import useTheme from "../hooks/useTheme";
import { useTranslation } from "react-i18next";
import {
  HRTC_PORTALS,
  HRTC_HELPLINES,
  HRTC_STAND_DIRECTORY,
  HRTC_FLEET_TYPES,
  HRTC_PASS_SCHEMES,
  HRTC_CHILD_RULES,
  HRTC_CANCELLATION_RULES
} from "../data/hrtcOfficial";

export default function HrtcServices() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("stands"); // 'stands' | 'passes' | 'rules' | 'fleet'
  const [standQuery, setStandQuery] = useState("");
  const [ticketType, setTicketType] = useState("eTicket"); // 'eTicket' | 'counter'
  const [fareInput, setFareInput] = useState("300");
  const [selectedRuleIdx, setSelectedRuleIdx] = useState(0);

  const filteredStands = useMemo(() => {
    const q = standQuery.trim().toLowerCase();
    if (!q) return HRTC_STAND_DIRECTORY;
    return HRTC_STAND_DIRECTORY.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.phone.includes(q)
    );
  }, [standQuery]);

  const activeRulesList = HRTC_CANCELLATION_RULES[ticketType];
  const currentRule = activeRulesList[Math.min(selectedRuleIdx, activeRulesList.length - 1)];
  const parsedFare = Math.max(0, Number(fareInput) || 0);
  const deductionAmt = Math.round((parsedFare * currentRule.deductionPct) / 100);
  const refundAmt = Math.max(0, parsedFare - deductionAmt);

  return (
    <div className="relative min-h-dvh bg-white dark:bg-[#0a1317] flex flex-col font-sans text-[#1c1e21] dark:text-[#f1f4f7] pb-[calc(72px+env(safe-area-inset-bottom,0px))] md:pb-0 transition-colors overflow-x-hidden">
      <HimalayanBackdrop />
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="page-enter relative z-10 flex-1 w-full max-w-[1040px] mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-5 sm:space-y-6">
        {/* Official Helplines & Booking Banner */}
        <section className="bg-white dark:bg-[#111b22] rounded-[24px] sm:rounded-[32px] border border-[#dee3e9] dark:border-[#22303c] p-4 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[11px] font-bold text-[#0a1317] dark:text-white mb-2">
                <ShieldCheck size={13} className="text-[#0064e0]" />
                <span>Official HRTC Commuter Directory · Works Offline</span>
              </span>
              <h1 className="heading-editorial text-[24px] sm:text-[32px] font-medium tracking-tight text-[#0a1317] dark:text-white m-0">
                HRTC Helplines, Passes & Rules
              </h1>
              <p className="text-xs sm:text-sm text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 m-0">
                24×7 bus stand inquiry numbers, HimBus passes, child fare rules, and instant ticket booking.
              </p>
            </div>

            <a
              href={HRTC_PORTALS.onlineBooking}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0064e0] active:bg-[#0457cb] !text-white text-xs sm:text-sm font-bold shrink-0 no-underline hover:no-underline"
            >
              <Ticket size={16} />
              <span>Book Ticket (60-Day Advance)</span>
              <ExternalLink size={13} />
            </a>
          </div>

          {/* 3 Official Quick-Dial Helpline Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={`tel:${HRTC_HELPLINES.withinHp}`}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#22303c] hover:border-[#0064e0] transition-colors no-underline hover:no-underline"
            >
              <div>
                <div className="text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
                  Within Himachal Pradesh
                </div>
                <div className="text-lg font-bold text-[#0a1317] dark:text-white tabular-nums mt-0.5">
                  {HRTC_HELPLINES.withinHp}
                </div>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#31a24c] text-white flex items-center justify-center shrink-0">
                <Phone size={16} />
              </span>
            </a>

            <a
              href={`tel:${HRTC_HELPLINES.outsideHpTel}`}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#22303c] hover:border-[#0064e0] transition-colors no-underline hover:no-underline"
            >
              <div>
                <div className="text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
                  Outside HP (Toll-Free)
                </div>
                <div className="text-base sm:text-lg font-bold text-[#0a1317] dark:text-white tabular-nums mt-0.5">
                  {HRTC_HELPLINES.outsideHp}
                </div>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#0064e0] text-white flex items-center justify-center shrink-0">
                <Phone size={16} />
              </span>
            </a>

            <a
              href={`mailto:${HRTC_HELPLINES.emailPrimary}`}
              className="flex items-center justify-between p-4 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#22303c] hover:border-[#0064e0] transition-colors no-underline hover:no-underline"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
                  Official Support Email
                </div>
                <div className="text-sm font-bold text-[#0a1317] dark:text-white truncate mt-0.5">
                  {HRTC_HELPLINES.emailPrimary}
                </div>
              </div>
              <span className="w-10 h-10 rounded-full bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-white border border-[#ced0d4] dark:border-[#324250] flex items-center justify-center shrink-0">
                <Mail size={16} />
              </span>
            </a>
          </div>

          {/* Section Pill Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            {[
              { id: "stands", label: "Bus Stand Helplines", icon: Phone },
              { id: "passes", label: "Passes & Smart Cards", icon: CreditCard },
              { id: "rules", label: "Child Fare & Refunds", icon: Calculator },
              { id: "fleet", label: "HRTC Bus Classes", icon: Bus }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                      : "bg-white dark:bg-[#111b22] text-[#1c1e21] dark:text-[#f1f4f7] border border-[#ced0d4] dark:border-[#324250]"
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tab 1: Bus Stand Enquiry Directory */}
        {activeTab === "stands" && (
          <section className="space-y-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5d6c7b] pointer-events-none"
              />
              <input
                type="text"
                value={standQuery}
                onChange={(e) => setStandQuery(e.target.value)}
                placeholder="Search bus stand (e.g. Shimla, Solan, Manali, Delhi, Chandigarh)..."
                className="w-full h-11 pl-11 pr-11 rounded-full border border-[#ced0d4] dark:border-[#324250] bg-[#f1f4f7] dark:bg-[#142029] text-base sm:text-sm font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-[#0a1317] focus:border-2 focus:border-[#1876f2]"
              />
              {standQuery && (
                <button
                  type="button"
                  onClick={() => setStandQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#5d6c7b]"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredStands.map((stand) => (
                <div
                  key={stand.name}
                  className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5d6c7b] dark:text-[#9aa8b6]">
                      {stand.region}
                    </span>
                    <div className="font-bold text-sm text-[#0a1317] dark:text-white truncate mt-0.5">
                      {stand.name}
                    </div>
                    <div className="text-xs font-bold text-[#0064e0] dark:text-[#3b8ef5] tabular-nums mt-0.5">
                      {stand.phone}
                    </div>
                    {stand.note && (
                      <div className="text-[11px] text-[#5d6c7b] dark:text-[#9aa8b6] mt-0.5 truncate">
                        {stand.note}
                      </div>
                    )}
                  </div>

                  <a
                    href={`tel:${stand.phone.replace(/[^0-9+]/g, "")}`}
                    className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] flex items-center justify-center shrink-0 hover:bg-[#0064e0] hover:text-white transition-colors"
                    aria-label={`Call ${stand.name}`}
                  >
                    <Phone size={15} />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 2: Passes & Smart Cards */}
        {activeTab === "passes" && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HRTC_PASS_SCHEMES.map((scheme) => (
                <div
                  key={scheme.name}
                  className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#f7b928] text-[#0a1317] text-[11px] font-bold">
                      {scheme.price}
                    </span>
                    <h2 className="text-lg font-bold text-[#0a1317] dark:text-white m-0">
                      {scheme.name}
                    </h2>
                    <p className="text-sm text-[#5d6c7b] dark:text-[#9aa8b6] leading-relaxed m-0">
                      {scheme.benefits}
                    </p>
                  </div>

                  <a
                    href={scheme.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#0064e0] active:bg-[#0457cb] !text-white text-xs font-bold no-underline hover:no-underline"
                  >
                    <span>{scheme.cta}</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              ))}
            </div>

            <div className="bg-[#f1f4f7] dark:bg-[#142029] border border-[#dee3e9] dark:border-[#22303c] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#0a1317] dark:text-white">
                  HP e-Samadhan & Commuter Feedback
                </div>
                <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-0.5">
                  Lodge grievances or share journey feedback directly with Himachal Pradesh Transport.
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={HRTC_PORTALS.eSamadhan}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] text-xs font-bold text-[#0a1317] dark:text-white no-underline hover:no-underline inline-flex items-center gap-1.5"
                >
                  <span>e-Samadhan</span>
                  <ExternalLink size={12} />
                </a>
                <a
                  href={HRTC_PORTALS.feedback}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-[#0a1317] dark:bg-white !text-white dark:!text-[#0a1317] text-xs font-bold no-underline hover:no-underline inline-flex items-center gap-1.5"
                >
                  <span>Feedback Portal</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: Child Fare Criteria & Interactive Refund Estimator */}
        {activeTab === "rules" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Baby size={20} className="text-[#0064e0]" />
                <h2 className="text-base font-bold text-[#0a1317] dark:text-white m-0">
                  Child Fare Criteria
                </h2>
              </div>
              <div className="space-y-3">
                {HRTC_CHILD_RULES.map((item) => (
                  <div
                    key={item.age}
                    className="p-4 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029]"
                  >
                    <div className="text-xs font-bold text-[#0a1317] dark:text-white">
                      {item.age}
                    </div>
                    <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-1 leading-relaxed">
                      {item.rule}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-[#5d6c7b] dark:text-[#9aa8b6] pt-1">
                Note: Online e-tickets can be booked up to 1 hour before origin departure (1.5% service charge). Counter advance booking opens 60 days ahead with zero reservation fee.
              </div>
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Calculator size={20} className="text-[#0064e0]" />
                  <h2 className="text-base font-bold text-[#0a1317] dark:text-white m-0">
                    Ticket Cancellation & Refund Estimator
                  </h2>
                </div>
                <div className="inline-flex gap-1.5">
                  {[
                    { id: "eTicket", label: "E-Ticket" },
                    { id: "counter", label: "Counter Ticket" }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setTicketType(mode.id);
                        setSelectedRuleIdx(0);
                      }}
                      className={`min-h-[38px] px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                        ticketType === mode.id
                          ? "bg-[#0a1317] text-white dark:bg-white dark:text-[#0a1317]"
                          : "bg-[#f1f4f7] dark:bg-[#142029] text-[#5d6c7b]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                    Ticket Fare (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fareInput}
                    onChange={(e) => setFareInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-sm font-bold tabular-nums text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]"
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-[#5d6c7b]">Estimated Refund</div>
                    <div className="text-xl font-bold text-[#31a24c] tabular-nums">
                      ₹{refundAmt}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-bold text-[#5d6c7b]">Deduction</div>
                    <div className="text-sm font-bold text-[#e41e3f] tabular-nums">
                      {currentRule.deductionPct}% (₹{deductionAmt})
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {activeRulesList.map((r, idx) => (
                  <button
                    key={r.window}
                    type="button"
                    onClick={() => setSelectedRuleIdx(idx)}
                    className={`w-full p-3.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors ${
                      selectedRuleIdx === idx
                        ? "bg-white dark:bg-[#142029] border-2 border-[#0143b5] dark:border-[#1876f2]"
                        : "bg-white dark:bg-[#0a1317] border-[#ced0d4] dark:border-[#324250]"
                    }`}
                  >
                    <span className="text-xs font-bold text-[#0a1317] dark:text-white">
                      {r.window}
                    </span>
                    <span className="text-xs font-bold text-[#5d6c7b] dark:text-[#9aa8b6] shrink-0">
                      {r.note}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 4: Official HRTC Fleet Classes */}
        {activeTab === "fleet" && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HRTC_FLEET_TYPES.map((bus) => (
              <div
                key={bus.id}
                className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#0064e0] dark:text-[#3b8ef5] flex items-center justify-center">
                    <Bus size={18} />
                  </span>
                  <h2 className="text-base font-bold text-[#0a1317] dark:text-white m-0">
                    {bus.title}
                  </h2>
                </div>
                <p className="text-sm text-[#5d6c7b] dark:text-[#9aa8b6] leading-relaxed m-0">
                  {bus.summary}
                </p>
              </div>
            ))}
          </section>
        )}

        <footer className="pt-2 pb-4 flex items-center justify-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[11px] font-bold text-[#5d6c7b] dark:text-[#9aa8b6]">
            <span className="w-2 h-2 rounded-full bg-[#f7b928]" />
            <span>{t("app.initiative")} · Source: hrtchp.com</span>
          </span>
        </footer>
      </main>

      <MobileBottomNav />
    </div>
  );
}
