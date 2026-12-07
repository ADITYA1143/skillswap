import { ArrowLeftRight, Calendar, CheckCircle2, MessageSquare } from "lucide-react";

/**
 * Hero editorial illustration depicting a live two-way skill exchange
 * between two peers connected by SVG Bezier curves and a circular compatibility ring.
 */
export function HeroSkillExchangeGraphic() {
  return (
    <div className="relative mx-auto w-full max-w-lg select-none">
      <div className="relative rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-popover overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-grid-subtle bg-[length:24px_24px] opacity-60 pointer-events-none"
        />

        {/* Top header bar inside the product illustration */}
        <div className="relative flex items-center justify-between border-b border-line pb-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt-600 dark:bg-cobalt-400" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
              Mutual Exchange Engine
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-botanical-200 dark:border-botanical-700/70 bg-botanical-50 dark:bg-botanical-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-botanical-700 dark:text-botanical-300">
            <ArrowLeftRight className="h-3 w-3" />
            Bidirectional Fit
          </span>
        </div>

        {/* SVG directional flow diagram + peer nodes */}
        <div className="relative mt-5 grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
          {/* Peer A Card */}
          <div className="sm:col-span-4 rounded-2xl border border-cobalt-200 dark:border-cobalt-800/80 bg-cobalt-50/50 dark:bg-cobalt-950/45 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-cobalt-700 dark:bg-cobalt-500 text-white font-display text-xs font-bold flex items-center justify-center">
                A
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-ink truncate">
                  Peer A
                </p>
                <p className="text-[11px] text-ink-secondary truncate">
                  Frontend Focus
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-300">
                Offers
              </p>
              <div className="flex flex-wrap gap-1">
                <span className="rounded-md bg-surface border border-cobalt-200 dark:border-cobalt-800 px-2 py-0.5 text-[11px] font-medium text-cobalt-800 dark:text-cobalt-200">
                  React
                </span>
                <span className="rounded-md bg-surface border border-cobalt-200 dark:border-cobalt-800 px-2 py-0.5 text-[11px] font-medium text-cobalt-800 dark:text-cobalt-200">
                  TypeScript
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-300">
                Learns
              </p>
              <span className="inline-block rounded-md bg-botanical-50 dark:bg-botanical-950/70 border border-botanical-200 dark:border-botanical-800 px-2 py-0.5 text-[11px] font-medium text-botanical-800 dark:text-botanical-200">
                Figma UI
              </span>
            </div>
          </div>

          {/* Center SVG Compatibility Ring */}
          <div className="sm:col-span-3 flex flex-col items-center justify-center py-2">
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24"
              role="img"
              aria-label="Circular compatibility score diagram showing 94 percent match"
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                className="stroke-line"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx="60"
                cy="60"
                r="38"
                className="fill-surface stroke-surface-muted"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r="38"
                fill="none"
                className="stroke-cobalt-700 dark:stroke-cobalt-400"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="238.76"
                strokeDashoffset="14.3"
                transform="rotate(-90 60 60)"
              />
              <circle
                cx="60"
                cy="60"
                r="28"
                fill="none"
                className="stroke-botanical-700 dark:stroke-botanical-400"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="175.9"
                strokeDashoffset="35"
                transform="rotate(90 60 60)"
              />
              <text
                x="60"
                y="57"
                textAnchor="middle"
                className="fill-ink font-mono text-[18px] font-bold"
              >
                94%
              </text>
              <text
                x="60"
                y="72"
                textAnchor="middle"
                className="fill-ink-secondary text-[8px] font-semibold uppercase tracking-widest"
              >
                Mutual
              </text>
            </svg>
          </div>

          {/* Peer B Card */}
          <div className="sm:col-span-4 rounded-2xl border border-botanical-200 dark:border-botanical-800/80 bg-botanical-50/50 dark:bg-botanical-950/45 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-botanical-700 dark:bg-botanical-600 text-white font-display text-xs font-bold flex items-center justify-center">
                B
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-ink truncate">
                  Peer B
                </p>
                <p className="text-[11px] text-ink-secondary truncate">
                  Product Design
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-botanical-700 dark:text-botanical-300">
                Offers
              </p>
              <div className="flex flex-wrap gap-1">
                <span className="rounded-md bg-surface border border-botanical-200 dark:border-botanical-800 px-2 py-0.5 text-[11px] font-medium text-botanical-800 dark:text-botanical-200">
                  Figma UI
                </span>
                <span className="rounded-md bg-surface border border-botanical-200 dark:border-botanical-800 px-2 py-0.5 text-[11px] font-medium text-botanical-800 dark:text-botanical-200">
                  UX Systems
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-cobalt-700 dark:text-cobalt-300">
                Learns
              </p>
              <span className="inline-block rounded-md bg-cobalt-50 dark:bg-cobalt-950/70 border border-cobalt-200 dark:border-cobalt-800 px-2 py-0.5 text-[11px] font-medium text-cobalt-800 dark:text-cobalt-200">
                React
              </span>
            </div>
          </div>
        </div>

        {/* Directional Exchange Footer Strip */}
        <div className="relative mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-line bg-surface/95 px-3 py-2.5 flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-cobalt-50 dark:bg-cobalt-900/60 text-cobalt-700 dark:text-cobalt-300 flex items-center justify-center shrink-0">
              <MessageSquare className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-ink truncate">
                1-on-1 Real-Time Chat
              </p>
              <p className="text-[10px] text-ink-secondary truncate">
                Align goals before booking
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-line bg-surface/95 px-3 py-2.5 flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-botanical-50 dark:bg-botanical-900/60 text-botanical-700 dark:text-botanical-300 flex items-center justify-center shrink-0">
              <Calendar className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-ink truncate">
                Structured Live Sessions
              </p>
              <p className="text-[10px] text-ink-secondary truncate">
                Track completion &amp; feedback
              </p>
            </div>
          </div>
        </div>

        {/* Example disclaimer strip */}
        <div className="relative mt-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-botanical-700 dark:text-botanical-400" />
            Illustrative matching example
          </span>
          <span className="font-mono">2-way swap</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Abstract architectural SVG artwork for the dark-cobalt split-screen Auth brand panel.
 */
export function AuthBrandIllustration() {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-sm"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="authArcCobalt" x1="40" y1="60" x2="360" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818CF8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#2DD4BF" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="authNodeFill" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#312E81" />
          <stop offset="1" stopColor="#1E1B4B" />
        </linearGradient>
      </defs>

      <circle cx="210" cy="130" r="108" stroke="rgba(255,255,255,0.10)" strokeDasharray="4 6" />
      <circle cx="210" cy="130" r="74" stroke="rgba(255,255,255,0.14)" />

      <path
        d="M95 106 C155 46, 265 46, 325 106"
        stroke="url(#authArcCobalt)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M325 154 C265 214, 155 214, 95 154"
        stroke="#2DD4BF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      <rect
        x="32"
        y="86"
        width="108"
        height="88"
        rx="18"
        fill="url(#authNodeFill)"
        stroke="rgba(165,180,252,0.35)"
        strokeWidth="1.5"
      />
      <circle cx="60" cy="114" r="11" fill="#4338CA" />
      <rect x="78" y="106" width="44" height="6" rx="3" fill="#E0E7FF" />
      <rect x="78" y="117" width="30" height="5" rx="2.5" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="48" y="138" width="76" height="20" rx="10" fill="rgba(99,102,241,0.22)" stroke="rgba(165,180,252,0.35)" />
      <rect x="60" y="145.5" width="52" height="5" rx="2.5" fill="#C7D2FE" />

      <circle cx="210" cy="130" r="24" fill="#0F766E" stroke="#99F6E4" strokeWidth="2" />
      <path
        d="M201 125H219M219 125L214 120M219 125L214 130M219 135H201M201 135L206 130M201 135L206 140"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect
        x="280"
        y="86"
        width="108"
        height="88"
        rx="18"
        fill="url(#authNodeFill)"
        stroke="rgba(94,234,212,0.35)"
        strokeWidth="1.5"
      />
      <circle cx="308" cy="114" r="11" fill="#0D9488" />
      <rect x="326" y="106" width="44" height="6" rx="3" fill="#CCFBF1" />
      <rect x="326" y="117" width="32" height="5" rx="2.5" fill="#5EEAD4" fillOpacity="0.7" />
      <rect x="296" y="138" width="76" height="20" rx="10" fill="rgba(20,184,166,0.2)" stroke="rgba(94,234,212,0.35)" />
      <rect x="308" y="145.5" width="52" height="5" rx="2.5" fill="#99F6E4" />
    </svg>
  );
}
