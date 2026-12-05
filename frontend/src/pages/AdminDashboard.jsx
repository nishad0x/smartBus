import { motion, AnimatePresence } from "framer-motion";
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
    "w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081020] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#4a78d8] transition-colors";

  return (
    <div className="min-h-dvh pb-12 transition-colors bg-[#f8fafc] text-slate-900 dark:bg-[#060b16] dark:text-slate-100 font-sans">
      <GovHeader
        onToggleTheme={toggleTheme}
        themeLabel={theme === "dark" ? "night" : "day"}
      />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white m-0">
              Transit Control Panel
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Manage bus routes, town stops, and team accounts
            </p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Admin Active
          </span>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 rounded-2xl text-xs font-medium flex justify-between items-center gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Routes & Stops Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Routes */}
          <section className="lg:col-span-4 bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <RouteIcon size={17} className="text-[#4a78d8] dark:text-[#82a7eb]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">Routes</h2>
              </div>
              <span className="text-xs text-slate-400 font-semibold">{routes.length}</span>
            </div>

            <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800/80">
                <input
                  className={inputClass}
                  placeholder="Route ID (e.g. PTL-CHD)"
                  value={newRouteId}
                  onChange={(e) => setNewRouteId(e.target.value)}
                />
                <input
                  className={inputClass}
                  placeholder="Route Name (e.g. Patiala to Chandigarh)"
                  value={newRouteName}
                  onChange={(e) => setNewRouteName(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleCreateRoute}
                  className="w-full h-10 rounded-xl bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Add Route</span>
                </button>
              </div>

              <div className="flex-1 space-y-2 max-h-72 overflow-y-auto">
                {routesLoading ? (
                  <div className="text-xs text-slate-400 text-center py-8">Loading routes...</div>
                ) : (
                  routes.map((r) => (
                    <div
                      key={r.routeId}
                      onClick={() => setSelectedRoute(r)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                        selectedRoute?.routeId === r.routeId
                          ? "bg-blue-50/70 dark:bg-blue-950/30 border-[#4a78d8] dark:border-[#82a7eb]"
                          : "bg-white dark:bg-[#081020]/50 border-slate-200/70 dark:border-slate-800 hover:border-slate-300"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0b1f4d] dark:text-[#82a7eb]">
                          {r.routeId}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                          {r.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRoute(r.routeId);
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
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
          <section className="lg:col-span-8 bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin size={17} className="text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  Route Stops {selectedRoute ? `· ${selectedRoute.routeId}` : ""}
                </h2>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col">
              {!selectedRoute ? (
                <div className="flex-1 flex flex-col items-center justify-center p-10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
                  <MapPin size={28} className="mb-2 opacity-40" />
                  Select a route on the left to view or add stops.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800/80">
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
                        className="px-3.5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-slate-800">
                    {stopsLoading ? (
                      <div className="text-xs text-slate-400 text-center py-8">Loading stops...</div>
                    ) : (
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-[#081020] border-b border-slate-200/70 dark:border-slate-800 text-slate-500">
                            <th className="px-4 py-3 font-semibold">#</th>
                            <th className="px-4 py-3 font-semibold">Stop ID</th>
                            <th className="px-4 py-3 font-semibold">Name</th>
                            <th className="px-4 py-3 font-semibold hidden sm:table-cell">Coordinates</th>
                            <th className="px-4 py-3 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {stops.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                                No stops added yet.
                              </td>
                            </tr>
                          ) : (
                            stops.map((s) => (
                              <tr key={s.stopId} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40">
                                <td className="px-4 py-3 font-bold text-[#0b1f4d] dark:text-[#82a7eb] tabular-nums">
                                  {s.sequence}
                                </td>
                                <td className="px-4 py-3 font-semibold">{s.stopId}</td>
                                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{s.name_en}</td>
                                <td className="px-4 py-3 text-slate-400 tabular-nums hidden sm:table-cell">
                                  {Number(s.lat).toFixed(4)}, {Number(s.lng).toFixed(4)}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteStop(s.stopId)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                    aria-label={`Delete ${s.stopId}`}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Users Table */}
        <section className="bg-white dark:bg-[#0d1526] border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users size={17} className="text-[#4a78d8] dark:text-[#82a7eb]" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                Users & Operators
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openUserModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] dark:hover:bg-[#5c89e6] text-white text-xs font-semibold transition-colors"
            >
              <Plus size={14} />
              <span>Add User</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#081020] text-slate-500 border-b border-slate-200/70 dark:border-slate-800">
                  <th className="px-5 py-3.5 font-semibold">Username</th>
                  <th className="px-5 py-3.5 font-semibold">Role</th>
                  <th className="px-5 py-3.5 font-semibold hidden sm:table-cell">Assigned Bus</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {usersLoading ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-slate-400">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-10 text-center text-slate-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40">
                      <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {u.username}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                            u.role === "admin"
                              ? "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"
                              : u.role === "operator"
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {u.role === "admin" && <Shield size={11} />}
                          {u.role === "operator" && <Bus size={11} />}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                        {u.busId || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openUserModal(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                        >
                          <Pencil size={12} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-semibold transition-colors"
                        >
                          <Trash2 size={12} />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 dark:bg-[#081020] px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">
              Page {userPage} of {Math.max(1, totalPages)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={userPage <= 1}
                onClick={() => setUserPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={userPage >= totalPages}
                onClick={() => setUserPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* User Modal */}
      <AnimatePresence>
        {userModal.open && (
          <div className="fixed inset-0 z-[200] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white dark:bg-[#0d1526] w-full max-w-sm rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
                  {userModal.editingMap ? "Edit User" : "Add User"}
                </h3>
                <button
                  type="button"
                  onClick={() => setUserModal({ ...userModal, open: false })}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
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
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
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
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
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
                    <label className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5">
                      Assigned Bus ID
                    </label>
                    <input
                      className={inputClass}
                      value={userModal.busId || ""}
                      onChange={(e) => setUserModal({ ...userModal, busId: e.target.value })}
                      placeholder="e.g. BUS-101"
                    />
                  </div>
                )}

                <div className="flex gap-2.5 justify-end pt-2">
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    onClick={() => setUserModal({ ...userModal, open: false })}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!userModal.username || (!userModal.editingMap && !userModal.password)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0b1f4d] hover:bg-[#193268] dark:bg-[#4a78d8] text-white disabled:opacity-50"
                    onClick={handleSaveUser}
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
