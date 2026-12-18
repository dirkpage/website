import type { Metadata } from "next";
import Link from "next/link";
import { Bebas_Neue, VT323 } from "next/font/google";
import Shuttlecock from "@/components/Shuttlecock";
import styles from "./badminton.module.css";

// Self-hosted at build time; the game reads them via these CSS variables.
const vt323 = VT323({ weight: "400", subsets: ["latin"], variable: "--font-vt323" });
const bebasNeue = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas-neue" });

export const metadata: Metadata = {
  title: "Badminton",
};

export default function BadmintonPage() {
  return (
    <div className={`${styles.page} ${vt323.variable} ${bebasNeue.variable}`}>
      <Link href="/" className={styles.home}>
        &larr; dirkpage.dev
      </Link>
      <h1 className={styles.title}>BADMINTON</h1>
      <Shuttlecock />
      <p className={styles.howTo}>
        How to play: WASD to move, Use mouse position to aim crosshair, when birdie is close to you and low
        enough, left click to hit. Backspace to restart game.
      </p>
    </div>
  );
}
