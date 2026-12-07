import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function Footer() {
  return (
    <footer className="bg-zinc-900 dark:bg-[#0D0D14] text-zinc-300 border-t border-zinc-800 dark:border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Learn by Teaching. Grow Together. A structured peer-to-peer skill
              exchange platform connecting learners and mentors across technical,
              creative, and professional disciplines.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3.5">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-zinc-300 hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/how-it-works"
                  className="text-zinc-300 hover:text-white transition"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-zinc-300 hover:text-white transition">
                  About SkillSwap
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3.5">
              Workspace
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/register" className="text-zinc-300 hover:text-white transition">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-zinc-300 hover:text-white transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-zinc-300 hover:text-white transition">
                  Explore Skills
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
          <p>&copy; {new Date().getFullYear()} SkillSwap. Students teaching students.</p>
          <p className="font-mono">Peer-to-Peer Learning &amp; Mentorship</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
