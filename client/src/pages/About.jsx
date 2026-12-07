import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ShieldCheck, Users } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../hooks/useAuth";

function About() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            About SkillSwap
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Learn by Teaching. Grow Together.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            SkillSwap was built around a simple principle: students learn
            deeply when they teach each other. Instead of paying for one-way
            courses, every member brings skills they already know and exchanges
            them for skills they want to master.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
            <Users className="h-6 w-6 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Dual Role Community
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              No rigid divide between instructors and students. You can mentor a
              peer in React today and learn Python or Figma tomorrow.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
            <BookOpen className="h-6 w-6 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">
              Beyond Just Code
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              SkillSwap supports programming, AI, UI/UX design, photography,
              languages, public speaking, music, and management.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
            <ShieldCheck className="h-6 w-6 text-violet-600" />
            <h2 className="text-base font-bold text-slate-900">
              Structured &amp; Transparent
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Compatibility scores are calculated dynamically from real skill
              profiles, and sessions include explicit confirmations and peer
              reviews.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Start your first skill exchange
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Set up your offered and wanted skills and see your compatible
              peers immediately.
            </p>
          </div>
          <Link
            to={user ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shrink-0 transition"
          >
            {user ? "Open Dashboard" : "Join SkillSwap"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default About;
