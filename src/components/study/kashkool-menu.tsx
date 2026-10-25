import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { LucideIcon } from "lucide-react";

export type MenuEntry = {
  id: string;
  label: string;
  Icon: LucideIcon;
  onSelect: () => void;
};

export type MenuGroup = {
  title?: string;
  items: MenuEntry[];
};

type Point = { x: number; y: number };

export function KashkoolMenu({
  anchor,
  groups,
  onClose,
  label = "القائمة",
  className = "w-64",
  children,
}: {
  anchor: HTMLElement | Point;
  groups: MenuGroup[];
  onClose: () => void;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ top: number; left: number; maxHeight: number } | null>(null);

  useLayoutEffect(() => {
    const panelEl = panel.current;
    if (!panelEl) return;
    const margin = 8;
    const width = panelEl.offsetWidth;
    const height = panelEl.scrollHeight;
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    let right: number;
    let below: number;
    let above: number;
    if (anchor instanceof HTMLElement) {
      const rect = anchor.getBoundingClientRect();
      right = rect.right;
      below = rect.bottom + 6;
      above = rect.top - 6;
    } else {
      right = anchor.x;
      below = anchor.y + 6;
      above = anchor.y - 6;
    }
    const spaceBelow = viewH - below - margin;
    const spaceAbove = above - margin;
    const placeAbove = spaceBelow < Math.min(height, 220) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(viewH - margin * 2, placeAbove ? spaceAbove : spaceBelow));
    const used = Math.min(height, maxHeight);
    let left = right - width;
    left = Math.max(margin, Math.min(left, viewW - width - margin));
    const top = placeAbove ? Math.max(margin, above - used) : Math.min(below, viewH - margin - 48);
    setBox({ top, left, maxHeight });
  }, [anchor, groups, children]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    function onPointer(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panel.current?.contains(target)) return;
      if (anchor instanceof HTMLElement && anchor.contains(target)) return;
      onClose();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={panel}
      role="menu"
      aria-label={label}
      className={`kashkool-menu fixed z-[70] overflow-y-auto rounded-md border border-border py-1 text-fg ${className}`}
      style={{
        top: box?.top ?? 0,
        left: box?.left ?? 0,
        maxHeight: box?.maxHeight ?? "70vh",
        visibility: box ? "visible" : "hidden",
      }}
    >
      {children}
      {groups.map((group) => (
        <div key={group.title ?? group.items[0]?.id ?? "group"} className="py-1">
          {group.title ? <p className="px-3 pb-1 pt-2 text-[11px] text-muted">{group.title}</p> : null}
          {group.items.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className="flex h-11 w-full items-center gap-3 px-3 text-start text-sm hover:bg-bg-subtle"
                onClick={() => {
                  item.onSelect();
                  onClose();
                }}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>,
    document.body,
  );
}
