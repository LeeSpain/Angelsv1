
export type DashboardThemeMode = "light" | "dark" | "system";

export interface DashboardThemeSettings {
  mode: DashboardThemeMode;
  brandColor: string; // Hex code
}

export function hexToHsl(hex: string): string {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function loadDashboardTheme(): DashboardThemeSettings {
  const mode = (localStorage.getItem("dashboard_theme_mode") as DashboardThemeMode) || "system";
  const brandColor = localStorage.getItem("dashboard_brand_color") || "#C93B2C";
  return { mode, brandColor };
}

export function saveDashboardTheme(settings: DashboardThemeSettings): void {
  localStorage.setItem("dashboard_theme_mode", settings.mode);
  localStorage.setItem("dashboard_brand_color", settings.brandColor);
}
