import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../components/BrandLogo";
import Button from "../components/Button";
import Input from "../components/Input";
import ThemeToggle from "../components/ThemeToggle";
import { AuthBrandIllustration } from "../components/landing/SkillSwapIllustrations";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";
  const registrationSuccess = location.state?.registered;

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await API.post("/auth/login", {
        email: trimmedEmail,
        password,
      });
      login(res.data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Unable to sign in. Please check your credentials and try again.";
      setError(msg);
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
              Peer Learning Workspace
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight text-white">
              Pick up right where your last skill exchange left off.
            </h2>
            <p className="text-sm text-indigo-200 leading-relaxed max-w-md">
              Review new compatible matches, respond to incoming swap requests,
              and join scheduled 1-on-1 mentoring sessions.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-indigo-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0" />
              <span>Bidirectional mutual skill compatibility scoring</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-300 shrink-0" />
              <span>Private Socket.IO messaging &amp; session scheduling</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-indigo-300 font-mono">
          Learn by Teaching &bull; Grow Together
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
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Sign in to access your SkillSwap workspace and active exchanges.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-card">
            {registrationSuccess && !error && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-3 text-sm font-medium text-semantic-success dark:text-emerald-300"
              >
                Account created successfully. Please sign in to continue.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/60 px-4 py-3 text-sm font-medium text-semantic-error dark:text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5" noValidate>
              <Input
                id="login-email"
                label="Email address"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />

              <Input
                id="login-password"
                label="Password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />

              <Button
                type="submit"
                loading={isSubmitting}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-secondary">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
              >
                Create one free
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
