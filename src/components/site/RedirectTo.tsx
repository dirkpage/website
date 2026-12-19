"use client";

import { useEffect } from "react";

// Sends the visitor on to `href`, replacing this page in the history so Back
// skips it. Pages that use it also render a meta refresh and a plain link for
// visitors without JavaScript.
export default function RedirectTo({ href }: { href: string }) {
  useEffect(() => {
    window.location.replace(href);
  }, [href]);
  return null;
}
