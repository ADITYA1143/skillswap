import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ShieldCheck, Users } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../hooks/useAuth";

function About() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-400">
            About SkillSwap
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
            Learn by Teaching. Grow Together.
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            SkillSwap was built around a simple principle: learners build deeper
            mastery when they teach peers directly. Instead of paying for
            one-way courses, every member brings skills they already practice
            and exchanges them for skills they want to master next.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3 shadow-card">
            <div className="h-10 w-10 rounded-xl bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200/70 dark:border-cobalt-800 text-cobalt-700 dark:text-cobalt-300 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-bold text-ink">
              Dual-Role Community
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              No rigid divide between instructors and students. You can mentor a
              peer in React today and learn Python or Figma tomorrow.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3 shadow-card">
            <div className="h-10 w-10 rounded-xl bg-botanical-50 dark:bg-botanical-950/60 border border-botanical-200/70 dark:border-botanical-800 text-botanical-700 dark:text-botanical-300 flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-bold text-ink">
              Beyond Just Code
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              SkillSwap supports programming, AI, UI/UX design, photography,
              languages, public speaking, music, and management.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 space-y-3 shadow-card">
            <div className="h-10 w-10 rounded-xl bg-amberwarm-50 dark:bg-amberwarm-950/60 border border-amberwarm-200/70 dark:border-amberwarm-800 text-amberwarm-700 dark:text-amberwarm-300 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-display text-base font-bold text-ink">
              Structured &amp; Transparent
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Compatibility scores are calculated dynamically from real skill
              profiles, and sessions include explicit confirmations and peer
              reviews.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-cobalt-200 dark:border-cobalt-800/80 bg-cobalt-50/70 dark:bg-cobalt-950/45 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Start your first skill exchange
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Set up your offered and wanted skills and discover compatible peers
              immediately.
            </p>
          </div>
          <Link
            to={user ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shrink-0 transition"
          >
            {user ? "Open Workspace" : "Join SkillSwap"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default About;
