import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, CheckCircle2 } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../components/BrandLogo";
import Button from "../components/Button";
import Input from "../components/Input";
import ThemeToggle from "../components/ThemeToggle";
import { AuthBrandIllustration } from "../components/landing/SkillSwapIllustrations";

const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { label: "One uppercase letter", test: (pw) => /[A-Z]/.test(pw) },
  { label: "One lowercase letter", test: (pw) => /[a-z]/.test(pw) },
  { label: "One number", test: (pw) => /\d/.test(pw) },
];

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateClient = () => {
    const errors = {};
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      errors.name = "Full name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    const failedRule = PASSWORD_RULES.find((rule) => !rule.test(password));
    if (failedRule) {
      errors.password = `Password requirement not met: ${failedRule.label.toLowerCase()}.`;
    }

    return { errors, trimmedName, normalizedEmail };
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const { errors, trimmedName, normalizedEmail } = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await API.post("/auth/register", {
        name: trimmedName,
        email: normalizedEmail,
        password,
      });
      navigate("/login", { state: { registered: true }, replace: true });
    } catch (err) {
      const apiData = err.response?.data;
      if (apiData?.errors) {
        setFieldErrors(apiData.errors);
      }
      setError(
        apiData?.message ||
          "Registration failed. Please review your details and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
      {/* Left Split Editorial Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-cobalt-950 text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 bg-grid-subtle bg-[length:28px_28px] pointer-events-none"
        />

        <div className="relative z-10">
          <Link to="/" aria-label="Return to SkillSwap Home">
            <BrandLogo variant="light" size="md" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 my-auto py-8">
          <AuthBrandIllustration />
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-teal-300">
              Start Exchanging Skills
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight text-white">
              Bring what you know. Learn what inspires you.
            </h2>
            <p className="text-sm text-indigo-200 leading-relaxed max-w-md">
              Create your profile in under a minute, add offered and wanted
              skills, and let SkillSwap match you with compatible peers.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-indigo-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0" />
              <span>Free peer-to-peer mentorship with zero paywalls</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0" />
              <span>Verified sessions and authentic peer feedback</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-indigo-300 font-mono">
          Students Teaching Students
        </p>
      </aside>

      {/* Right Split Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="lg:hidden">
                <Link to="/" aria-label="SkillSwap Home">
                  <BrandLogo size="sm" />
                </Link>
              </div>
              <ThemeToggle />
            </div>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Join SkillSwap to teach your strengths and learn across
              disciplines.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-card">
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm font-medium text-semantic-error dark:text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5" noValidate>
              <Input
                id="register-name"
                label="Full name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                error={fieldErrors.name}
              />

              <Input
                id="register-email"
                label="Email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                error={fieldErrors.email}
              />

              <div>
                <Input
                  id="register-password"
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  error={fieldErrors.password}
                />

                <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
                  {PASSWORD_RULES.map((rule) => {
                    const passed = rule.test(password);
                    return (
                      <li
                        key={rule.label}
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          passed
                            ? "text-semantic-success dark:text-emerald-300"
                            : "text-ink-muted"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 rounded-full inline-flex items-center justify-center ${
                            passed
                              ? "bg-emerald-100 dark:bg-emerald-950 text-semantic-success dark:text-emerald-300"
                              : "bg-surface-muted text-ink-muted"
                          }`}
                        >
                          {passed ? (
                            <Check className="h-2.5 w-2.5" />
                          ) : (
                            <span className="h-1 w-1 rounded-full bg-current" />
                          )}
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <Button
                type="submit"
                loading={isSubmitting}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? "Creating account..." : "Create free account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-secondary">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Register;
