import { lazy, useEffect, useState, type ComponentProps } from 'react';
import type DefaultSearchDialog from 'fumadocs-ui/components/dialog/search-default';

// Fumadocs mounts its search dialog on every page (rendered with open=false),
// which eagerly triggers the lazy import of the dialog, the orama static client
// and the /search-index fetch - roughly 67 KB of JS a visitor may never use.
// This wrapper renders nothing until the reader shows search intent, so those
// chunks (and the index fetch) load on demand instead of at first paint.
//
// The built-in trigger button opens the dialog through a Base UI dialog handle,
// and the Ctrl/Cmd+K hotkey flips Fumadocs' own open state; both need a mounted
// dialog to take effect. To stay robust when the dialog mounts a frame late (the
// chunk loads async), this component owns the open state itself and drives it
// from the intent listeners, then keeps it in sync via onOpenChange.
const SearchDialog = lazy(
  () => import('fumadocs-ui/components/dialog/search-default'),
);

type SearchDialogProps = ComponentProps<typeof DefaultSearchDialog>;

const isSearchTrigger = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('[data-search], [data-search-full]') !== null;

export function DeferredSearchDialog({
  open: _fumadocsOpen,
  onOpenChange,
  ...rest
}: SearchDialogProps) {
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Focus warms the chunk (keyboard users tabbing to the trigger); pointer and
    // click open it (click also covers keyboard activation of the button).
    const preload = () => setArmed(true);
    const openNow = () => {
      setArmed(true);
      setOpen(true);
    };
    const onFocusIn = (e: FocusEvent) => {
      if (isSearchTrigger(e.target)) preload();
    };
    const onActivate = (e: Event) => {
      if (isSearchTrigger(e.target)) openNow();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setArmed(true);
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('focusin', onFocusIn, true);
    window.addEventListener('pointerdown', onActivate, true);
    window.addEventListener('click', onActivate, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('focusin', onFocusIn, true);
      window.removeEventListener('pointerdown', onActivate, true);
      window.removeEventListener('click', onActivate, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);

  if (!armed) return null;

  return (
    <SearchDialog
      {...(rest as SearchDialogProps)}
      open={open}
      onOpenChange={(value: boolean) => {
        setOpen(value);
        onOpenChange?.(value);
      }}
    />
  );
}
