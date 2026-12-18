import type { Metadata } from "next";
import Link from "next/link";
import { loadResume } from "@/lib/resume";
import PrintButton from "./print-button";

const resume = loadResume();

export const metadata: Metadata = {
  title: resume.title,
};

export default function ResumePage() {
  return (
    <>
      <nav className="resume-actions">
        <Link className="home" href="/">
          &larr; dirkpage.dev
        </Link>
        {/* resume.pdf is built by `pnpm resume:pdf` into public/resume/. */}
        <a className="btn primary" href="/resume/resume.pdf" download={resume.pdfName}>
          Download PDF
        </a>
        <PrintButton />
      </nav>
      <main dangerouslySetInnerHTML={{ __html: resume.html }} />
    </>
  );
}
