/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./contexts/**/*.{ts,tsx}",
  ],
  darkMode: ["class", '[data-dashboard-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"], // accent words ONLY (italic)
      },
      colors: {
        /* shadcn tokens kept for the legacy dashboard pages */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        status: {
          active: "hsl(var(--status-active))",
          warning: "hsl(var(--status-warning))",
          error: "hsl(var(--status-error))",
          /* November 2026 additions — docs/DESIGN-SYSTEM.md */
          ok: "#176B3F",
          "ok-soft": "#E6F4EC",
          due: "#8A5A00",
          "due-soft": "#FBF0DC",
          info: "#1F5FA8",
          "info-soft": "#E8F0FA",
        },
        /* ---- PURE ANGELS brand tokens (docs/DESIGN-SYSTEM.md) ---- */
        red: {
          DEFAULT: "#E74C3C",
          dark: "#C93B2C",
          deep: "#A32E22",
          soft: "#FDEDEA",
          tint: "#F9D8D2",
          /* numeric scale kept = Tailwind defaults, so legacy dashboard styling is unaffected */
          50: "#FEF2F2",
          100: "#FEE2E2",
          200: "#FECACA",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
          900: "#7F1D1D",
        },
        char: {
          DEFAULT: "#23262B",
          2: "#2C3036",
          3: "#383D44",
        },
        ink: {
          DEFAULT: "#1B1D21",
          soft: "#4A4F56",
          mute: "#6B7076",
        },
        greylt: "#9AA0A6",
        line: "#E6E8EA",
        page: "#F7F8F9",
        warm: "#FBF7F2",
        gold: {
          star: "#F5B84F",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "0.75rem",
      },
      boxShadow: {
        soft: "0 2px 20px -6px rgba(27, 29, 33, 0.08)",
        lift: "0 18px 44px -18px rgba(27, 29, 33, 0.30)",
        red: "0 14px 32px -12px rgba(231, 76, 60, 0.60)",
      },
    },
  },
  plugins: [],
};
