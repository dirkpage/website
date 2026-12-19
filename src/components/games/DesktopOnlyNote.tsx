// Shown below lg and on touch screens: the games need a keyboard and mouse.
// Wide screens with a mouse hide it. The coarse-pointer rule is a later
// arbitrary variant so it wins over lg:hidden on a wide touch screen.
// `single` is for a page with one game, such as a game's own page.
export default function DesktopOnlyNote({ single = false }: { single?: boolean }) {
  return (
    <p
      data-desktop-only-note
      className="block rounded-md border-[1.5px] border-ink bg-highlight px-3 py-2 font-mono text-xs text-on-accent lg:hidden [@media(pointer:coarse)]:block"
    >
      {single ? "This game needs" : "These games need"} a keyboard and mouse, so {single ? "it plays" : "they play"} best on a computer.
    </p>
  );
}
