import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  MessageSquare,
  Send,
  Star,
  UserCheck,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../hooks/useAuth";

const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Build Your Skill Profile",
    description:
      "Add the skills you are confident teaching (with proficiency and short context) and the skills you want to learn.",
    icon: UserCheck,
  },
  {
    number: "02",
    title: "Review Mutual Compatibility Scores",
    description:
      "Our matching engine evaluates learning compatibility and teaching compatibility in both directions, keeping mutual swaps separate from one-sided mentorship.",
    icon: ArrowLeftRight,
  },
  {
    number: "03",
    title: "Send a Skill Exchange Request",
    description:
      "Pick the skill you want to learn, choose the skill you offer in return, and send a tailored introduction message.",
    icon: Send,
  },
  {
    number: "04",
    title: "Chat in Real Time",
    description:
      "Once accepted, connect privately over Socket.IO chat to align on goals, resources, and availability.",
    icon: MessageSquare,
  },
  {
    number: "05",
    title: "Schedule & Complete Sessions",
    description:
      "Propose a date, time, duration, and meeting link. After completing a session, rate teaching quality and communication.",
    icon: Calendar,
  },
  {
    number: "06",
    title: "Grow Your Mentor Reputation",
    description:
      "Completed sessions and authentic peer reviews build your public profile rating for future learners.",
    icon: Star,
  },
];

function HowItWorks() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-400">
            How It Works
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
            From Skill Profile to Live Learning Session
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            SkillSwap structures peer learning from discovery through session
            completion and feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WORKFLOW_STEPS.map(({ number, title, description, icon: Icon }) => (
            <div
              key={number}
              className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200/70 dark:border-cobalt-800 text-cobalt-700 dark:text-cobalt-300 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Step {number}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-botanical-200 dark:border-botanical-800/80 bg-botanical-50/70 dark:bg-botanical-950/45 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Ready to set up your skill inventory?
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Create your account and add your first offered and wanted skills.
            </p>
          </div>
          <Link
            to={user ? "/matches" : "/register"}
            className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shrink-0 transition"
          >
            {user ? "Explore Smart Matches" : "Create Free Account"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default HowItWorks;
