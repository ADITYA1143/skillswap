import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import ProfileDetailsForm from "../components/ProfileDetailsForm";
import SkillManager from "../components/SkillManager";
import { useAuth } from "../hooks/useAuth";

const STEPS = [
  { id: 1, title: "About You", description: "Bio, education, and preferences" },
  { id: 2, title: "Skills You Teach", description: "What can peers learn from you?" },
  { id: 3, title: "Skills You Want", description: "What do you want to learn?" },
];

function Onboarding() {
  const [step, setStep] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <AppLayout
      title="Profile Onboarding"
      subtitle="Complete your profile so SkillSwap can match you with compatible peers"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Progress Stepper */}
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STEPS.map((item) => {
              const isCurrent = step === item.id;
              const isPast = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`flex items-start gap-3 rounded-xl p-3.5 text-left border transition ${
                    isCurrent
                      ? "border-cobalt-600 dark:border-cobalt-400 bg-cobalt-50/70 dark:bg-cobalt-950/60"
                      : isPast
                      ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/40"
                      : "border-line bg-surface hover:bg-surface-muted"
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                      isCurrent
                        ? "bg-cobalt-700 dark:bg-cobalt-500 text-white"
                        : isPast
                        ? "bg-semantic-success text-white"
                        : "bg-surface-muted text-ink-secondary border border-line"
                    }`}
                  >
                    {isPast ? <CheckCircle2 className="h-4 w-4" /> : item.id}
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Body */}
        {step === 1 && (
          <ProfileDetailsForm
            submitLabel="Save & Continue to Skills Offered"
            onSaved={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <div className="space-y-4">
            <SkillManager mode="offered" />
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
              >
                Next: Skills You Want
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <SkillManager mode="wanted" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-ink-secondary tabular-nums">
                  Profile completion: {user?.profileCompletion?.percentage ?? 0}%
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="inline-flex items-center gap-2 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-800 dark:hover:bg-cobalt-600 shadow-xs transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Finish &amp; View Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Onboarding;
