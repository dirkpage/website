// Shown below lg and on touch screens: the games need a keyboard and mouse.
// Wide screens with a mouse hide it. The coarse-pointer rule is a later
// arbitrary variant so it wins over lg:hidden on a wide touch screen.
export default function DesktopOnlyNote() {
  return (
    <p
      data-desktop-only-note
      className="block rounded-md border-[1.5px] border-ink bg-highlight px-3 py-2 font-mono text-xs text-on-accent lg:hidden [@media(pointer:coarse)]:block"
    >
      These games need a keyboard and mouse, so they play best on a computer.
    </p>
  );
}
