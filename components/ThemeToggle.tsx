"use client";

import * as React from "react";

export function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false);
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    setMounted(true);
    const stored = window.localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
      document.documentElement.classList.toggle("dark", stored === "dark");
    } else {
      // default to light theme
      setTheme("light");
      document.documentElement.classList.remove("dark");
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    window.localStorage.setItem("theme", next);
  }

  if (!mounted) return null;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="inline-flex items-center"
    >
      <div className="relative inline-flex h-6 w-11 items-center rounded-full border border-black bg-white p-0.5 shadow-sm transition-colors duration-200 dark:border-white dark:bg-transparent">
        <div
          className={`h-5 w-5 rounded-full bg-black transition-transform duration-200 dark:bg-white ${
            theme === "dark" ? "translate-x-5" : ""
          }`}
        />
      </div>
    </button>
  );
}

