"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../internal.ts";

export interface TabsProps {
  /** Accessible name of the tab list. */
  label: string;
  /** Tabs in display order. `id` must be unique within the set. */
  items: { id: string; label: string; content: ReactNode }[];
  /** `id` of the tab open at first. Defaults to the first one. */
  defaultTab?: string;
  onTabChange?: (id: string) => void;
  className?: string;
}

export function Tabs({ label, items, defaultTab, onTabChange, className }: TabsProps) {
  const base = useId();
  const [picked, setPicked] = useState(defaultTab);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  // Falls back to the first tab when the picked one is missing or gets removed.
  const active = items.find((t) => t.id === picked)?.id ?? items[0]?.id;

  const select = (id: string) => {
    setPicked(id);
    if (id !== active) onTabChange?.(id);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === active);
    const next = { ArrowRight: (i + 1) % items.length, ArrowLeft: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(items[next].id);
    refs.current[items[next].id]?.focus();
  };

  return (
    <div className={cx("gija-tabs", className)}>
      <div className="gija-tabs__list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            className="gija-tabs__tab"
            aria-selected={t.id === active}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={t.id === active ? 0 : -1}
            onClick={() => select(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {items.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${base}-panel-${t.id}`}
          className="gija-tabs__panel"
          aria-labelledby={`${base}-tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={0}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
