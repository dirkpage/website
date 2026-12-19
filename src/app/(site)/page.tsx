import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
    <SiteHeader />
    <main className={styles.main}>
      <h1 className={styles.name}>Dirk Page</h1>
      <p className={styles.tagline}>Software Developer · Winnipeg, MB</p>

      <nav className={styles.links}>
        {/* The resume has its own root layout, so this is a full page load. */}
        <Link href="/resume/">Resume</Link>
        <Link href="/badminton/">Badminton</Link>
        <a href="https://github.com/dirkpage">GitHub</a>
      </nav>
    </main>
    </>
  );
}
