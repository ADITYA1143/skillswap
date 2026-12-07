import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import SkillBadge from "./SkillBadge";
import {
  COMMON_SKILLS,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  WANTED_LEVELS,
  normalizeSkillName,
} from "../constants/skillCatalog";

const MODE_CONFIG = {
  offered: {
    title: "Skills You Can Teach",
    subtitle: "Add skills you know well enough to mentor others in.",
    endpoint: "/users/skills/offered",
    levelField: "proficiency",
    levelLabel: "Proficiency level",
    levels: PROFICIENCY_LEVELS,
    defaultLevel: "Intermediate",
    noteField: "description",
    noteLabel: "Short description (optional)",
    notePlaceholder: "e.g., Built 5+ React apps with hooks, routing, and Tailwind CSS.",
    emptyText: "No offered skills added yet. Pick a skill above or add your own.",
  },
  wanted: {
    title: "Skills You Want to Learn",
    subtitle: "Add skills you are actively looking to learn from peers.",
    endpoint: "/users/skills/wanted",
    levelField: "currentLevel",
    levelLabel: "Current knowledge level",
    levels: WANTED_LEVELS,
    defaultLevel: "Beginner",
    noteField: "learningGoal",
    noteLabel: "Learning goal (optional)",
    notePlaceholder: "e.g., Want to build REST APIs and data scripts in Python.",
    emptyText: "No wanted skills added yet. Pick a skill above or add your own.",
  },
};

function SkillManager({ mode = "offered" }) {
  const cfg = MODE_CONFIG[mode] || MODE_CONFIG.offered;
  const { user, updateUser } = useAuth();
  const skills = useMemo(
    () =>
      mode === "offered" ? user?.skillsOffered || [] : user?.skillsWanted || [],
    [mode, user?.skillsOffered, user?.skillsWanted]
  );

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [level, setLevel] = useState(cfg.defaultLevel);
  const [note, setNote] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const existingNormalized = useMemo(
    () => new Set(skills.map((s) => normalizeSkillName(s.name))),
    [skills]
  );

  const suggestedSkills = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    return COMMON_SKILLS.filter((item) => {
      if (existingNormalized.has(normalizeSkillName(item.name))) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }).slice(0, 12);
  }, [catalogSearch, existingNormalized]);

  const resetForm = () => {
    setName("");
    setCategory("Web Development");
    setLevel(cfg.defaultLevel);
    setNote("");
    setEditingSkillId(null);
  };

  const handleQuickPick = (item) => {
    setName(item.name);
    setCategory(item.category);
    setError("");
    setSuccess("");
  };

  const handleStartEdit = (skill) => {
    setEditingSkillId(skill._id);
    setName(skill.name);
    setCategory(skill.category || "Other");
    setLevel(skill[cfg.levelField] || cfg.defaultLevel);
    setNote(skill[cfg.noteField] || "");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = name.trim().replace(/\s+/g, " ");
    if (!trimmedName) {
      setError("Please enter a skill name.");
      return;
    }

    const payload = {
      name: trimmedName,
      category,
      [cfg.levelField]: level,
      [cfg.noteField]: note.trim(),
    };

    setSubmitting(true);
    try {
      const res = editingSkillId
        ? await API.put(`${cfg.endpoint}/${editingSkillId}`, payload)
        : await API.post(cfg.endpoint, payload);

      updateUser(res.data.user);
      setSuccess(
        editingSkillId
          ? `Updated "${trimmedName}".`
          : `Added "${trimmedName}" to your profile.`
      );
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save skill. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skill) => {
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await API.delete(`${cfg.endpoint}/${skill._id}`);
      updateUser(res.data.user);
      if (editingSkillId === skill._id) {
        resetForm();
      }
      setSuccess(`Removed "${skill.name}".`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not remove skill. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-slate-900">{cfg.title}</h3>
        <p className="mt-1 text-sm text-slate-600">{cfg.subtitle}</p>
      </div>

      {/* Quick-select common skills */}
      {!editingSkillId && (
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Quick-select popular skills
            </span>
            <div className="relative sm:w-60">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Filter skills..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestedSkills.length > 0 ? (
              suggestedSkills.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleQuickPick(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-600 transition"
                >
                  <Plus className="h-3 w-3" />
                  {item.name}
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-500">
                No matching preset skills left—type any custom skill below.
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Add / Edit Skill Form */}
      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Skill name
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., React, Python, Guitar"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {cfg.levelLabel}
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              {cfg.levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            {cfg.noteLabel}
          </label>
          <input
            type="text"
            maxLength={240}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={cfg.notePlaceholder}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            <Plus className="h-4 w-4" />
            {submitting
              ? "Saving..."
              : editingSkillId
              ? "Update Skill"
              : "Add Skill"}
          </button>

          {editingSkillId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <X className="h-4 w-4" />
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {/* Current Skills List */}
      {skills.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {skills.map((skill) => (
            <SkillBadge
              key={skill._id || skill.name}
              skill={skill}
              variant={mode}
              disabled={submitting}
              onEdit={handleStartEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
          {cfg.emptyText}
        </div>
      )}
    </section>
  );
}

export default SkillManager;
