export function ThemeToggle({ theme, onToggle }) {
  const nextTheme = theme === "dark" ? "clair" : "sombre";

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-label={`Passer au thème ${nextTheme}`}
      title={`Passer au thème ${nextTheme}`}
    >
      {theme === "dark" ? (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="3.5" />
          <path d="M10 1.75v2M10 16.25v2M18.25 10h-2M3.75 10h-2m14.08-5.83-1.42 1.42M5.59 14.41l-1.42 1.42m11.66 0-1.42-1.42M5.59 5.59 4.17 4.17" />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M16.65 12.8A7.1 7.1 0 0 1 7.2 3.35 7.25 7.25 0 1 0 16.65 12.8Z" />
          <path d="M13.5 3.25v3M12 4.75h3M16.25 8v2M15.25 9h2" />
        </svg>
      )}
    </button>
  );
}
