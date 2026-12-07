import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Moon, Shield, Sliders, Sun } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import AppLayout from "../components/AppLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import {
  AVAILABILITY_OPTIONS,
  LEARNING_PREFERENCE_OPTIONS,
} from "../constants/skillCatalog";

function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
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
      const msg = "Learning preferences updated.";
      setPrefMsg(msg);
      showToast(msg, { type: "success" });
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
      const msg = res.data?.message || "Password updated successfully.";
      setPwMsg(msg);
      showToast(msg, { type: "success" });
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
      subtitle="Manage your appearance, learning preferences, password, and security"
    >
      <div className="max-w-3xl space-y-6">
        {/* Account Overview */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
            <h2 className="font-display text-base font-bold text-ink">
              Account Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-canvas border border-line p-3.5">
              <p className="text-xs text-ink-secondary">Registered Name</p>
              <p className="mt-0.5 font-semibold text-ink">{user?.name}</p>
            </div>
            <div className="rounded-xl bg-canvas border border-line p-3.5">
              <p className="text-xs text-ink-secondary">Email Address</p>
              <p className="mt-0.5 font-semibold text-ink">{user?.email}</p>
            </div>
            <div className="rounded-xl bg-canvas border border-line p-3.5">
              <p className="text-xs text-ink-secondary">Member Since</p>
              <p className="mt-0.5 font-semibold text-ink">{memberSince}</p>
            </div>
            <div className="rounded-xl bg-canvas border border-line p-3.5">
              <p className="text-xs text-ink-secondary">Profile Status</p>
              <p className="mt-0.5 font-semibold text-ink">
                {user?.profileCompleted ? "Complete" : "Incomplete"}
              </p>
            </div>
          </div>
        </section>

        {/* Appearance / Theme */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Appearance
            </h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Choose how SkillSwap looks on this device. Preference is saved
              locally.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                theme === "light"
                  ? "border-cobalt-600 bg-cobalt-50 text-cobalt-800 dark:bg-cobalt-900/50 dark:text-cobalt-200"
                  : "border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
              }`}
            >
              <Sun className="h-4 w-4 text-amberwarm-600" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                theme === "dark"
                  ? "border-cobalt-500 bg-cobalt-900/60 text-cobalt-200"
                  : "border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
              }`}
            >
              <Moon className="h-4 w-4 text-cobalt-400" />
              Dark Mode
            </button>
          </div>
        </section>

        {/* Availability & Preferences */}
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Sliders className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
            <h2 className="font-display text-base font-bold text-ink">
              Availability &amp; Learning Preferences
            </h2>
          </div>

          {prefErr && (
            <div className="mb-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-sm text-semantic-error dark:text-red-300">
              {prefErr}
            </div>
          )}
          {prefMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2.5 text-sm text-semantic-success dark:text-emerald-300">
              {prefMsg}
            </div>
          )}

          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Preferred Availability
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full sm:w-64 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-cobalt-600 focus:outline-none"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-ink mb-2">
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
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                        active
                          ? "bg-cobalt-700 dark:bg-cobalt-500 border-cobalt-700 dark:border-cobalt-500 text-white shadow-xs"
                          : "bg-surface border-line text-ink-secondary hover:text-ink hover:border-cobalt-300 dark:hover:border-cobalt-600"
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
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-5 w-5 text-cobalt-700 dark:text-cobalt-300" />
            <h2 className="font-display text-base font-bold text-ink">
              Change Password
            </h2>
          </div>

          {pwErr && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-sm text-semantic-error dark:text-red-300"
            >
              {pwErr}
            </div>
          )}
          {pwMsg && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2.5 text-sm text-semantic-success dark:text-emerald-300"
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
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Session
            </h2>
            <p className="text-sm text-ink-secondary">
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
