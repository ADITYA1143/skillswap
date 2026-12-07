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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STEPS.map((item) => {
              const isCurrent = step === item.id;
              const isPast = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`flex items-start gap-3 rounded-xl p-3 text-left border transition ${
                    isCurrent
                      ? "border-indigo-600 bg-indigo-50/60"
                      : isPast
                      ? "border-green-200 bg-green-50/50"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isCurrent
                        ? "bg-indigo-600 text-white"
                        : isPast
                        ? "bg-green-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isPast ? <CheckCircle2 className="h-4 w-4" /> : item.id}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.description}</p>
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
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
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
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">
                  Profile completion: {user?.profileCompletion?.percentage ?? 0}%
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Finish & View Profile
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
