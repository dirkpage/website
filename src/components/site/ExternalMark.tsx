// Marks a link that leaves dirkpage.dev. Such links open in the same tab;
// the arrow shows they go elsewhere, and screen readers hear it in words.
export default function ExternalMark() {
  return (
    <>
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> (opens another site)</span>
    </>
  );
}
