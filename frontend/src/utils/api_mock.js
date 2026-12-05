export const TIER2_DEMO_ROUTES = [
  {
    routeId: "CITY-1",
    name: "Bus Stand ↔ Railway Station Loop",
    agency: "City Mini-Bus",
    busType: "City Shuttle",
    fareRange: "₹10 – ₹20",
    frequency: "Every 15 min",
    isActive: true
  },
  {
    routeId: "CITY-2",
    name: "University ↔ Civil Hospital ↔ Market",
    agency: "City Shuttle",
    busType: "Electric Mini",
    fareRange: "₹15 – ₹25",
    frequency: "Every 20 min",
    isActive: true
  },
  {
    routeId: "PTL-CHD",
    name: "Patiala ↔ Chandigarh (Via Rajpura)",
    agency: "PRTC",
    busType: "Express",
    fareRange: "₹45 – ₹95",
    frequency: "Every 25 min",
    isActive: true
  },
  {
    routeId: "CHD-LDH",
    name: "Chandigarh ↔ Ludhiana (Via Kharar)",
    agency: "Punjab Roadways",
    busType: "Express",
    fareRange: "₹50 – ₹130",
    frequency: "Every 20 min",
    isActive: true
  },
  {
    routeId: "LDH-JAL",
    name: "Ludhiana ↔ Jalandhar (Via Phagwara)",
    agency: "PUNBUS",
    busType: "Ordinary",
    fareRange: "₹35 – ₹85",
    frequency: "Every 25 min",
    isActive: true
  },
  {
    routeId: "AMB-KNL",
    name: "Ambala ↔ Karnal (Via Kurukshetra)",
    agency: "Haryana Roadways",
    busType: "Deluxe",
    fareRange: "₹40 – ₹90",
    frequency: "Every 30 min",
    isActive: true
  }
];

export const TIER2_DEMO_STOPS = {
  "CITY-1": [
    { stopId: "C1-1", routeId: "CITY-1", name_en: "Main Bus Stand", lat: 30.3398, lng: 76.3869, sequence: 1, scheduled: "08:00 AM" },
    { stopId: "C1-2", routeId: "CITY-1", name_en: "Fountain Chowk", lat: 30.3422, lng: 76.3921, sequence: 2, scheduled: "08:08 AM" },
    { stopId: "C1-3", routeId: "CITY-1", name_en: "Civil Hospital", lat: 30.3456, lng: 76.4012, sequence: 3, scheduled: "08:16 AM" },
    { stopId: "C1-4", routeId: "CITY-1", name_en: "Model Town Market", lat: 30.3490, lng: 76.4085, sequence: 4, scheduled: "08:24 AM" },
    { stopId: "C1-5", routeId: "CITY-1", name_en: "Railway Station", lat: 30.3338, lng: 76.4142, sequence: 5, scheduled: "08:32 AM" }
  ],
  "CITY-2": [
    { stopId: "C2-1", routeId: "CITY-2", name_en: "University Gate", lat: 30.3592, lng: 76.4472, sequence: 1, scheduled: "08:15 AM" },
    { stopId: "C2-2", routeId: "CITY-2", name_en: "Urban Estate Phase 2", lat: 30.3515, lng: 76.4280, sequence: 2, scheduled: "08:25 AM" },
    { stopId: "C2-3", routeId: "CITY-2", name_en: "Main Bus Stand", lat: 30.3398, lng: 76.3869, sequence: 3, scheduled: "08:38 AM" },
    { stopId: "C2-4", routeId: "CITY-2", name_en: "Grain Market (Mandi)", lat: 30.3285, lng: 76.3740, sequence: 4, scheduled: "08:48 AM" },
    { stopId: "C2-5", routeId: "CITY-2", name_en: "Industrial Focal Point", lat: 30.3195, lng: 76.3588, sequence: 5, scheduled: "09:00 AM" }
  ],
  "PTL-CHD": [
    { stopId: "S-200", routeId: "PTL-CHD", name_en: "Patiala Bus Stand", lat: 30.3398, lng: 76.3869, sequence: 1, scheduled: "07:30 AM" },
    { stopId: "S-201", routeId: "PTL-CHD", name_en: "Rajpura Town Bypass", lat: 30.4840, lng: 76.5940, sequence: 2, scheduled: "08:05 AM" },
    { stopId: "S-202", routeId: "PTL-CHD", name_en: "Banur Gate", lat: 30.5542, lng: 76.7186, sequence: 3, scheduled: "08:25 AM" },
    { stopId: "S-203", routeId: "PTL-CHD", name_en: "Zirakpur Flyover", lat: 30.6425, lng: 76.8173, sequence: 4, scheduled: "08:45 AM" },
    { stopId: "S-204", routeId: "PTL-CHD", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 5, scheduled: "09:10 AM" }
  ],
  "CHD-LDH": [
    { stopId: "S-100", routeId: "CHD-LDH", name_en: "Sector 43 ISBT Chandigarh", lat: 30.7242, lng: 76.7570, sequence: 1, scheduled: "08:00 AM" },
    { stopId: "S-101", routeId: "CHD-LDH", name_en: "Kharar Bus Stand", lat: 30.7463, lng: 76.6469, sequence: 2, scheduled: "08:25 AM" },
    { stopId: "S-102", routeId: "CHD-LDH", name_en: "Morinda Chowk", lat: 30.7909, lng: 76.4981, sequence: 3, scheduled: "08:50 AM" },
    { stopId: "S-103", routeId: "CHD-LDH", name_en: "Samrala Bus Stand", lat: 30.8364, lng: 76.1912, sequence: 4, scheduled: "09:25 AM" },
    { stopId: "S-104", routeId: "CHD-LDH", name_en: "Ludhiana ISBT", lat: 30.9009, lng: 75.8572, sequence: 5, scheduled: "10:10 AM" }
  ],
  "LDH-JAL": [
    { stopId: "S-300", routeId: "LDH-JAL", name_en: "Ludhiana ISBT", lat: 30.9009, lng: 75.8572, sequence: 1, scheduled: "09:00 AM" },
    { stopId: "S-301", routeId: "LDH-JAL", name_en: "Phillaur GT Road", lat: 31.0282, lng: 75.7886, sequence: 2, scheduled: "09:25 AM" },
    { stopId: "S-302", routeId: "LDH-JAL", name_en: "Goraya Chowk", lat: 31.1264, lng: 75.7712, sequence: 3, scheduled: "09:45 AM" },
    { stopId: "S-303", routeId: "LDH-JAL", name_en: "Phagwara Bus Stand", lat: 31.2240, lng: 75.7708, sequence: 4, scheduled: "10:05 AM" },
    { stopId: "S-304", routeId: "LDH-JAL", name_en: "Jalandhar City ISBT", lat: 31.3260, lng: 75.5762, sequence: 5, scheduled: "10:35 AM" }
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
  { busId: "PB-11-104", routeId: "CITY-1", direction: "outbound", lat: 30.3422, lng: 76.3921, speed: 28, heading: 90, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "PB-11-109", routeId: "CITY-1", direction: "return", lat: 30.3490, lng: 76.4085, speed: 24, heading: 270, busStatus: "On Route", occupancy: "Filling Fast", stopIndex: 3, timestamp: new Date().toISOString() },
  { busId: "PB-11-212", routeId: "CITY-2", direction: "outbound", lat: 30.3515, lng: 76.4280, speed: 26, heading: 230, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "PB-11-402", routeId: "PTL-CHD", direction: "outbound", lat: 30.4840, lng: 76.5940, speed: 48, heading: 45, busStatus: "On Route", occupancy: "Filling Fast", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "PB-11-408", routeId: "PTL-CHD", direction: "return", lat: 30.6425, lng: 76.8173, speed: 52, heading: 225, busStatus: "On Route", occupancy: "Crowded", stopIndex: 3, timestamp: new Date().toISOString() },
  { busId: "BUS-101", routeId: "CHD-LDH", direction: "outbound", lat: 30.7463, lng: 76.6469, speed: 54, heading: 270, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 1, timestamp: new Date().toISOString() },
  { busId: "PB-10-819", routeId: "LDH-JAL", direction: "outbound", lat: 31.1264, lng: 75.7712, speed: 52, heading: 350, busStatus: "On Route", occupancy: "Seats Available", stopIndex: 2, timestamp: new Date().toISOString() },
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
          return jsonRes(TIER2_DEMO_STOPS[rid] || TIER2_DEMO_STOPS["CITY-1"]);
        }
        return jsonRes(TIER2_DEMO_ROUTES);
      }
      if (url.includes('/latest')) {
        return jsonRes({ ok: true, data: TIER2_DEMO_BUSES[0] });
      }
      if (url.includes('/eta')) {
        return jsonRes({
          ok: true,
          busId: "BUS-101",
          routeId: "CHD-LDH",
          speedKmh: 54,
          calculatedAt: new Date().toISOString(),
          nextStops: [
            { stopId: "S-102", routeId: "CHD-LDH", name_en: "Morinda Chowk", sequence: 3, distanceKm: 6.4, etaMinutes: 8 },
            { stopId: "S-103", routeId: "CHD-LDH", name_en: "Samrala Bus Stand", sequence: 4, distanceKm: 28.5, etaMinutes: 35 }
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
      return jsonRes({ ok: true, user: { id: userId, username: `demo_${role}`, role, busId: role === "operator" ? "BUS-101" : "" } });
    }

    if (url.includes('/api/auth/logout')) {
      localStorage.removeItem('mock_jwt_token');
      return jsonRes({ ok: true });
    }

    if (url.includes('/api/admin')) {
      if (role !== 'admin') return jsonRes({ error: "Forbidden" }, 403);
      if (url.includes('/routes')) return jsonRes(TIER2_DEMO_ROUTES);
      if (url.includes('/stops')) return jsonRes(TIER2_DEMO_STOPS["CITY-1"]);
      if (url.includes('/users')) return jsonRes({
        users: [
          { _id: "u1", username: "admin", role: "admin" },
          { _id: "u2", username: "bus101", role: "operator", busId: "BUS-101" },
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
