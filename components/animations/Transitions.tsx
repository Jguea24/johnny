import { Suspense, ViewTransition, type ReactNode } from "react";

/** Wraps the content of a page so it fades when the visitor changes page. */
export function PageTransition({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none">{children}</ViewTransition>;
}

/** Shows a placeholder while the content loads and then fades the content in. */
export function LoadingTransition({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <ViewTransition enter="page" default="none">{children}</ViewTransition>
    </Suspense>
  );
}
