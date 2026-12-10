import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Pencil,
  UserCheck,
  UserX,
  RefreshCw,
  X,
  ShieldCheck,
  AlertCircle,
  Trash2,
} from "lucide-react";

import userService from "../../services/userService";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "commuter",
};

const roleLabels = {
  admin: "Administrator",
  commuter: "Commuter",
  dispatcher: "Dispatcher",
  toda: "TODA Officer",
  driver: "Driver",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadUsers = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await userService.getUsers({
          search,
          role: roleFilter,
          status: statusFilter,
        });

        setUsers(response.users || []);
      } catch (err) {
        setError(err.message || "Unable to load user accounts.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, roleFilter, statusFilter],
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);

    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingUser(null);
    setForm(initialForm);
    setError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingUser) {
        await userService.updateUser(editingUser.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          ...(editingUser.role !== "admin" ? { role: form.role } : {}),
        });

        setSuccess("User account updated successfully.");
      } else {
        await userService.createUser({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });

        setSuccess("User account created successfully.");
      }

      setModalOpen(false);
      setEditingUser(null);
      setForm(initialForm);

      await loadUsers(true);
    } catch (err) {
      setError(err.message || "Unable to save the user account.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (user) => {
    const newStatus = !user.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingStatus(user.id);
      setError("");
      setSuccess("");

      await userService.updateUserStatus(user.id, newStatus);

      setSuccess(
        `${user.name}'s account has been ${
          newStatus ? "activated" : "deactivated"
        }.`,
      );

      await loadUsers(true);
    } catch (err) {
      setError(err.message || "Unable to update account status.");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.is_active) {
      setError("Only inactive accounts can be permanently deleted.");
      return;
    }

    const confirmed = window.confirm(
      `PERMANENTLY DELETE ACCOUNT?\n\n` +
        `Name: ${user.name}\n` +
        `Email: ${user.email}\n\n` +
        `This action cannot be undone. Are you sure you want to continue?`,
    );

    if (!confirmed) return;

    try {
      setDeletingUser(user.id);
      setError("");
      setSuccess("");

      await userService.deleteUser(user.id);

      setSuccess(
        `${user.name}'s inactive account has been permanently deleted.`,
      );

      await loadUsers(true);
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete this account. It may have related records.",
      );
    } finally {
      setDeletingUser(null);
    }
  };

  const activeCount = users.filter((user) => user.is_active).length;
  const inactiveCount = users.length - activeCount;
  const adminCount = users.filter((user) => user.role === "admin").length;

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-emerald-600">
            Administration
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            User Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage BaoTrack user accounts and permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Plus size={18} />
          Create Account
        </button>
      </div>

      {/* Notifications */}
      {error && !modalOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Accounts"
          value={users.length}
          icon={Users}
          color="bg-blue-100 text-blue-700"
        />

        <SummaryCard
          title="Active Accounts"
          value={activeCount}
          icon={UserCheck}
          color="bg-emerald-100 text-emerald-700"
        />

        <SummaryCard
          title="Inactive Accounts"
          value={inactiveCount}
          icon={UserX}
          color="bg-rose-100 text-rose-700"
        />

        <SummaryCard
          title="Administrators"
          value={adminCount}
          icon={ShieldCheck}
          color="bg-violet-100 text-violet-700"
        />
      </div>

      {/* User table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4 md:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-slate-800">
                Registered Accounts
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and manage registered BaoTrack users.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadUsers(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">All roles</option>
              <option value="admin">Administrator</option>
              <option value="commuter">Commuter</option>
              <option value="dispatcher">Dispatcher</option>
              <option value="toda">TODA Officer</option>
              <option value="driver">Driver</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading user accounts...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={36} className="mx-auto text-slate-300" />

            <h3 className="mt-3 font-semibold text-slate-700">
              No accounts found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Date Created</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">
                        {user.name}
                      </div>

                      <div className="mt-1 text-sm text-slate-500">
                        {user.email}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={user.is_active} />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(user.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          title="Edit account"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(user)}
                          disabled={
                            updatingStatus === user.id ||
                            deletingUser === user.id
                          }
                          title={
                            user.is_active
                              ? "Deactivate account"
                              : "Activate account"
                          }
                          className={`rounded-lg border p-2 disabled:opacity-50 ${
                            user.is_active
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                          }`}
                        >
                          {user.is_active ? (
                            <UserX size={16} />
                          ) : (
                            <UserCheck size={16} />
                          )}
                        </button>

                        {!user.is_active && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user)}
                            disabled={
                              deletingUser === user.id ||
                              updatingStatus === user.id
                            }
                            title="Permanently delete inactive account"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingUser === user.id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-500">
          Showing {users.length} account{users.length !== 1 ? "s" : ""}
        </div>
      </section>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingUser ? "Edit User Account" : "Create User Account"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingUser
                    ? "Update the account information."
                    : "Add a new BaoTrack user."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  required
                  maxLength={150}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFormChange}
                  required
                  maxLength={255}
                  placeholder="Enter email address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Initial Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleFormChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Account Role
                </label>

                {editingUser?.role === "admin" ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    Administrator
                    <p className="mt-1 text-xs text-slate-400">
                      Administrator roles cannot be changed here.
                    </p>
                  </div>
                ) : (
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="commuter">Commuter</option>
                    <option value="dispatcher">Dispatcher</option>
                    <option value="toda">TODA Officer</option>
                    <option value="driver">Driver</option>
                  </select>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save Changes"
                      : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-emerald-500" : "bg-red-500"
        }`}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );
}
