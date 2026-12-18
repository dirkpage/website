// md-to-pdf settings for resume.pdf (used by `pnpm resume:pdf`).
module.exports = {
  stylesheet: ["resume/resume.css"],
  pdf_options: { format: "Letter", margin: "0.7in 0.75in" },
  // GitHub's Ubuntu runners can't use Chrome's sandbox; CI=true is set there.
  launch_options: process.env.CI ? { args: ["--no-sandbox"] } : {},
};
