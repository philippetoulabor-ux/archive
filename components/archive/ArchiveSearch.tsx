"use client";

import { useMemo, useRef, useState } from "react";
import type { ArchiveProject } from "@/lib/archive/types";

export interface ArchiveSearchProps {
  projects: ArchiveProject[];
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (project: ArchiveProject) => void;
  /** Meldet, ob gerade im Suchfeld getippt wird (Cursor blinkt). */
  onTypingChange: (typing: boolean) => void;
  /** Ist gerade ein Projekt offen, führt Zurück zur Übersicht statt zur Startseite. */
  projectOpen: boolean;
  onCloseProject: () => void;
}

export function matchesQuery(project: ArchiveProject, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    project.title.toLowerCase().includes(q) ||
    project.slug.toLowerCase().includes(q)
  );
}

/** Schwebende Kachel links: Suchfeld, darunter der Index (klappt nur bei aktiver Suche auf). */
export function ArchiveSearch({
  projects,
  query,
  onQueryChange,
  onSelect,
  onTypingChange,
  projectOpen,
  onCloseProject,
}: ArchiveSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  // War das Feld schon aktiv, als der Finger/Mausklick aufsetzte?
  const wasFocusedOnPressRef = useRef(false);
  const active = focused || query.trim().length > 0;

  const index = useMemo(
    () =>
      [...projects]
        .sort((a, b) => a.title.localeCompare(b.title))
        .filter((project) => matchesQuery(project, query)),
    [projects, query],
  );

  const select = (project: ArchiveProject) => {
    inputRef.current?.blur();
    onSelect(project);
  };

  return (
    <div
      className="archive-toolbar"
      data-active={active ? "true" : undefined}
      // Klicks und Scrollen in den Kacheln sollen das Grid nicht ziehen.
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
    >
      <style>{`
        .archive-toolbar {
          position: absolute;
          top: 16px;
          left: 16px;
          right: 16px;
          /* Über der Projektansicht (z-index 10), damit Zurück dort nutzbar bleibt. */
          z-index: 20;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
          /* Leiste über volle Breite, aber nur die Kacheln fangen Klicks ab. */
          pointer-events: none;
          font-family: system-ui, sans-serif;
          font-size: 94%;
          line-height: 1.4;
          color: #202122;
        }
        /* Gleiche Kacheln wie auf der Startseite (.thumbinner): grauer Rand, kein Schatten. */
        .archive-back,
        .archive-search {
          pointer-events: auto;
          box-sizing: border-box;
          border: 1px solid #a2a9b1;
          background: #f8f9fa;
          padding: 3px;
          color: #202122;
        }
        .archive-back {
          display: block;
          color: #72777d;
          transition: color 0.15s ease;
          padding: 9px 11px;
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .archive-search {
          width: 260px;
          min-width: 0;
          flex-shrink: 1;
          cursor: default;
        }
        @media (hover: hover) {
          .archive-back:hover {
            color: #202122;
          }
          .archive-back:hover,
          .archive-search:hover,
          .archive-search[data-active="true"] {
            border-color: #72777d;
          }
        }
        /* Handy: kein Zurück. Die Suche sitzt oben rechts, eingeklappt nur so breit wie
           „Search“, und zieht sich beim Antippen über die ganze Breite auf. */
        @media (max-width: 700px) {
          .archive-toolbar {
            /* 16px statt 94 %, sonst zoomt iOS beim Fokus ins Feld. */
            font-size: 16px;
            top: max(16px, env(safe-area-inset-top));
          }
          .archive-back {
            display: none;
          }
          .archive-search {
            margin-left: auto;
            /* Wortbreite „Search“ + Innenabstände + Rand */
            width: calc(3.3em + 26px);
            transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          }
          .archive-search[data-active="true"] {
            width: 100%;
          }
          /* Eingeklappt kein Platz fürs Lösch-X reservieren */
          .archive-search:not([data-active="true"]) input::-webkit-search-cancel-button {
            display: none;
          }
          .archive-search-index ul {
            max-height: 50vh;
          }
        }
        .archive-search input {
          width: 100%;
          box-sizing: border-box;
          border: 0;
          outline: none;
          background: transparent;
          padding: 6px 8px;
          font: inherit;
          color: inherit;
        }
        /* Eigenes Lösch-X statt des blauen Browser-Standards. */
        .archive-search input::-webkit-search-cancel-button {
          -webkit-appearance: none;
          appearance: none;
          width: 10px;
          height: 10px;
          margin-left: 8px;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1 1l10 10M11 1L1 11' stroke='%23202122' stroke-width='1.4'/%3E%3C/svg%3E") center / contain no-repeat;
          cursor: pointer;
        }
        .archive-search input::placeholder {
          color: #72777d;
        }
        .archive-search-index {
          /* Über das Kachel-Padding hinaus, damit die Trennlinie bis an den Rand geht. */
          margin: 0 -3px;
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.3s ease;
        }
        .archive-search[data-active="true"] .archive-search-index {
          grid-template-rows: 1fr;
        }
        .archive-search-index > div {
          overflow: hidden;
        }
        .archive-search-index ul {
          list-style: none;
          margin: 0;
          padding: 3px 0 0;
          border-top: 1px solid #a2a9b1;
          max-height: min(60vh, 480px);
          overflow-y: auto;
          overscroll-behavior: contain;
        }
        .archive-search-index button {
          display: flex;
          width: 100%;
          border: 0;
          background: none;
          padding: 4px 11px;
          font: inherit;
          color: inherit;
          text-align: left;
          cursor: pointer;
        }
        .archive-search-index button:focus-visible {
          background: #eaecf0;
          outline: none;
        }
        /* Hover nur mit echter Maus, auf Touch-Geräten bleibt er sonst hängen. */
        @media (hover: hover) {
          .archive-search-index button:hover {
            background: #eaecf0;
          }
        }
        .archive-search-empty {
          padding: 4px 11px;
          color: #72777d;
        }
      `}</style>
      {/* Normaler Link, damit basePath /archive nicht davorgesetzt wird. */}
      <a
        className="archive-back"
        href="/"
        onClick={(event) => {
          if (!projectOpen) return;
          event.preventDefault();
          onCloseProject();
        }}
      >
        ← Back
      </a>
      <div
        className="archive-search"
        data-active={active ? "true" : undefined}
        // In der Projektansicht nur Zurück zeigen.
        hidden={projectOpen}
      >
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Search"
          aria-label="Search projects"
          onChange={(event) => onQueryChange(event.target.value)}
          // Erneutes Antippen des leeren, schon aktiven Felds schließt die Suche.
          // Erst beim Klick schließen: auf Touch setzt der Browser den Fokus erst nach
          // dem Loslassen, ein Schließen beim Aufsetzen würde gleich wieder aufgehoben.
          onPointerDown={(event) => {
            wasFocusedOnPressRef.current =
              document.activeElement === event.currentTarget;
          }}
          onClick={(event) => {
            if (wasFocusedOnPressRef.current && !query) {
              event.currentTarget.blur();
            }
            wasFocusedOnPressRef.current = false;
          }}
          onFocus={() => {
            setFocused(true);
            onTypingChange(true);
          }}
          onBlur={() => {
            setFocused(false);
            onTypingChange(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              onQueryChange("");
              inputRef.current?.blur();
            } else if (event.key === "Enter" && index[0]) {
              select(index[0]);
            }
          }}
        />
        <div className="archive-search-index" aria-hidden={!active}>
          <div>
            <ul>
              {index.length === 0 ? (
                <li className="archive-search-empty">No results</li>
              ) : (
                index.map((project) => (
                  <li key={project.slug}>
                    <button
                      type="button"
                      tabIndex={active ? 0 : -1}
                      // Fokus im Suchfeld halten, damit die Liste beim Klick nicht zuklappt.
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => select(project)}
                    >
                      {project.title}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
