"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent } from "react";
import type { Photo } from "@/content/photos";
import { photoSources } from "@/content/photos";

// How long each photo shows before fading to the next.
const INTERVAL = 8000;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

// Phones and tablets cannot hover, so the controls could never be revealed:
// there the card shows its first photo and stays still.
const CAN_HOVER = "(hover: hover)";
function subscribeHover(onChange: () => void) {
  const query = window.matchMedia(CAN_HOVER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const canHoverNow = () => window.matchMedia(CAN_HOVER).matches;
const noSubscription = () => () => {};

// Several photos in one frame, slowly fading from one to the next. It holds
// still while hovered, keyboard-focused, off screen, in a hidden tab, after the
// pause button, and whenever reduced motion is requested. Its dots and pause
// button stay out of sight until the photo is hovered or a control has
// keyboard focus. The first photo loads with the page and each next one just
// before it shows. Without JavaScript, or on a device that cannot hover, only
// the first photo is drawn and nothing moves.
export default function PhotoCycle({
  photos,
  label,
  sizes,
  width,
  height,
  delay = 0,
}: {
  photos: Photo[];
  label: string;
  sizes: string;
  width: number;
  height: number;
  // Extra wait before the first change, so cards on one page change at different moments.
  delay?: number;
}) {
  const count = photos.length;
  const [active, setActive] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [tabShown, setTabShown] = useState(true);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const still = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => true);
  const canHover = useSyncExternalStore(subscribeHover, canHoverNow, () => false);
  const live = hydrated && canHover;
  const root = useRef<HTMLDivElement>(null);
  const firstChange = useRef(true);

  const running = live && !still && !paused && !hovered && !focused && onScreen && tabShown;

  useEffect(() => {
    if (!running) return;
    const wait = INTERVAL + (firstChange.current ? delay : 0);
    const timer = setTimeout(() => {
      firstChange.current = false;
      const next = (active + 1) % count;
      setActive(next);
      setFurthest((f) => Math.max(f, next));
    }, wait);
    return () => clearTimeout(timer);
  }, [running, active, count, delay]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(element);
    const onVisibility = () => setTabShown(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function show(index: number) {
    setActive(index);
    setFurthest((f) => Math.max(f, index));
  }

  // Only keyboard focus holds the photo: a clicked dot should not stop the rotation.
  function onFocus(event: FocusEvent) {
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) setFocused(true);
  }
  function onBlur(event: FocusEvent) {
    if (!root.current?.contains(event.relatedTarget as Node | null)) setFocused(false);
  }

  return (
    <div
      ref={root}
      data-photo-cycle
      data-active={active}
      role="group"
      aria-label={label}
      className="relative size-full"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {photos.map((photo, index) =>
        index === 0 || (live && index <= furthest + 1) ? (
          // Plain <img>: the static export serves images as they are, already sized by `pnpm photos`.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photo.name}
            {...photoSources(photo.name)}
            sizes={sizes}
            width={width}
            height={height}
            alt={photo.alt}
            aria-hidden={index === active ? undefined : true}
            loading={index === 0 ? "lazy" : "eager"}
            decoding="async"
            className={`absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-1000 ${index === active ? "opacity-100" : "opacity-0"}`}
            style={{ objectPosition: photo.focus ?? "50% 50%" }}
          />
        ) : null,
      )}
      {live && (
        <div
          data-photo-controls
          className={`absolute right-2 bottom-2 flex items-center rounded-full border border-ink bg-card/85 px-1 transition-opacity duration-200 has-[:focus-visible]:opacity-100 ${hovered ? "opacity-100" : "opacity-0"}`}
        >
          {photos.map((photo, index) => (
            <button
              key={photo.name}
              type="button"
              aria-label={`Photo ${index + 1} of ${count}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => show(index)}
              className="group flex size-6 items-center justify-center"
            >
              <span
                className={`size-2 rounded-full border border-ink ${index === active ? "bg-ink" : "bg-transparent group-hover:bg-ink/40"}`}
              />
            </button>
          ))}
          {!still && (
            <button
              type="button"
              data-pause
              aria-label={paused ? "Play photos" : "Pause photos"}
              onClick={() => setPaused((p) => !p)}
              className="flex size-6 items-center justify-center text-ink"
            >
              <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
                {paused ? <path d="M2 1 L9 5 L2 9 Z" fill="currentColor" /> : <path d="M2 1 H4 V9 H2 Z M6 1 H8 V9 H6 Z" fill="currentColor" />}
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
