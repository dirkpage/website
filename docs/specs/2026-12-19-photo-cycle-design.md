# Rotating photo cards

## Why

Dirk wants to show more than one photo per interest (several badminton shots now, more sailing shots later) without the cards taking more room. The cards must stay calm: a visitor, often someone hiring, should be able to ignore them.

## Decisions (Dirk's)

- The home card shows one photo: the rooftop photo, cropped tight on Dirk. No teal headshot (it is his LinkedIn photo and reads as too formal), no hoodie selfie, no photo with his girlfriend (her privacy).
- Interest cards on the About page rotate through their photos. Badminton has three, in this order: a lunge from his latest tournament in the green shirt (his pick for the best-quality photo, so it leads and is the one shown while rotation is off), an older close-up in the teal shirt, and an overhead jump from the latest tournament. Sailing has one for now; when it gets more, it rotates too, offset from Badminton.
- Alt text stays a short label ("Dirk playing badminton").
- After seeing a first version, Dirk found always-visible controls too invasive and a lone rotating card a bit odd. He chose a calmer rotation over a single photo: slower, and with the controls hidden until wanted.
- Rotation stays built but is switched off for now (`rotatePhotos` in `src/content/about.ts`): until more than one card has several photos, every card shows its first photo, plain. Turning it on needs no other change. The behaviour below is what it does when on.

## Behaviour

- One photo at a time, fading slowly (1 s) to the next every 8 seconds. No sliding, no arrows.
- Cards start at different moments, so the page never changes in two places at once.
- Rotation pauses while the card is hovered or has keyboard focus, while it is off screen and while the browser tab is hidden.
- Small dots jump to a photo; a small pause button stops and restarts the rotation (anything that changes on its own needs a way to stop it). They sit in a pill in the photo's corner and stay invisible until the photo is hovered or one of them has keyboard focus, so the photo looks like a plain photo the rest of the time.
- On a device that cannot hover (phones, tablets) the controls could never be revealed, so the card shows its first photo, still, with no controls.
- With reduced motion requested, nothing changes on its own: the first photo shows, the dots still work and there is no pause button.
- A card with one photo is a plain image with no controls.
- The first photo loads with the page; each next photo loads when it is about to show. Without JavaScript the first photo shows and the controls are not drawn.
- Photos that are not showing are hidden from screen readers; the dots say which photo they show ("Photo 2 of 4").

## Approaches considered

1. A small client component that stacks the images and fades opacity, with timers and observers (chosen: no new dependencies, full control over pausing and loading).
2. A carousel library: more than is needed, adds weight and its own styling to undo.
3. Pure CSS animation: cannot pause on focus or off screen, cannot honour a pause button, and loads every image at once.

## Content

`Interest.photo` becomes `Interest.photos: Photo[]`, shown in list order. The home photo stays a single `photo`. Big camera originals are cropped to the card's shape before `pnpm photos` (the card only trims what does not fit).
