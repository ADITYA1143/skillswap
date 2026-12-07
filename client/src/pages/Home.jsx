import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  Camera,
  Code2,
  Cpu,
  Globe,
  MessageSquare,
  Mic,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../hooks/useAuth";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "List What You Know & Want",
    description:
      "Create your skill profile by adding skills you can teach alongside the skills you want to learn.",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Get Matched Automatically",
    description:
      "SkillSwap compares offered and wanted skills in both directions to calculate genuine mutual compatibility.",
    icon: ArrowLeftRight,
  },
  {
    step: "03",
    title: "Connect, Chat & Learn",
    description:
      "Send a swap request, chat in real time, schedule a learning session, and grow through peer feedback.",
    icon: Calendar,
  },
];

const CATEGORIES = [
  { name: "Web Development", icon: Globe },
  { name: "Programming", icon: Code2 },
  { name: "Data Science & AI", icon: Cpu },
  { name: "UI/UX & Graphic Design", icon: Palette },
  { name: "Languages", icon: BookOpen },
  { name: "Photography", icon: Camera },
  { name: "Communication", icon: Mic },
  { name: "Music", icon: Music },
];

const FEATURES = [
  {
    title: "Intelligent Mutual Matching",
    description:
      "Explainable bidirectional scoring pairs you with peers whose offered skills match your goals—and vice versa.",
    icon: ArrowLeftRight,
  },
  {
    title: "Real-Time Private Chat",
    description:
      "Once a skill exchange request is accepted, collaborate instantly using Socket.IO messaging with typing and presence indicators.",
    icon: MessageSquare,
  },
  {
    title: "Session Scheduling & Reviews",
    description:
      "Propose, confirm, and track 1-on-1 learning sessions across timezones, then leave structured teaching and communication feedback.",
    icon: Calendar,
  },
  {
    title: "In-App Alerts & Reminders",
    description:
      "Stay on top of incoming requests, messages, upcoming session reminders, and peer reviews in real time.",
    icon: Bell,
  },
  {
    title: "Verified Connections Only",
    description:
      "Private chat and session scheduling are strictly gated behind accepted learning connections.",
    icon: ShieldCheck,
  },
  {
    title: "Zero Monetary Barriers",
    description:
      "Every learner is also a mentor. Knowledge flows directly between students and peers without fees.",
    icon: Users,
  },
];

function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Peer-to-Peer Learning &amp; Mentorship Platform
              </span>

              <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Learn by Teaching.{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Grow Together.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                Exchange what you know for what you want to learn. Connect with
                like-minded peers, discover new skills and grow together.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to={user ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
                >
                  {user ? "Open Dashboard" : "Get Started Free"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  See How Matching Works
                </Link>
              </div>
            </div>

            {/* Visual Mutual Skill Matching Showcase */}
            <div className="mt-16 max-w-5xl mx-auto rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    Core Concept
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    How Mutual Skill Matching Works
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-1 text-xs font-bold text-white self-start sm:self-auto">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  100% Mutual Compatibility Example
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-11 gap-5 items-center">
                {/* Peer A */}
                <div className="md:col-span-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                      A
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Learner A</h3>
                      <p className="text-xs text-slate-500">
                        Frontend Developer
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                      Offers to teach
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["React", "Java", "HTML"].map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                      Wants to learn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["Python", "Figma", "MongoDB"].map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Exchange Center */}
                <div className="md:col-span-1 flex flex-col items-center justify-center py-2">
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm">
                    <ArrowLeftRight className="h-5 w-5" />
                  </div>
                  <span className="mt-1.5 text-[11px] font-semibold text-slate-500">
                    Swap
                  </span>
                </div>

                {/* Peer B */}
                <div className="md:col-span-5 rounded-2xl border border-teal-100 bg-teal-50/40 p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-teal-600 text-white font-bold text-sm flex items-center justify-center">
                      B
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Learner B</h3>
                      <p className="text-xs text-slate-500">
                        Backend &amp; Design Peer
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                      Offers to teach
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["Python", "Figma", "MongoDB"].map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                      Wants to learn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["React", "Java", "HTML"].map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 sm:py-20 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Simple Workflow
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                How SkillSwap Works
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Every member acts as both a learner and a mentor. Start swapping
                knowledge in three steps.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS_STEPS.map(({ step, title, description, icon: Icon }) => (
                <div
                  key={step}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-11 w-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-200">
                      {step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Categories */}
        <section className="py-16 sm:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Technical &amp; Creative Domains
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Explore Diverse Skill Categories
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                From full-stack development and AI to languages, photography,
                public speaking, and music.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CATEGORIES.map(({ name, icon: Icon }) => (
                <div
                  key={name}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-3.5 shadow-sm hover:border-indigo-200 transition"
                >
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Built for Real Collaboration
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Everything You Need to Swap Skills
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm"
                >
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Peer Learning Benefits + Final CTA */}
        <section className="py-16 sm:py-20 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold">
              <Star className="h-3.5 w-3.5" />
              Students Teaching Students
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold">
              Ready to teach what you know and learn something new?
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base max-w-2xl mx-auto">
              Teaching reinforces your own mastery while helping a peer achieve
              their learning goals. Create your SkillSwap profile in minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition"
              >
                {user ? "Go to Dashboard" : "Create Your Profile"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Learn About SkillSwap
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
