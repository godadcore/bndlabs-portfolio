import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({ theme: "dark", setTheme: () => {} });
const CHOICE_KEY = "bndlabs-theme-choice";

function storedChoice() {
  try {
    const value = localStorage.getItem(CHOICE_KEY);
    return value === "light" || value === "dark" ? value : "";
  } catch {
    return "";
  }
}

export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(storedChoice);
  const theme = choice || "light";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = (next) => {
    const value = next === "light" ? "light" : "dark";
    setChoice(value);
    try {
      localStorage.setItem(CHOICE_KEY, value);
      localStorage.removeItem("bndlabs-theme");
    } catch {
      /* storage can be blocked */
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
