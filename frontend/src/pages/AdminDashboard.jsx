import { useEffect, useState } from "react";
import {
  Route as RouteIcon,
  MapPin,
  Users,
  Plus,
  Trash2,
  Pencil,
  AlertTriangle,
  X,
  Shield,
  Bus
} from "lucide-react";
import GovHeader from "../components/GovHeader";
import useTheme from "../hooks/useTheme";
import {
  listRoutes,
  createRoute,
  deleteRoute,
  listStops,
  createStop,
  deleteStop,
  listUsers,
  createUser,
  updateUser,
  deleteUser
} from "../api";

export default function AdminDashboard() {
  const { theme, toggleTheme } = useTheme();
  const [error, setError] = useState("");

  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [newRouteId, setNewRouteId] = useState("");
  const [newRouteName, setNewRouteName] = useState("");
  const [routesLoading, setRoutesLoading] = useState(false);

  const [stops, setStops] = useState([]);
  const [stopsLoading, setStopsLoading] = useState(false);
  const [newStop, setNewStop] = useState({ stopId: "", name_en: "", lat: "", lng: "", sequence: "" });

  const [users, setUsers] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userModal, setUserModal] = useState({
    open: false,
    editingMap: null,
    username: "",
    password: "",
    role: "commuter",
    busId: ""
  });

  useEffect(() => {
    loadRoutes();
    loadUsers(userPage);
  }, [userPage]);

  useEffect(() => {
    if (selectedRoute) loadStops(selectedRoute.routeId);
    else setStops([]);
  }, [selectedRoute]);

  async function loadRoutes() {
    try {
      setRoutesLoading(true);
      setRoutes(await listRoutes());
    } catch (e) {
      setError(e.message);
    } finally {
      setRoutesLoading(false);
    }
  }

  async function loadStops(rid) {
    try {
      setStopsLoading(true);
      setStops(await listStops(rid));
    } catch (e) {
      setError(e.message);
    } finally {
      setStopsLoading(false);
    }
  }

  async function loadUsers(p) {
    try {
      setUsersLoading(true);
      const res = await listUsers(p, 5);
      setUsers(Array.isArray(res.users) ? res.users : []);
      setTotalPages(res.pages || 1);
    } catch (e) {
      setError(String(e.message || e));
    } finally {
      setUsersLoading(false);
    }
  }

  const handleCreateRoute = async () => {
    if (!newRouteId || !newRouteName) return setError("Route ID and name are required.");
    try {
      await createRoute({ routeId: newRouteId, name: newRouteName });
      setNewRouteId("");
      setNewRouteName("");
      loadRoutes();
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const handleDeleteRoute = async (routeId) => {
    if (!confirm("Delete this route and its stops?")) return;
    try {
      await deleteRoute(routeId);
      if (selectedRoute?.routeId === routeId) setSelectedRoute(null);
      loadRoutes();
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const handleCreateStop = async () => {
    try {
      const payload = {
        stopId: newStop.stopId,
        routeId: selectedRoute.routeId,
        name_en: newStop.name_en,
        lat: Number(newStop.lat),
        lng: Number(newStop.lng),
        sequence: Number(newStop.sequence)
      };
      await createStop(payload);
      setNewStop({ stopId: "", name_en: "", lat: "", lng: "", sequence: "" });
      loadStops(selectedRoute.routeId);
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const handleDeleteStop = async (stopId) => {
    if (!confirm("Delete this stop?")) return;
    try {
      await deleteStop(stopId);
      loadStops(selectedRoute.routeId);
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const openUserModal = (u = null) => {
    setUserModal({
      open: true,
      editingMap: u,
      username: u ? u.username : "",
      password: "",
      role: u ? u.role : "commuter",
      busId: u ? u.busId : ""
    });
  };

  const handleSaveUser = async () => {
    try {
      if (userModal.editingMap) {
        const payload = { username: userModal.username, role: userModal.role, busId: userModal.busId };
        if (userModal.password) payload.password = userModal.password;
        await updateUser(userModal.editingMap._id, payload);
      } else {
        await createUser({
          username: userModal.username,
          password: userModal.password,
          role: userModal.role,
          busId: userModal.busId
        });
      }
      setUserModal({ ...userModal, open: false });
      loadUsers(userPage);
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm("Permanently delete this user?")) return;
    try {
      await deleteUser(id);
      loadUsers(userPage);
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const inputClass =
    "w-full h-11 px-3 rounded-lg border border-[#ced0d4] dark:border-[#324250] bg-white dark:bg-[#0a1317] text-base sm:text-xs font-medium text-[#1c1e21] dark:text-white focus:outline-none focus:border-2 focus:border-[#1876f2]";

  return (
    <div className="min-h-dvh pb-8 md:pb-12 transition-colors bg-white text-[#1c1e21] dark:bg-[#0a1317] dark:text-[#f1f4f7] font-sans">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="heading-editorial text-[24px] sm:text-[32px] font-medium tracking-tight text-[#0a1317] dark:text-white m-0">
              Transit Control Panel
            </h1>
            <p className="text-xs sm:text-sm text-[#5d6c7b] dark:text-[#9aa8b6] m-0 mt-0.5">
              Manage HRTC & regional bus routes, stands, and operator accounts
            </p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#31a24c] text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Admin Active
          </span>
        </div>

        {error && (
          <div className="p-4 bg-[#f0284a]/5 border border-[#f0284a] text-[#f0284a] rounded-xl text-xs font-bold flex justify-between items-center gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              className="p-1 rounded-full"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Routes */}
          <section className="lg:col-span-4 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <RouteIcon size={17} className="text-[#0064e0] dark:text-[#3b8ef5]" />
                <h2 className="text-sm font-bold text-[#0a1317] dark:text-white m-0">Routes</h2>
              </div>
              <span className="text-xs text-[#5d6c7b] font-bold">{routes.length}</span>
            </div>

            <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029]">
                <input
                  className={inputClass}
                  placeholder="Route ID (e.g. HRTC-SML-CHD)"
                  value={newRouteId}
                  onChange={(e) => setNewRouteId(e.target.value)}
                />
                <input
                  className={inputClass}
                  placeholder="Route Name (e.g. Shimla to Chandigarh)"
                  value={newRouteName}
                  onChange={(e) => setNewRouteName(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleCreateRoute}
                  className="w-full h-11 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Add Route</span>
                </button>
              </div>

              <div className="flex-1 space-y-2 max-h-72 overflow-y-auto">
                {routesLoading ? (
                  <div className="text-xs text-[#5d6c7b] text-center py-8">Loading routes...</div>
                ) : (
                  routes.map((r) => (
                    <div
                      key={r.routeId}
                      onClick={() => setSelectedRoute(r)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                        selectedRoute?.routeId === r.routeId
                          ? "bg-[#f1f4f7] dark:bg-[#142029] border-2 border-[#0143b5] dark:border-[#1876f2]"
                          : "bg-white dark:bg-[#0a1317] border-[#dee3e9] dark:border-[#22303c]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0064e0] dark:text-[#3b8ef5]">
                          {r.routeId}
                        </div>
                        <div className="text-xs text-[#1c1e21] dark:text-[#f1f4f7] truncate mt-0.5">
                          {r.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRoute(r.routeId);
                        }}
                        className="w-9 h-9 flex items-center justify-center rounded-full text-[#8595a4] hover:text-[#e41e3f] transition-colors shrink-0"
                        aria-label={`Delete ${r.routeId}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Stops */}
          <section className="lg:col-span-8 bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin size={17} className="text-[#31a24c]" />
                <h2 className="text-sm font-bold text-[#0a1317] dark:text-white m-0">
                  Route Stops {selectedRoute ? `· ${selectedRoute.routeId}` : ""}
                </h2>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col">
              {!selectedRoute ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 rounded-2xl border border-dashed border-[#ced0d4] dark:border-[#324250] text-center text-xs text-[#5d6c7b]">
                  <MapPin size={28} className="mb-2 opacity-40" />
                  Select a route on the left to view or add stops.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 rounded-2xl bg-[#f1f4f7] dark:bg-[#142029]">
                    <input
                      className={inputClass}
                      placeholder="Stop ID"
                      value={newStop.stopId}
                      onChange={(e) => setNewStop((v) => ({ ...v, stopId: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Stop Name"
                      value={newStop.name_en}
                      onChange={(e) => setNewStop((v) => ({ ...v, name_en: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Lat"
                      value={newStop.lat}
                      onChange={(e) => setNewStop((v) => ({ ...v, lat: e.target.value }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Lng"
                      value={newStop.lng}
                      onChange={(e) => setNewStop((v) => ({ ...v, lng: e.target.value }))}
                    />
                    <div className="col-span-2 sm:col-span-1 flex gap-2">
                      <input
                        className={`${inputClass} text-center`}
                        placeholder="Seq"
                        value={newStop.sequence}
                        onChange={(e) => setNewStop((v) => ({ ...v, sequence: e.target.value }))}
                      />
                      <button
                        type="button"
                        onClick={handleCreateStop}
                        className="px-4 h-11 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
                    {stopsLoading ? (
                      <div className="text-xs text-[#5d6c7b] text-center py-8">Loading stops...</div>
                    ) : stops.length === 0 ? (
                      <div className="text-xs text-[#5d6c7b] text-center py-8 px-4">
                        No stops added yet.
                      </div>
                    ) : (
                      <>
                        {/* Mobile stacked list */}
                        <div className="sm:hidden divide-y divide-[#dee3e9] dark:divide-[#22303c]">
                          {stops.map((s) => (
                            <div key={s.stopId} className="p-3.5 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs font-bold">
                                  <span className="text-[#0064e0] dark:text-[#3b8ef5] tabular-nums">#{s.sequence}</span>
                                  <span className="text-[#0a1317] dark:text-white">{s.stopId}</span>
                                </div>
                                <div className="text-xs text-[#444950] dark:text-[#9aa8b6] mt-0.5 truncate">
                                  {s.name_en}
                                </div>
                                <div className="text-[11px] text-[#8595a4] tabular-nums mt-0.5">
                                  {Number(s.lat).toFixed(4)}, {Number(s.lng).toFixed(4)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteStop(s.stopId)}
                                className="w-9 h-9 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#8595a4] hover:text-[#e41e3f] flex items-center justify-center shrink-0"
                                aria-label={`Delete ${s.stopId}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Desktop table */}
                        <div className="hidden sm:block overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-[#f1f4f7] dark:bg-[#142029] border-b border-[#dee3e9] dark:border-[#22303c] text-[#5d6c7b]">
                                <th className="px-4 py-3 font-bold">#</th>
                                <th className="px-4 py-3 font-bold">Stop ID</th>
                                <th className="px-4 py-3 font-bold">Name</th>
                                <th className="px-4 py-3 font-bold">Coordinates</th>
                                <th className="px-4 py-3 font-bold text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#dee3e9] dark:divide-[#22303c]">
                              {stops.map((s) => (
                                <tr key={s.stopId}>
                                  <td className="px-4 py-3 font-bold text-[#0064e0] dark:text-[#3b8ef5] tabular-nums">
                                    {s.sequence}
                                  </td>
                                  <td className="px-4 py-3 font-bold">{s.stopId}</td>
                                  <td className="px-4 py-3 text-[#444950] dark:text-[#9aa8b6]">{s.name_en}</td>
                                  <td className="px-4 py-3 text-[#8595a4] tabular-nums">
                                    {Number(s.lat).toFixed(4)}, {Number(s.lng).toFixed(4)}
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteStop(s.stopId)}
                                      className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#8595a4] hover:text-[#e41e3f]"
                                      aria-label={`Delete ${s.stopId}`}
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Users Table */}
        <section className="bg-white dark:bg-[#111b22] border border-[#dee3e9] dark:border-[#22303c] rounded-[24px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users size={17} className="text-[#0064e0] dark:text-[#3b8ef5]" />
              <h2 className="text-sm font-bold text-[#0a1317] dark:text-white m-0">
                Users & Operators
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openUserModal()}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-full bg-[#0064e0] active:bg-[#0457cb] text-white text-xs font-bold transition-colors shrink-0"
            >
              <Plus size={14} />
              <span>Add User</span>
            </button>
          </div>

          {usersLoading ? (
            <div className="px-5 py-10 text-center text-xs text-[#5d6c7b]">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-[#5d6c7b]">No users found.</div>
          ) : (
            <>
              {/* Mobile stacked user cards (prevents table horizontal overflow on 360px) */}
              <div className="sm:hidden divide-y divide-[#dee3e9] dark:divide-[#22303c]">
                {users.map((u) => (
                  <div key={u._id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#0a1317] dark:text-white truncate">
                          {u.username}
                        </div>
                        {u.busId && (
                          <div className="text-xs text-[#5d6c7b] dark:text-[#9aa8b6] mt-0.5">
                            Bus: {u.busId}
                          </div>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold capitalize shrink-0 ${
                          u.role === "admin"
                            ? "bg-[#a121ce] text-white"
                            : u.role === "operator"
                            ? "bg-[#0064e0] text-white"
                            : "bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white"
                        }`}
                      >
                        {u.role === "admin" && <Shield size={11} />}
                        {u.role === "operator" && <Bus size={11} />}
                        {u.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openUserModal(u)}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white text-xs font-bold"
                      >
                        <Pencil size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u._id)}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#e41e3f]/10 text-[#e41e3f] text-xs font-bold"
                      >
                        <Trash2 size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#f1f4f7] dark:bg-[#142029] text-[#5d6c7b] border-b border-[#dee3e9] dark:border-[#22303c]">
                      <th className="px-5 py-3.5 font-bold">Username</th>
                      <th className="px-5 py-3.5 font-bold">Role</th>
                      <th className="px-5 py-3.5 font-bold">Assigned Bus</th>
                      <th className="px-5 py-3.5 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#dee3e9] dark:divide-[#22303c]">
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="px-5 py-3.5 font-bold text-[#0a1317] dark:text-white">
                          {u.username}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                              u.role === "admin"
                                ? "bg-[#a121ce] text-white"
                                : u.role === "operator"
                                ? "bg-[#0064e0] text-white"
                                : "bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white"
                            }`}
                          >
                            {u.role === "admin" && <Shield size={11} />}
                            {u.role === "operator" && <Bus size={11} />}
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-[#5d6c7b] dark:text-[#9aa8b6]">
                          {u.busId || "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openUserModal(u)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white font-bold"
                          >
                            <Pencil size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u._id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#e41e3f]/10 text-[#e41e3f] font-bold"
                          >
                            <Trash2 size={12} />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="bg-[#f1f4f7] dark:bg-[#142029] px-5 py-3.5 border-t border-[#dee3e9] dark:border-[#22303c] flex justify-between items-center text-xs">
            <span className="text-[#5d6c7b] font-bold">
              Page {userPage} of {Math.max(1, totalPages)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={userPage <= 1}
                onClick={() => setUserPage((p) => p - 1)}
                className="min-h-[38px] px-4 py-2 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] font-bold disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={userPage >= totalPages}
                onClick={() => setUserPage((p) => p + 1)}
                className="min-h-[38px] px-4 py-2 rounded-full bg-white dark:bg-[#111b22] border border-[#ced0d4] dark:border-[#324250] font-bold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </main>

      {userModal.open && (
        <div className="fixed inset-0 z-[200] bg-[#0a1317]/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#111b22] w-full max-w-sm rounded-[24px] border border-[#dee3e9] dark:border-[#22303c] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#dee3e9] dark:border-[#22303c] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0a1317] dark:text-white m-0">
                {userModal.editingMap ? "Edit User" : "Add User"}
              </h3>
              <button
                type="button"
                onClick={() => setUserModal({ ...userModal, open: false })}
                className="p-1 text-[#5d6c7b]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                  Username
                </label>
                <input
                  className={inputClass}
                  value={userModal.username}
                  onChange={(e) => setUserModal({ ...userModal, username: e.target.value })}
                  placeholder="Username"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                  Password
                </label>
                <input
                  className={inputClass}
                  type="password"
                  value={userModal.password}
                  onChange={(e) => setUserModal({ ...userModal, password: e.target.value })}
                  placeholder={userModal.editingMap ? "Leave blank to keep current" : "••••••••"}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1c1e21] dark:text-[#f1f4f7] mb-1.5">
                  Role
                </label>
                <select
                  className={inputClass}
                  value={userModal.role}
                  onChange={(e) => setUserModal({ ...userModal, role: e.target.value })}
                >
                  <option value="commuter">Commuter</option>
                  <option value="operator">Operator (Driver)</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              {userModal.role === "operator" && (
                <div>
                  <label className="block text-xs font-bold text-[#31a24c] mb-1.5">
                    Assigned Bus ID
                  </label>
                  <input
                    className={inputClass}
                    value={userModal.busId || ""}
                    onChange={(e) => setUserModal({ ...userModal, busId: e.target.value })}
                    placeholder="e.g. HP-03-4102"
                  />
                </div>
              )}

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#f1f4f7] dark:bg-[#142029] text-[#1c1e21] dark:text-white"
                  onClick={() => setUserModal({ ...userModal, open: false })}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!userModal.username || (!userModal.editingMap && !userModal.password)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#0064e0] active:bg-[#0457cb] text-white disabled:bg-[#bcc0c4]"
                  onClick={handleSaveUser}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
