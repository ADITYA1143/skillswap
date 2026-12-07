function BrandLogo({ size = "md", showWordmark = true, light = false, variant = "dark" }) {
  const isLight = light || variant === "light";
  const dim = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-10 w-10" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${dim} shrink-0`}
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="11" fill="#3730A3" />
        {/* Top directional arc (Mentor -> Learner) */}
        <path
          d="M11 16.5C13.8 11.8 20.2 10.5 25.2 13.4L27.5 14.8"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M25.5 10.8L28.5 15.2L23.2 15.7"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bottom reciprocal arc (Botanical Teal) */}
        <path
          d="M29 23.5C26.2 28.2 19.8 29.5 14.8 26.6L12.5 25.2"
          stroke="#5EEAD4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M14.5 29.2L11.5 24.8L16.8 24.3"
          stroke="#5EEAD4"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11.5" cy="19.5" r="2.1" fill="#FDE68A" />
        <circle cx="28.5" cy="20.5" r="2.1" fill="#5EEAD4" />
      </svg>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            isLight ? "text-white" : "text-ink"
          }`}
        >
          Skill
          <span
            className={
              isLight
                ? "text-botanical-300"
                : "text-cobalt-700 dark:text-cobalt-400"
            }
          >
            Swap
          </span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
