export const TIER2_DEMO_ROUTES = [
  {
    routeId: "HRTC-SML-CHD",
    name: "Shimla ↔ Chandigarh (Via Solan)",
    agency: "HRTC",
    region: "himachal",
    busType: "Deluxe",
    fareRange: "₹220 – ₹410",
    frequency: "Every 20 min",
    isActive: true
  },
  {
    routeId: "HRTC-SML-DEL",
    name: "Shimla ↔ Delhi ISBT (Volvo AC)",
    agency: "HRTC",
    region: "himachal",
    busType: "Volvo AC",
    fareRange: "₹880 – ₹1,150",
    frequency: "Every 45 min",
    isActive: true
  },
  {
    routeId: "HRTC-MND-CHD",
    name: "Mandi ↔ Chandigarh (Via Bilaspur)",
    agency: "HRTC",
    region: "himachal",
    busType: "Ordinary",
    fareRange: "₹190 – ₹340",
    frequency: "Every 30 min",
    isActive: true
  },
  {
    routeId: "HRTC-DRM-CHD",
    name: "Dharamshala ↔ Chandigarh (Via Una)",
    agency: "HRTC",
    region: "himachal",
    busType: "Deluxe",
    fareRange: "₹280 – ₹520",
    frequency: "Every 40 min",
    isActive: true
  },
  {
    routeId: "CITY-SML-1",
    name: "Shimla City Loop (Tutikandi ↔ Sanjauli)",
    agency: "HRTC Local",
    region: "city",
    busType: "City Mini",
    fareRange: "₹15 – ₹30",
    frequency: "Every 12 min",
    isActive: true
  },
  {
    routeId: "PTL-CHD",
    name: "Patiala ↔ Chandigarh (Via Rajpura)",
    agency: "PRTC",
    region: "north",
    busType: "Ordinary",
    fareRange: "₹45 – ₹95",
    frequency: "Every 25 min",
    isActive: true
  },
  {
    routeId: "CHD-LDH",
    name: "Chandigarh ↔ Ludhiana (Via Kharar)",
    agency: "Punjab Roadways",
    region: "north",
    busType: "Deluxe",
    fareRange: "₹50 – ₹130",
    frequency: "Every 20 min",
    isActive: true
  },
  {
    routeId: "AMB-KNL",
    name: "Ambala ↔ Karnal (Via Kurukshetra)",
    agency: "Haryana Roadways",
    region: "north",
    busType: "Ordinary",
    fareRange: "₹40 – ₹90",
    frequency: "Every 30 min",
    isActive: true
  }
];

export const TIER2_DEMO_STOPS = {
  "HRTC-SML-CHD": [
    { stopId: "HP-100", routeId: "HRTC-SML-CHD", name_en: "Shimla ISBT Tutikandi", lat: 31.0972, lng: 77.1476, sequence: 1, scheduled: "07:30 AM", enquiryPhone: "0177-2657326" },
    { stopId: "HP-101", routeId: "HRTC-SML-CHD", name_en: "Kandaghat Bus Stand", lat: 30.9718, lng: 77.1051, sequence: 2, scheduled: "08:25 AM" },
    { stopId: "HP-102", routeId: "HRTC-SML-CHD", name_en: "Solan Bus Stand", lat: 30.9045, lng: 77.0967, sequence: 3, scheduled: "09:05 AM", enquiryPhone: "01792-226040" },
    { stopId: "HP-103", routeId: "HRTC-SML-CHD", name_en: "Parwanoo Barrier", lat: 30.8372, lng: 76.9614, sequence: 4, scheduled: "10:05 AM" },
    { stopId: "HP-104", routeId: "HRTC-SML-CHD", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 5, scheduled: "11:00 AM", enquiryPhone: "0172-2668943" }
  ],
  "HRTC-SML-DEL": [
    { stopId: "HP-D1", routeId: "HRTC-SML-DEL", name_en: "Shimla ISBT Tutikandi", lat: 31.0972, lng: 77.1476, sequence: 1, scheduled: "08:30 PM", enquiryPhone: "0177-2657326" },
    { stopId: "HP-D2", routeId: "HRTC-SML-DEL", name_en: "Solan Bus Stand", lat: 30.9045, lng: 77.0967, sequence: 2, scheduled: "09:50 PM", enquiryPhone: "01792-226040" },
    { stopId: "HP-D3", routeId: "HRTC-SML-DEL", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 3, scheduled: "11:45 PM", enquiryPhone: "0172-2668943" },
    { stopId: "HP-D4", routeId: "HRTC-SML-DEL", name_en: "Karnal Bypass", lat: 29.6857, lng: 76.9905, sequence: 4, scheduled: "02:30 AM" },
    { stopId: "HP-D5", routeId: "HRTC-SML-DEL", name_en: "ISBT Kashmiri Gate Delhi", lat: 28.6665, lng: 77.2280, sequence: 5, scheduled: "05:15 AM", enquiryPhone: "011-23868694" }
  ],
  "HRTC-MND-CHD": [
    { stopId: "HP-200", routeId: "HRTC-MND-CHD", name_en: "Mandi Bus Stand", lat: 31.7088, lng: 76.9320, sequence: 1, scheduled: "06:30 AM", enquiryPhone: "01905-235538" },
    { stopId: "HP-201", routeId: "HRTC-MND-CHD", name_en: "Sundernagar Bus Stand", lat: 31.5318, lng: 76.8906, sequence: 2, scheduled: "07:15 AM", enquiryPhone: "01907-262252" },
    { stopId: "HP-202", routeId: "HRTC-MND-CHD", name_en: "Bilaspur ISBT", lat: 31.3396, lng: 76.7623, sequence: 3, scheduled: "08:30 AM", enquiryPhone: "01978-222554" },
    { stopId: "HP-203", routeId: "HRTC-MND-CHD", name_en: "Swarghat Chowk", lat: 31.2367, lng: 76.7271, sequence: 4, scheduled: "09:20 AM" },
    { stopId: "HP-204", routeId: "HRTC-MND-CHD", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 5, scheduled: "11:15 AM", enquiryPhone: "0172-2668943" }
  ],
  "HRTC-DRM-CHD": [
    { stopId: "HP-300", routeId: "HRTC-DRM-CHD", name_en: "Dharamshala ISBT", lat: 32.2190, lng: 76.3234, sequence: 1, scheduled: "06:00 AM", enquiryPhone: "01892-224903" },
    { stopId: "HP-301", routeId: "HRTC-DRM-CHD", name_en: "Kangra Bus Stand", lat: 32.0998, lng: 76.2691, sequence: 2, scheduled: "06:40 AM", enquiryPhone: "01892-260219" },
    { stopId: "HP-302", routeId: "HRTC-DRM-CHD", name_en: "Una Bus Stand", lat: 31.4685, lng: 76.2708, sequence: 3, scheduled: "08:30 AM", enquiryPhone: "01975-223938" },
    { stopId: "HP-303", routeId: "HRTC-DRM-CHD", name_en: "Nangal Dam Chowk", lat: 31.3765, lng: 76.3782, sequence: 4, scheduled: "09:05 AM" },
    { stopId: "HP-304", routeId: "HRTC-DRM-CHD", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 5, scheduled: "11:10 AM", enquiryPhone: "0172-2668943" }
  ],
  "CITY-SML-1": [
    { stopId: "HP-C1", routeId: "CITY-SML-1", name_en: "Shimla ISBT Tutikandi", lat: 31.0972, lng: 77.1476, sequence: 1, scheduled: "08:00 AM", enquiryPhone: "0177-2657326" },
    { stopId: "HP-C2", routeId: "CITY-SML-1", name_en: "Old Bus Stand Shimla", lat: 31.1029, lng: 77.1674, sequence: 2, scheduled: "08:12 AM", enquiryPhone: "0177-2658925" },
    { stopId: "HP-C3", routeId: "CITY-SML-1", name_en: "Lakkar Bazaar", lat: 31.1066, lng: 77.1753, sequence: 3, scheduled: "08:20 AM", enquiryPhone: "0177-2655765" },
    { stopId: "HP-C4", routeId: "CITY-SML-1", name_en: "IGMC Hospital", lat: 31.1060, lng: 77.1846, sequence: 4, scheduled: "08:28 AM" },
    { stopId: "HP-C5", routeId: "CITY-SML-1", name_en: "Sanjauli Chowk", lat: 31.1003, lng: 77.1932, sequence: 5, scheduled: "08:36 AM" }
  ],
  "PTL-CHD": [
    { stopId: "S-200", routeId: "PTL-CHD", name_en: "Patiala Bus Stand", lat: 30.3398, lng: 76.3869, sequence: 1, scheduled: "07:30 AM" },
    { stopId: "S-201", routeId: "PTL-CHD", name_en: "Rajpura Town Bypass", lat: 30.4840, lng: 76.5940, sequence: 2, scheduled: "08:05 AM" },
    { stopId: "S-202", routeId: "PTL-CHD", name_en: "Banur Gate", lat: 30.5542, lng: 76.7186, sequence: 3, scheduled: "08:25 AM" },
    { stopId: "S-203", routeId: "PTL-CHD", name_en: "Zirakpur Flyover", lat: 30.6425, lng: 76.8173, sequence: 4, scheduled: "08:45 AM" },
    { stopId: "S-204", routeId: "PTL-CHD", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 5, scheduled: "09:10 AM", enquiryPhone: "0172-2668943" }
  ],
  "CHD-LDH": [
    { stopId: "S-100", routeId: "CHD-LDH", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 1, scheduled: "08:00 AM", enquiryPhone: "0172-2668943" },
    { stopId: "S-101", routeId: "CHD-LDH", name_en: "Kharar Bus Stand", lat: 30.7463, lng: 76.6469, sequence: 2, scheduled: "08:25 AM" },
    { stopId: "S-102", routeId: "CHD-LDH", name_en: "Morinda Chowk", lat: 30.7909, lng: 76.4981, sequence: 3, scheduled: "08:50 AM" },
    { stopId: "S-103", routeId: "CHD-LDH", name_en: "Samrala Bus Stand", lat: 30.8364, lng: 76.1912, sequence: 4, scheduled: "09:25 AM" },
    { stopId: "S-104", routeId: "CHD-LDH", name_en: "Ludhiana ISBT", lat: 30.9009, lng: 75.8572, sequence: 5, scheduled: "10:10 AM" }
  ],
  "AMB-KNL": [
    { stopId: "S-400", routeId: "AMB-KNL", name_en: "Ambala Cantt Bus Stand", lat: 30.3375, lng: 76.8350, sequence: 1, scheduled: "06:45 AM" },
    { stopId: "S-401", routeId: "AMB-KNL", name_en: "Shahabad Markanda", lat: 30.1680, lng: 76.8698, sequence: 2, scheduled: "07:15 AM" },
    { stopId: "S-402", routeId: "AMB-KNL", name_en: "Pipli Chowk (Kurukshetra)", lat: 29.9746, lng: 76.8906, sequence: 3, scheduled: "07:45 AM" },
    { stopId: "S-403", routeId: "AMB-KNL", name_en: "Nilokheri Highway", lat: 29.8321, lng: 76.9255, sequence: 4, scheduled: "08:05 AM" },
    { stopId: "S-404", routeId: "AMB-KNL", name_en: "Karnal Bus Stand", lat: 29.6857, lng: 76.9905, sequence: 5, scheduled: "08:30 AM" }
  ]
};

export const TIER2_DEMO_BUSES = [
  { busId: "HP-03-4102", routeId: "HRTC-SML-CHD", direction: "outbound", lat: 30.9045, lng: 77.0967, speed: 38, heading: 215, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 2, timestamp: new Date().toISOString() },
  { busId: "HP-03-4118", routeId: "HRTC-SML-CHD", direction: "return", lat: 30.8372, lng: 76.9614, speed: 42, heading: 35, busStatus: "On Route", occupancy: "Filling Fast", stopIndex: 3, timestamp: new Date().toISOString() },
  { busId: "HP-63-V901", routeId: "HRTC-SML-DEL", direction: "outbound", lat: 30.7242, lng: 76.7570, speed: 62, heading: 185, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 2, timestamp: new Date().toISOString() },
  { busId: "HP-65-2210", routeId: "HRTC-MND-CHD", direction: "outbound", lat: 31.3396, lng: 76.7623, speed: 44, heading: 195, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 2, timestamp: new Date().toISOString() },
  { busId: "HP-68-1904", routeId: "HRTC-DRM-CHD", direction: "outbound", lat: 31.4685, lng: 76.2708, speed: 46, heading: 165, busStatus: "On Route", occupancy: "Filling Fast", stopIndex: 2, timestamp: new Date().toISOString() },
  { busId: "HP-03-E108", routeId: "CITY-SML-1", direction: "outbound", lat: 31.1029, lng: 77.1674, speed: 22, heading: 80, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "PB-11-402", routeId: "PTL-CHD", direction: "outbound", lat: 30.4840, lng: 76.5940, speed: 48, heading: 45, busStatus: "On Route", occupancy: "Filling Fast", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "BUS-101", routeId: "CHD-LDH", direction: "outbound", lat: 30.7463, lng: 76.6469, speed: 54, heading: 270, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "HR-01-224", routeId: "AMB-KNL", direction: "outbound", lat: 29.9746, lng: 76.8906, speed: 0, heading: 170, busStatus: "At Stop", occupancy: "Filling Fast", stopIndex: 2, timestamp: new Date().toISOString() }
];

export function enableMockBackend() {
  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
    const mockToken = localStorage.getItem('mock_jwt_token');

    const jsonRes = (data, status = 200) => new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });

    const handleReadFallback = () => {
      if (url.includes('/api/buses/live')) {
        return jsonRes(TIER2_DEMO_BUSES);
      }
      if (url.includes('/api/routes')) {
        const match = url.match(/\/api\/routes\/([^/]+)\/stops/);
        if (match) {
          const rid = decodeURIComponent(match[1]);
          return jsonRes(TIER2_DEMO_STOPS[rid] || TIER2_DEMO_STOPS["HRTC-SML-CHD"]);
        }
        return jsonRes(TIER2_DEMO_ROUTES);
      }
      if (url.includes('/latest')) {
        return jsonRes({ ok: true, data: TIER2_DEMO_BUSES[0] });
      }
      if (url.includes('/eta')) {
        return jsonRes({
          ok: true,
          busId: "HP-03-4102",
          routeId: "HRTC-SML-CHD",
          speedKmh: 38,
          calculatedAt: new Date().toISOString(),
          nextStops: [
            { stopId: "HP-103", routeId: "HRTC-SML-CHD", name_en: "Parwanoo Barrier", sequence: 4, distanceKm: 18.2, etaMinutes: 26 },
            { stopId: "HP-104", routeId: "HRTC-SML-CHD", name_en: "Sector 43 ISBT Chandigarh", sequence: 5, distanceKm: 42.6, etaMinutes: 54 }
          ]
        });
      }
      return null;
    };

    if (!mockToken) {
      try {
        return await originalFetch(...args);
      } catch (err) {
        const fallback = handleReadFallback();
        if (fallback) return fallback;
        throw err;
      }
    }

    let role = 'commuter';
    let userId = 'mock-000';
    try {
      const payload = JSON.parse(atob(mockToken.split('.')[1]));
      role = payload.role;
      userId = payload.userId;
    } catch {
      console.warn("Invalid Mock JWT processed");
    }

    if (url.includes('/api/auth/me')) {
      return jsonRes({ ok: true, user: { id: userId, username: `demo_${role}`, role, busId: role === "operator" ? "HP-03-4102" : "" } });
    }

    if (url.includes('/api/auth/logout')) {
      localStorage.removeItem('mock_jwt_token');
      return jsonRes({ ok: true });
    }

    if (url.includes('/api/admin')) {
      if (role !== 'admin') return jsonRes({ error: "Forbidden" }, 403);
      if (url.includes('/routes')) return jsonRes(TIER2_DEMO_ROUTES);
      if (url.includes('/stops')) return jsonRes(TIER2_DEMO_STOPS["HRTC-SML-CHD"]);
      if (url.includes('/users')) return jsonRes({
        users: [
          { _id: "u1", username: "admin", role: "admin" },
          { _id: "u2", username: "bus101", role: "operator", busId: "HP-03-4102" },
          { _id: "u3", username: "passenger", role: "commuter" }
        ],
        total: 3, page: 1, pages: 1
      });
      return jsonRes({ ok: true });
    }

    if (url.includes('/api/gps/update')) {
      if (role !== 'operator' && role !== 'admin') return jsonRes({ error: "Forbidden" }, 403);
      return jsonRes({ ok: true, status: "GPS Update Saved" });
    }

    const fallback = handleReadFallback();
    if (fallback) return fallback;

    return originalFetch(...args);
  };
}
