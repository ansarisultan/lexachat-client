import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { persistTheme, readStoredTheme } from "../../utils/theme";

const THEMES = ["cyber", "dark", "light"];

const ThemeToggle = () => {
  const [theme, setTheme] = useState(() => readStoredTheme());

  useEffect(() => {
    persistTheme(theme);
  }, [theme]);

  useEffect(() => {
    const syncTheme = () => {
      setTheme(readStoredTheme());
    };

    window.addEventListener("storage", syncTheme);
    window.addEventListener("lexachat-theme-change", syncTheme);
    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener("lexachat-theme-change", syncTheme);
    };
  }, []);

  const toggleTheme = () => {
    const currentIndex = THEMES.indexOf(theme);
    const nextTheme = THEMES[(currentIndex + 1) % THEMES.length] || "cyber";
    setTheme(nextTheme);
    window.dispatchEvent(new Event("lexachat-theme-change"));
  };

  const nextThemeLabel =
    theme === "cyber" ? "dark" : theme === "dark" ? "light" : "default";
  const themeLabel =
    theme === "cyber" ? "Default" : theme === "dark" ? "Dark" : "Light";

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
      title={`Switch to ${nextThemeLabel} theme`}
    >
      {theme === "light" ? (
        <Sun className="w-4 h-4 text-electric-cyan" />
      ) : (
        <Moon className="w-4 h-4 text-electric-cyan" />
      )}
      <span className="text-sm text-gray-300 hidden md:inline">
        {themeLabel}
      </span>
    </button>
  );
};

export default ThemeToggle;
