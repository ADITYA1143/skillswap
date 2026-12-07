import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import Avatar from "./Avatar";
import {
  AVAILABILITY_OPTIONS,
  EXPERIENCE_LEVELS,
  LEARNING_PREFERENCE_OPTIONS,
} from "../constants/skillCatalog";

function ProfileDetailsForm({ onSaved, submitLabel = "Save Profile" }) {
  const { user, updateUser } = useAuth();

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
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100">
        <Avatar name={name || user?.name} src={avatar} size="lg" />
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Profile Picture URL (optional)
          </label>
          <input
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
          <p className="mt-1 text-xs text-slate-500">
            Leave empty to use your initials badge automatically.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Full name
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Location (optional)
          </label>
          <input
            type="text"
            maxLength={100}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Bengaluru, India"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Education / Program
          </label>
          <input
            type="text"
            maxLength={120}
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            placeholder="e.g., MCA, B.Tech Computer Science"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            College or Institution
          </label>
          <input
            type="text"
            maxLength={120}
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g., Delhi University"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Overall experience level
          </label>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          >
            {EXPERIENCE_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Availability
          </label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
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
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-medium text-slate-700">
            Bio
          </label>
          <span className="text-xs text-slate-400">{bio.length}/500</span>
        </div>
        <textarea
          rows={3}
          maxLength={500}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell peers about your background, what you love building, and how you like to learn."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        />
      </div>

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-2">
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

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ProfileDetailsForm;
