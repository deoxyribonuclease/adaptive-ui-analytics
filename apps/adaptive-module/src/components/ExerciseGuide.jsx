import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GripHorizontal, X } from 'lucide-react';

function place(panel, x, y) {
  const limit = (value, available) => Math.max(8, Math.min(value, available - 8));
  panel.style.left = limit(x, document.documentElement.clientWidth - panel.offsetWidth) + 'px';
  panel.style.top = limit(y, window.innerHeight - panel.offsetHeight) + 'px';
}

export default function ExerciseGuide({ name, src, onClose }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const panel = useRef(null);
  const drag = useRef(null);

  useLayoutEffect(() => {
    const node = panel.current;
    const width = document.documentElement.clientWidth;
    // The workout form is on the right on desktop and on the left on tablets.
    place(node, width >= 1024 ? (width - node.offsetWidth) / 2 : width, 16);
    const constrain = () => place(node, node.offsetLeft, node.offsetTop);
    window.addEventListener('resize', constrain);
    return () => window.removeEventListener('resize', constrain);
  }, []);

  function startDrag(event) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      dx: event.clientX - panel.current.offsetLeft,
      dy: event.clientY - panel.current.offsetTop,
    };
  }

  function move(event) {
    const grip = drag.current;
    if (grip?.id !== event.pointerId) return;
    place(panel.current, event.clientX - grip.dx, event.clientY - grip.dy);
  }

  function handleKey(event) {
    const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    const [x, y] = steps[event.key];
    const node = panel.current;
    place(node, node.offsetLeft + x * 20, node.offsetTop + y * 20);
  }

  return createPortal(
    <section ref={panel} role="dialog" aria-modal="false" aria-label={name}
      onKeyDown={event => { if (event.key === 'Escape') onClose(); }}
      className="fixed z-[80] w-[min(60vw,16rem)] md:w-[min(30vw,24rem)] max-h-[calc(100dvh-16px)] select-none overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-text-primary)] shadow-2xl">
      <header className="flex items-center border-b border-[var(--color-border)] bg-[var(--color-card-subtle)]">
        <div tabIndex={0} role="group" aria-label="Перемістити вікно стрілками"
          title="Перетягніть або скористайтеся стрілками"
          onPointerDown={startDrag} onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={handleKey}
          className="flex h-12 min-w-0 flex-1 touch-none cursor-grab items-center gap-2 px-3 outline-offset-[-3px] focus-visible:outline-accent active:cursor-grabbing">
          <GripHorizontal className="shrink-0 text-accent" size={20} />
          <span className="truncate text-sm font-bold">{name}</span>
        </div>
        <button type="button" aria-label="Закрити підказку" onClick={onClose}
          className="rounded-full p-3 hover:bg-[var(--color-overlay-hover)]">
          <X size={18} />
        </button>
      </header>
      <div className="flex h-[min(22dvh,12rem)] items-center overflow-auto p-2 md:h-[min(40dvh,20rem)]">
        {failedSrc === src ? (
          <p role="alert" className="p-3 text-center text-xs text-[var(--color-text-secondary)]">
            Не вдалося завантажити анімацію вправи. Перевірте підключення до інтернету.
          </p>
        ) : (
          <img key={src} src={src} alt={name} draggable={false} onError={() => setFailedSrc(src)}
            className="h-full w-full object-contain dark:invert dark:hue-rotate-180 dark:mix-blend-screen" />
        )}
      </div>
    </section>,
    document.body
  );
}
