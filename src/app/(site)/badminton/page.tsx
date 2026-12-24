import type { Metadata } from "next";
import { Bebas_Neue, VT323 } from "next/font/google";
import GameFrame, { type KeyHint } from "@/components/games/GameFrame";
import Shuttlecock from "@/components/Shuttlecock";
import { loadNotes } from "@/lib/notes";
import styles from "./badminton.module.css";

// Self-hosted at build time; the game reads them via these CSS variables.
const vt323 = VT323({ weight: "400", subsets: ["latin"], variable: "--font-vt323" });
const bebasNeue = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas-neue" });

export const metadata: Metadata = {
  title: "Badminton",
};

const KEYS: KeyHint[] = [
  { keys: "WASD", action: "move" },
  { keys: "mouse", action: "aim" },
  { keys: "click", action: "hit when the birdie is close and low" },
  { keys: "⌫", action: "restart" },
];

export default function BadmintonPage() {
  return (
    <GameFrame title="Badminton" keys={KEYS} notes={loadNotes("badminton-v1")} className={`${vt323.variable} ${bebasNeue.variable}`}>
      <div className={styles.game}>
        <Shuttlecock />
      </div>
    </GameFrame>
  );
}
