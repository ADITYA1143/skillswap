import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import Avatar from "./Avatar";
import Button from "./Button";
import {
  AVAILABILITY_OPTIONS,
  EXPERIENCE_LEVELS,
  LEARNING_PREFERENCE_OPTIONS,
} from "../constants/skillCatalog";

const INPUT_CLASS =
  "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted hover:border-line-strong focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-cobalt-600/20 transition-colors";

function ProfileDetailsForm({ onSaved, submitLabel = "Save Profile" }) {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [education, setEducation] = useState(user?.education || "");
  const [institution, setInstitution] = useState(user?.institution || "");
  const [location, setLocation] = useState(user?.location || "");
  const [experienceLevel, setExperienceLevel] = useState(
    user?.experienceLevel || "Beginner"
  );
  const [availability, setAvailability] = useState(
    user?.availability || "Flexible"
  );
  const [learningPreferences, setLearningPreferences] = useState(
    user?.learningPreferences || []
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const togglePreference = (pref) => {
    setLearningPreferences((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.put("/users/profile", {
        name: name.trim(),
        avatar: avatar.trim(),
        bio: bio.trim(),
        education: education.trim(),
        institution: institution.trim(),
        location: location.trim(),
        experienceLevel,
        availability,
        learningPreferences,
      });
      updateUser(res.data.user);
      setSuccess("Profile details saved.");
      showToast("Profile details saved.", { type: "success" });
      if (onSaved) {
        onSaved(res.data.user);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save profile details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-line">
        <Avatar name={name || user?.name} src={avatar} size="lg" />
        <div className="flex-1">
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Profile Picture URL (optional)
          </label>
          <input
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className={INPUT_CLASS}
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Leave empty to use your initials badge automatically.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-2.5 text-sm text-semantic-error dark:text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2.5 text-sm text-semantic-success dark:text-emerald-300"
        >
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Full name
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Location (optional)
          </label>
          <input
            type="text"
            maxLength={100}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Bengaluru, India"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Education / Program
          </label>
          <input
            type="text"
            maxLength={120}
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            placeholder="e.g., MCA, B.Tech Computer Science"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            College or Institution
          </label>
          <input
            type="text"
            maxLength={120}
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g., Delhi University"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Overall experience level
          </label>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className={INPUT_CLASS}
          >
            {EXPERIENCE_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            Availability
          </label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className={INPUT_CLASS}
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-ink">Bio</label>
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {bio.length}/500
          </span>
        </div>
        <textarea
          rows={3}
          maxLength={500}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell peers about your background, what you love building, and how you like to learn."
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <span className="block text-xs font-semibold text-ink mb-2">
          Learning preferences
        </span>
        <div className="flex flex-wrap gap-2">
          {LEARNING_PREFERENCE_OPTIONS.map((pref) => {
            const active = learningPreferences.includes(pref);
            return (
              <button
                key={pref}
                type="button"
                onClick={() => togglePreference(pref)}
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

      <div className="pt-2">
        <Button type="submit" loading={submitting} size="md">
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default ProfileDetailsForm;
