import { Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import Tooltip from "./Tooltip";

function ThemeToggle({ className = "", tooltipPosition = "bottom" }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip content={label} position={tooltipPosition}>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={isDark}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:text-ink hover:bg-surface-muted hover:border-line-strong transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-500 ${className}`}
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-amberwarm-400 transition-transform duration-200 rotate-0 scale-100" />
        ) : (
          <Moon className="h-4 w-4 text-cobalt-700 transition-transform duration-200 rotate-0 scale-100" />
        )}
      </button>
    </Tooltip>
  );
}

export default ThemeToggle;
