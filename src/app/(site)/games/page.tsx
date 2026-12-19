import type { Metadata } from "next";
import CartridgeCard from "@/components/games/CartridgeCard";
import DesktopOnlyNote from "@/components/games/DesktopOnlyNote";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { games } from "@/content/projects";

export const metadata: Metadata = {
  title: "Games",
  description: "Small browser games by Dirk Page.",
};

export default function GamesPage() {
  return (
    <>
      <SiteHeader current="games" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-8 sm:px-8 sm:pt-12">
        <h1 className="font-pixel text-4xl sm:text-5xl">Games</h1>
        <p className="mt-2 font-mono text-sm text-ink-muted">small things I made for fun</p>
        <div className="mt-6 max-w-md">
          <DesktopOnlyNote />
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <li key={game.slug}>
              <CartridgeCard game={game} />
            </li>
          ))}
          <li>
            <CartridgeCard placeholder />
          </li>
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
