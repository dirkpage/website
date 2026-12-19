import { themeInitScript } from "@/lib/theme";

// Goes in <head>: sets html[data-theme] before first paint so the page never
// flashes the wrong theme. The <html> element needs suppressHydrationWarning,
// since this script adds an attribute React did not render.
export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;
}
