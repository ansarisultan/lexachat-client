import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const ThemeToggle = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem("lexachat-theme") || "cyber");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const syncTheme = () => {
      const stored = localStorage.getItem("lexachat-theme") || "cyber";
      setTheme(stored);
    };

    window.addEventListener("storage", syncTheme);
    window.addEventListener("lexachat-theme-change", syncTheme);
    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener("lexachat-theme-change", syncTheme);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "cyber" ? "light" : "cyber";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("lexachat-theme", nextTheme);
    window.dispatchEvent(new Event("lexachat-theme-change"));
  };

  return (
    <button
      onClick={toggleTheme}
      className="
        flex items-center gap-2
        px-3 py-2 rounded-lg
        bg-card-bg border border-electric-cyan/30
        hover:border-electric-cyan/60
        transition-all duration-300
      "
      title={theme === "cyber" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "cyber" ? (
        <Sun className="w-4 h-4 text-electric-cyan" />
      ) : (
        <Moon className="w-4 h-4 text-electric-cyan" />
      )}
      <span className="text-sm text-gray-300 hidden md:inline">
        {theme === "cyber" ? "Dark" : "Light"}
      </span>
    </button>
  );
};

export default ThemeToggle;
