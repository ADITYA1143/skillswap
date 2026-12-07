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
  Layers,
  MessageSquare,
  Mic,
  Music,
  Palette,
  Send,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { HeroSkillExchangeGraphic } from "../components/landing/SkillSwapIllustrations";
import { useAuth } from "../hooks/useAuth";

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Define Your Skill Exchange Profile",
    description:
      "List skills you can mentor others in—with proficiency and teaching context—alongside the skills you want to learn next.",
    icon: UserCheck,
    tone: "cobalt",
  },
  {
    number: "02",
    title: "Discover Mutual Matches",
    description:
      "Smart directional scoring evaluates how well your teaching offers align with another peer's goals, and vice versa.",
    icon: ArrowLeftRight,
    tone: "botanical",
  },
  {
    number: "03",
    title: "Connect & Coordinate Live",
    description:
      "Send tailored skill-swap requests, accept collaborations, and message in real time over Socket.IO chat.",
    icon: MessageSquare,
    tone: "cobalt",
  },
  {
    number: "04",
    title: "Schedule Sessions & Leave Reviews",
    description:
      "Book structured 1-on-1 sessions with meeting links, confirm completions, and share authentic peer ratings.",
    icon: Calendar,
    tone: "amber",
  },
];

const CATEGORIES = [
  { name: "Programming & Development", icon: Code2 },
  { name: "AI & Data Science", icon: Cpu },
  { name: "Design & Creativity", icon: Palette },
  { name: "Photography & Video", icon: Camera },
  { name: "Languages & Writing", icon: Globe },
  { name: "Communication & Speaking", icon: Mic },
  { name: "Business & Management", icon: Layers },
  { name: "Music & Performing Arts", icon: Music },
];

const FEATURES = [
  {
    title: "Bidirectional Compatibility",
    description:
      "Matches distinguish true two-way swaps from one-sided mentorship, showing exact skills you teach and learn.",
    icon: Sparkles,
  },
  {
    title: "Structured Request Flow",
    description:
      "Specify the exact skill you want to learn and the skill you offer in return before starting a collaboration.",
    icon: Send,
  },
  {
    title: "Real-Time Peer Messaging",
    description:
      "Instant Socket.IO conversations keep lesson outlines, study links, and schedules in one dedicated thread.",
    icon: MessageSquare,
  },
  {
    title: "Session Scheduling & Status",
    description:
      "Propose times, share video links, confirm attendance, and mark sessions completed cleanly.",
    icon: Calendar,
  },
  {
    title: "Transparent Mentor Ratings",
    description:
      "Structured ratings on teaching clarity and communication help learners choose trusted peers.",
    icon: Star,
  },
  {
    title: "Live Activity Notifications",
    description:
      "Stay responsive with real-time alerts for new requests, accepted swaps, incoming chats, and reviews.",
    icon: Bell,
  },
];

function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Navbar />

      <main className="flex-1">
        {/* Asymmetric Editorial Hero */}
        <section className="relative overflow-hidden border-b border-line bg-canvas">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-grid-subtle bg-[length:36px_36px] opacity-55 pointer-events-none"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-cobalt-200 dark:border-cobalt-800 bg-cobalt-50 dark:bg-cobalt-950/70 px-3.5 py-1.5 text-xs font-semibold text-cobalt-700 dark:text-cobalt-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Peer-to-Peer Skill Exchange Platform
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-ink leading-[1.08]">
                  Teach what you know.{" "}
                  <span className="text-cobalt-700 dark:text-cobalt-400">
                    Master what comes next.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                  SkillSwap matches learners who can teach each other directly—no
                  paywalls or one-way courses. Offer your strengths, discover
                  compatible peers, chat in real time, and run structured
                  learning sessions together.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    to={user ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-6 py-3.5 text-sm font-semibold text-white shadow-card hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                  >
                    {user ? "Open Workspace" : "Start Exchanging Free"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/how-it-works"
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink hover:bg-surface-muted hover:border-line-strong transition"
                  >
                    How Matching Works
                  </Link>
                </div>

                {/* Grounded Feature Pillars */}
                <div className="pt-4 border-t border-line grid grid-cols-3 gap-4 max-w-lg">
                  <div>
                    <p className="font-display text-sm font-bold text-ink">
                      2-Way Swaps
                    </p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Mutual skill matching
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-ink">
                      Live Chat
                    </p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Socket.IO messaging
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-ink">
                      1-on-1 Sessions
                    </p>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Scheduled &amp; reviewed
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Custom SVG Product Storytelling Visual */}
              <div className="lg:col-span-6">
                <HeroSkillExchangeGraphic />
              </div>
            </div>
          </div>
        </section>

        {/* Redesigned Match Card Preview & Directional Exchange Showcase */}
        <section className="py-16 sm:py-20 bg-surface border-b border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Explanation */}
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-400">
                  Smart Matching Showcase
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-tight">
                  See exactly how every peer exchange balances out.
                </h2>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  Instead of browsing endless generic profiles, SkillSwap
                  computes bidirectional compatibility from real proficiency
                  levels and learning goals—highlighting mutual swaps at the top.
                </p>
                <ul className="space-y-3 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-cobalt-700 dark:bg-cobalt-400 shrink-0" />
                    <span>
                      <strong className="text-ink">You Teach:</strong> Skills
                      from your profile that directly help your peer learn.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-botanical-700 dark:bg-botanical-400 shrink-0" />
                    <span>
                      <strong className="text-ink">They Teach:</strong> Skills
                      they offer that match what you want to master.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-amberwarm-600 dark:bg-amberwarm-400 shrink-0" />
                    <span>
                      <strong className="text-ink">Compatibility Ring:</strong>{" "}
                      Transparent weighted score with full direction breakdown.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Right Live-Styled Redesigned MatchCard Illustrative Preview */}
              <div className="lg:col-span-7">
                <div className="rounded-3xl border border-line bg-canvas p-4 sm:p-6 shadow-card">
                  <div className="flex items-center justify-between mb-3 px-1">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                      Redesigned Match Card Preview
                    </span>
                    <span className="text-[11px] font-medium text-ink-secondary">
                      Illustrative Example
                    </span>
                  </div>

                  <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-card space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-12 rounded-full bg-cobalt-700 dark:bg-cobalt-500 text-white font-display font-bold text-base flex items-center justify-center ring-2 ring-surface">
                          AK
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-ink">
                              Ananya Kulkarni
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full border border-botanical-200 dark:border-botanical-700/70 bg-botanical-50 dark:bg-botanical-900/50 px-2.5 py-0.5 text-xs font-semibold text-botanical-700 dark:text-botanical-300">
                              <ArrowLeftRight className="h-3 w-3" />
                              Mutual Match
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-secondary">
                            Full-Stack Student &bull; Prefers structured weekend swaps
                          </p>
                        </div>
                      </div>

                      {/* Circular SVG Ring */}
                      <div className="flex items-center gap-2 shrink-0">
                        <svg
                          viewBox="0 0 60 60"
                          className="w-14 h-14"
                          role="img"
                          aria-label="96% compatibility score"
                        >
                          <circle
                            cx="30"
                            cy="30"
                            r="23"
                            className="fill-surface stroke-surface-muted"
                            strokeWidth="5"
                          />
                          <circle
                            cx="30"
                            cy="30"
                            r="23"
                            fill="none"
                            className="stroke-botanical-700 dark:stroke-botanical-400"
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray="144.51"
                            strokeDashoffset="5.78"
                            transform="rotate(-90 30 30)"
                          />
                          <text
                            x="30"
                            y="34"
                            textAnchor="middle"
                            className="fill-ink font-mono text-[13px] font-bold"
                          >
                            96%
                          </text>
                        </svg>
                      </div>
                    </div>

                    {/* Directional Skill Exchange Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-line bg-canvas p-3.5">
                      <div className="rounded-lg bg-surface border border-botanical-200/80 dark:border-botanical-800/80 p-3 space-y-2">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-300">
                          They Can Teach You
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-botanical-50 dark:bg-botanical-950/60 border border-botanical-200 dark:border-botanical-800 px-2.5 py-0.5 text-xs font-semibold text-botanical-800 dark:text-botanical-200">
                            Python &bull; Advanced
                          </span>
                          <span className="rounded-md bg-botanical-50 dark:bg-botanical-950/60 border border-botanical-200 dark:border-botanical-800 px-2.5 py-0.5 text-xs font-semibold text-botanical-800 dark:text-botanical-200">
                            SQL &bull; Intermediate
                          </span>
                        </div>
                      </div>

                      <div className="rounded-lg bg-surface border border-cobalt-200/80 dark:border-cobalt-800/80 p-3 space-y-2">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-300">
                          You Can Teach Them
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200 dark:border-cobalt-800 px-2.5 py-0.5 text-xs font-semibold text-cobalt-800 dark:text-cobalt-200">
                            React &bull; Advanced
                          </span>
                          <span className="rounded-md bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200 dark:border-cobalt-800 px-2.5 py-0.5 text-xs font-semibold text-cobalt-800 dark:text-cobalt-200">
                            UI Systems
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sub-scores + Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-4 text-xs text-ink-secondary font-mono tabular-nums">
                        <span>Learning fit: 98%</span>
                        <span>Teaching fit: 94%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={user ? "/matches" : "/register"}
                          className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted transition"
                        >
                          View Profile
                        </Link>
                        <Link
                          to={user ? "/matches" : "/register"}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-xs font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Request Swap
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How SkillSwap Works — 4 Step Editorial Grid */}
        <section className="py-16 sm:py-20 bg-canvas">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-400">
                Workflow
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
                From skill profile to verified learning sessions.
              </h2>
              <p className="mt-3 text-base text-ink-secondary">
                Every stage of collaboration is built into one cohesive
                workspace.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS_STEPS.map(({ number, title, description, icon: Icon, tone }) => {
                const iconStyle =
                  tone === "botanical"
                    ? "bg-botanical-50 text-botanical-700 border-botanical-200 dark:bg-botanical-950/60 dark:text-botanical-300 dark:border-botanical-800"
                    : tone === "amber"
                    ? "bg-amberwarm-50 text-amberwarm-700 border-amberwarm-200 dark:bg-amberwarm-950/60 dark:text-amberwarm-300 dark:border-amberwarm-800"
                    : "bg-cobalt-50 text-cobalt-700 border-cobalt-200 dark:bg-cobalt-950/60 dark:text-cobalt-300 dark:border-cobalt-800";
                return (
                  <div
                    key={number}
                    className="rounded-2xl border border-line bg-surface p-6 shadow-card hover:shadow-card-hover transition-shadow space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`h-10 w-10 rounded-xl border flex items-center justify-center ${iconStyle}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-ink-muted">
                        STEP {number}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-ink">
                      {title}
                    </h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cross-Discipline Categories */}
        <section className="py-16 sm:py-20 bg-surface border-y border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-400">
                  Multidisciplinary
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-ink tracking-tight">
                  Swap technical, creative, and communication skills.
                </h2>
              </div>
              <Link
                to={user ? "/explore" : "/register"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline shrink-0"
              >
                Explore supported categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CATEGORIES.map(({ name, icon: Icon }) => (
                <div
                  key={name}
                  className="rounded-2xl border border-line bg-canvas p-5 flex items-center gap-3.5 hover:bg-surface hover:border-cobalt-200 dark:hover:border-cobalt-700 hover:shadow-card transition-all"
                >
                  <div className="h-10 w-10 rounded-xl bg-cobalt-50 dark:bg-cobalt-950/60 border border-cobalt-200/70 dark:border-cobalt-800 text-cobalt-700 dark:text-cobalt-300 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-sm font-semibold text-ink">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Capabilities */}
        <section className="py-16 sm:py-20 bg-canvas">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-400">
                Built for Real Collaboration
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink tracking-tight">
                Everything you need to run productive skill swaps.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-line bg-surface p-6 space-y-3 shadow-card hover:shadow-card-hover transition-shadow"
                >
                  <div className="h-10 w-10 rounded-xl bg-surface-muted border border-line text-cobalt-700 dark:text-cobalt-400 flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-ink">
                    {title}
                  </h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial Closing CTA */}
        <section className="py-16 sm:py-20 bg-cobalt-950 text-white border-t border-cobalt-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-indigo-100">
              <Users className="h-3.5 w-3.5" />
              Students Teaching Students
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to teach what you know and learn something new?
            </h2>
            <p className="text-indigo-200 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Teaching reinforces your own mastery while helping another learner
              bridge their next skill gap. Create your SkillSwap profile in a
              few minutes.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5 pt-2">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-cobalt-900 hover:bg-indigo-50 transition"
              >
                {user ? "Go to Workspace" : "Create Free Profile"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
              >
                <BookOpen className="h-4 w-4" />
                About SkillSwap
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
