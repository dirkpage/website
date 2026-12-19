// Root layout for /resume/ only. resume.css is the same stylesheet build-pdf.mjs
// uses for resume.pdf, and it styles body/h1/ul directly, so it gets its own
// root layout: moving between this and the main site is a full page load and
// its styles never leak into the rest of the site.
import "../../../resume/resume.css";
import "./resume-actions.css";

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
