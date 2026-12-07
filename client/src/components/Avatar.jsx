import { useState } from "react";

const SIZE_CLASSES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-xl",
  xl: "h-20 w-20 text-2xl",
};

const TONES = [
  "bg-cobalt-700 dark:bg-cobalt-500 text-white",
  "bg-botanical-700 dark:bg-botanical-600 text-white",
  "bg-cobalt-600 dark:bg-cobalt-600 text-white",
  "bg-amberwarm-700 dark:bg-amberwarm-700 text-white",
];

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getToneClass = (name = "") => {
  if (!name) return TONES[0];
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return TONES[sum % TONES.length];
};

function Avatar({ name, src, size = "md", className = "" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name || "User avatar"}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-line bg-surface-muted shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || "User avatar"}
      className={`${sizeClass} rounded-full ${getToneClass(
        name
      )} font-display font-bold flex items-center justify-center shrink-0 select-none ring-2 ring-surface ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}

export default Avatar;
