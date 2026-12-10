/**
 * Verified reference data sourced from https://www.hrtchp.com/hrtc_info/
 * Structured for offline-first, low-connectivity commuter lookup.
 */

export const HRTC_PORTALS = {
  onlineBooking: "https://online.hrtchp.com/oprs-web/guest/home.do?h=1",
  himBusCard: "https://buspassonline.hrtchp.com",
  himBusPlus: "https://hrtcsmartpass.seshaasai.net/",
  ncmc: "https://prepaid.sbi.bank.in/web/#/login",
  eSamadhan: "http://admis.hp.nic.in/esamadhan/welcome.aspx",
  feedback: "https://online.hrtchp.com/oprs-web/home/feedback.do",
  officialSite: "https://www.hrtchp.com/hrtc_info/"
};

export const HRTC_HELPLINES = {
  withinHp: "1100",
  outsideHp: "1800-180-8185",
  outsideHpTel: "18001808185",
  controlRoomShimla: "0177-2658765",
  emailPrimary: "helplinehrtc@gmail.com",
  emailHq: "hrtchq@gmail.com"
};

export const HRTC_STAND_DIRECTORY = [
  { name: "ISBT Tutikandi, Shimla", phone: "0177-2657326", region: "Shimla", note: "Control Room: 0177-2658765" },
  { name: "ISBT Sector 43, Chandigarh", phone: "0172-2668943", region: "North Region", note: "2-month advance counter" },
  { name: "ISBT Kashmiri Gate, Delhi", phone: "011-23868694", region: "North Region", note: "Counters 9 & 10 (6 AM–9:30 PM)" },
  { name: "Shimla Local / Lakkar Bazar", phone: "0177-2658925", region: "Shimla", note: "Lakkar Bazar: 0177-2655765" },
  { name: "Solan Bus Stand", phone: "01792-226040", region: "Himachal" },
  { name: "Mandi Bus Stand", phone: "01905-235538", region: "Himachal" },
  { name: "Sundernagar", phone: "01907-262252", region: "Himachal" },
  { name: "Bilaspur ISBT", phone: "01978-222554", region: "Himachal" },
  { name: "Hamirpur Bus Stand", phone: "01972-222893", region: "Himachal" },
  { name: "Una Bus Stand", phone: "01975-223938", region: "Himachal" },
  { name: "Dharamshala Bus Stand", phone: "01892-224903", region: "Himachal" },
  { name: "McLeodganj Bus Stand", phone: "01892-221750", region: "Himachal" },
  { name: "Kangra Bus Stand", phone: "01892-260219", region: "Himachal" },
  { name: "Palampur", phone: "01894-230250", region: "Himachal" },
  { name: "Kullu Bus Stand", phone: "01902-222728", region: "Himachal" },
  { name: "Manali Bus Stand", phone: "01902-252323", region: "Himachal" },
  { name: "Chamba Bus Stand", phone: "01899-222210", region: "Himachal" },
  { name: "Keylong (Lahaul)", phone: "01900-222245", region: "Himachal" },
  { name: "Reckong Peo (Kinnaur)", phone: "01786-222444", region: "Himachal" },
  { name: "Rampur Bushahr", phone: "01782-233131", region: "Himachal" },
  { name: "Nahan Bus Stand", phone: "01702-222512", region: "Himachal" },
  { name: "Nalagarh", phone: "01795-223076", region: "Himachal" },
  { name: "Pathankot Counter", phone: "0186-2226966", region: "North Region" },
  { name: "Haridwar Counter", phone: "01334-222781", region: "North Region" }
];

export const HRTC_FLEET_TYPES = [
  {
    id: "Ordinary",
    title: "Ordinary (2×3)",
    summary: "Standard seating deployed across local hill loops, rural valleys, and intra-state routes at ordinary fares."
  },
  {
    id: "City Mini",
    title: "City / JNNURM Mini (2×2)",
    summary: "Compact 2×2 city & town shuttles with digital destination boards for short urban corridors."
  },
  {
    id: "Deluxe",
    title: "Deluxe & AC (2×2)",
    summary: "2×2 cushioned seating, overhead reading lights, rear emergency exit, and heating/AC on long-distance routes."
  },
  {
    id: "Volvo AC",
    title: "Volvo / Isuzu Luxury (2×2)",
    summary: "Full air-suspension inter-state coaches with AC/heater, mobile & laptop chargers, and under-floor luggage bays."
  }
];

export const HRTC_PASS_SCHEMES = [
  {
    name: "HIMBUS PLUS Card",
    price: "₹365 / year",
    benefits: "5% fare discount for general commuters and 15% discount for senior citizens across all HRTC bus types.",
    url: HRTC_PORTALS.himBusPlus,
    cta: "Apply for HIMBUS PLUS"
  },
  {
    name: "HimBus Smart Pass",
    price: "₹236 1st yr · ₹177 renewal (incl. GST)",
    benefits: "Monthly route passes: Govt. College Students (10 single fares), Govt. Employees (30 fares), Private Students & General (40 fares).",
    url: HRTC_PORTALS.himBusCard,
    cta: "Open HimBus Portal"
  },
  {
    name: "HRTC NCMC Card",
    price: "SBI Prepaid Transit Card",
    benefits: "National Common Mobility Card for tap-and-pay convenience across HRTC fleets.",
    url: HRTC_PORTALS.ncmc,
    cta: "Manage NCMC Card"
  }
];

export const HRTC_CHILD_RULES = [
  { age: "Under 5 years (< 5 yrs)", rule: "Free travel without a separate seat." },
  { age: "5 to 11 years (≥ 5 & < 12 yrs)", rule: "Half fare (50%) on Ordinary, Deluxe & Mini buses; full fare on AC / Volvo buses." },
  { age: "12 years and above", rule: "Full adult fare applies across all services." }
];

export const HRTC_CANCELLATION_RULES = {
  eTicket: [
    { window: "More than 12 hours before origin departure", deductionPct: 10, note: "10% deducted (90% refund)" },
    { window: "4 to 12 hours before origin departure", deductionPct: 25, note: "25% deducted (75% refund)" },
    { window: "Within 4 hours of origin departure", deductionPct: 100, note: "No refund permitted" }
  ],
  counter: [
    { window: "More than 12 hours before departure", deductionPct: 10, note: "10% deducted (handling fees non-refundable)" },
    { window: "Within 12 hours before departure", deductionPct: 25, note: "25% deducted" },
    { window: "Within 2 hours after departure", deductionPct: 75, note: "75% deducted" },
    { window: "More than 2 hours after departure", deductionPct: 100, note: "No refund permitted" }
  ]
};
