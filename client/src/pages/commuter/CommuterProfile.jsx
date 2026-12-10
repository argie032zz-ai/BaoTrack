import { useEffect, useState } from "react";
import {
  UserCircle,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import userService from "../../services/userService";
import { useAuth } from "../../context/AuthContext";

const initialForm = {
  name: "",
  email: "",
  phone_number: "",
};

export default function CommuterProfile({ onBack }) {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await userService.getMyProfile();
      const user = response?.user ?? response?.data?.user ?? response;

      setProfile(user);
      setForm({
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone_number: user?.phone_number ?? "",
      });
    } catch (err) {
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setForm({
      name: profile?.name ?? "",
      email: profile?.email ?? "",
      phone_number: profile?.phone_number ?? "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone_number: form.phone_number.trim() || null,
      };

      const response = await userService.updateMyProfile(payload);
      const updatedUser =
        response?.user ?? response?.data?.user ?? response;

      setProfile(updatedUser);
      setForm({
        name: updatedUser.name ?? "",
        email: updatedUser.email ?? "",
        phone_number: updatedUser.phone_number ?? "",
      });

      updateUser?.(updatedUser);

      setEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="flex items-center gap-3 text-[#2e4540]">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Loading your profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-gray-200 bg-white p-2 text-[#2e4540] transition hover:bg-gray-50"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <div>
            <h1 className="text-2xl font-bold text-[#2e4540]">
              My Profile
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage your personal account information.
            </p>
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#d3d3ff] px-4 py-2.5 font-semibold text-[#2e4540] transition hover:opacity-80"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 bg-[#ffffe3] p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d3d3ff] text-[#2e4540]">
            <UserCircle className="h-12 w-12" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#2e4540]">
              {profile?.name}
            </h2>
            <p className="text-sm capitalize text-gray-600">
              {profile?.role || "Commuter"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-6">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block text-sm font-semibold text-[#2e4540]"
            >
              Full Name
            </label>

            <div className="relative">
              <UserCircle className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="profile-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                disabled={!editing}
                required
                maxLength={150}
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-[#a5a5ed] disabled:bg-gray-50 disabled:text-gray-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 block text-sm font-semibold text-[#2e4540]"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="profile-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                disabled={!editing}
                required
                maxLength={255}
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-[#a5a5ed] disabled:bg-gray-50 disabled:text-gray-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-2 block text-sm font-semibold text-[#2e4540]"
            >
              Phone Number
            </label>

            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="profile-phone"
                name="phone_number"
                type="tel"
                value={form.phone_number}
                onChange={handleChange}
                disabled={!editing}
                placeholder="+639XXXXXXXXX"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-[#a5a5ed] disabled:bg-gray-50 disabled:text-gray-600"
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Use international format, for example +639XXXXXXXXX.
              This field is optional.
            </p>
          </div>

          {editing && (
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#adebb3] px-5 py-2.5 font-semibold text-[#2e4540] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
