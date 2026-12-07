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
    number: "1",
    title: "Build Your Skill Profile",
    description:
      "Add the skills you are confident teaching (with proficiency and short context) and the skills you want to learn.",
    icon: UserCheck,
  },
  {
    number: "2",
    title: "Review Mutual Compatibility Scores",
    description:
      "Our matching engine evaluates learning compatibility and teaching compatibility in both directions, keeping mutual swaps separate from one-sided mentorship.",
    icon: ArrowLeftRight,
  },
  {
    number: "3",
    title: "Send a Skill Exchange Request",
    description:
      "Pick the skill you want to learn, choose the skill you offer in return, and send a tailored message.",
    icon: Send,
  },
  {
    number: "4",
    title: "Chat in Real Time",
    description:
      "Once accepted, connect privately over Socket.IO chat to align on goals, resources, and availability.",
    icon: MessageSquare,
  },
  {
    number: "5",
    title: "Schedule & Complete Sessions",
    description:
      "Propose a date, time, duration, and meeting link. After completing a session, rate teaching quality and communication.",
    icon: Calendar,
  },
  {
    number: "6",
    title: "Grow Your Mentor Reputation",
    description:
      "Completed sessions and authentic peer reviews build your public profile rating for future learners.",
    icon: Star,
  },
];

function HowItWorks() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            How It Works
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            From Skill Profile to Live Learning Session
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            SkillSwap structures peer learning from discovery through session
            completion and feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WORKFLOW_STEPS.map(({ number, title, description, icon: Icon }) => (
            <div
              key={number}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Step {number}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            to={user ? "/matches" : "/register"}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            {user ? "View My Matches" : "Get Started Free"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default HowItWorks;
