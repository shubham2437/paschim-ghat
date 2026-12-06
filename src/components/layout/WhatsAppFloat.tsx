'use client';

import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { useUiStore } from '@/components/ui/ui-store';

const DRAG_THRESHOLD = 5; // px moved before a press counts as a drag, not a click

export function WhatsAppFloat() {
  const openWaModal = useUiStore((s) => s.openWaModal);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const drag = useRef<{ id: number; dx: number; dy: number; startX: number; startY: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  function onPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < DRAG_THRESHOLD) return;
    d.moved = true;
    const el = e.currentTarget;
    const maxLeft = window.innerWidth - el.offsetWidth - 4;
    const maxTop = window.innerHeight - el.offsetHeight - 4;
    const left = Math.min(Math.max(4, e.clientX - d.dx), Math.max(4, maxLeft));
    const top = Math.min(Math.max(4, e.clientY - d.dy), Math.max(4, maxTop));
    setPos({ left, top });
  }

  function onPointerUp(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (d && d.id === e.pointerId) {
      justDragged.current = d.moved;
      drag.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function onClick() {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    openWaModal();
  }

  const style: CSSProperties | undefined = pos
    ? { left: pos.left, top: pos.top, bottom: 'auto', cursor: 'grabbing' }
    : undefined;

  return (
    <button
      className="wafloat"
      style={{ touchAction: 'none', cursor: 'grab', ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={onClick}
      aria-label="Order on WhatsApp (drag to move)"
      title="Drag to move"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.7 15L2 22l5.2-1.3A10 10 0 1 0 12 2Zm5.6 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.5-4-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.2.1.4.1.6-.1l.8-1c.2-.2.3-.2.6-.1l2 .9c.2.1.4.2.4.3.1.2.1.7-.1 1.3Z" />
      </svg>
      <span>Order on WhatsApp</span>
    </button>
  );
}
