import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Shield, Sliders } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import {
  AVAILABILITY_OPTIONS,
  LEARNING_PREFERENCE_OPTIONS,
} from "../constants/skillCatalog";

function Settings() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  // Learning preferences & availability
  const [availability, setAvailability] = useState(
    user?.availability || "Flexible"
  );
  const [learningPreferences, setLearningPreferences] = useState(
    user?.learningPreferences || []
  );
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefMsg, setPrefMsg] = useState("");
  const [prefErr, setPrefErr] = useState("");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const togglePref = (pref) => {
    setLearningPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setPrefMsg("");
    setPrefErr("");
    setPrefSaving(true);
    try {
      const res = await API.put("/users/profile", {
        availability,
        learningPreferences,
      });
      updateUser(res.data.user);
      setPrefMsg("Learning preferences updated.");
    } catch (err) {
      setPrefErr(
        err.response?.data?.message || "Unable to update preferences."
      );
    } finally {
      setPrefSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (!currentPassword) {
      setPwErr("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPwErr("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("New password and confirmation do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await API.put("/auth/password", {
        currentPassword,
        newPassword,
      });
      setPwMsg(res.data?.message || "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwErr(
        err.response?.data?.message || "Unable to change password right now."
      );
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage your learning preferences, password, and account security"
    >
      <div className="max-w-3xl space-y-6">
        {/* Account Overview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Account Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">Registered Name</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {user?.name}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">Email Address</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {user?.email}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">Member Since</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {memberSince}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
              <p className="text-xs text-slate-500">Profile Status</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {user?.profileCompleted ? "Complete" : "Incomplete"}
              </p>
            </div>
          </div>
        </section>

        {/* Availability & Preferences */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sliders className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Availability &amp; Learning Preferences
            </h2>
          </div>

          {prefErr && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {prefErr}
            </div>
          )}
          {prefMsg && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-700">
              {prefMsg}
            </div>
          )}

          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Availability
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full sm:w-64 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Learning Styles
              </span>
              <div className="flex flex-wrap gap-2">
                {LEARNING_PREFERENCE_OPTIONS.map((pref) => {
                  const active = learningPreferences.includes(pref);
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => togglePref(pref)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
                        active
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "bg-white border-slate-300 text-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {pref}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" loading={prefSaving}>
              Save Preferences
            </Button>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Change Password
            </h2>
          </div>

          {pwErr && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {pwErr}
            </div>
          )}
          {pwMsg && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-700"
            >
              {pwMsg}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              id="current-password"
              type="password"
              label="Current password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="new-password"
                type="password"
                label="New password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number"
              />
              <Input
                id="confirm-password"
                type="password"
                label="Confirm new password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />
            </div>

            <Button type="submit" loading={pwSaving}>
              Update Password
            </Button>
          </form>
        </section>

        {/* Session Sign-out */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Session</h2>
            <p className="text-sm text-slate-600">
              Sign out from your current SkillSwap session on this browser.
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </section>
      </div>
    </AppLayout>
  );
}

export default Settings;
