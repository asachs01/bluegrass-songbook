/**
 * The Songbook: find the song someone just called. Letters, and a search box
 * for the rest. Titles are plain links and nothing here is given the setlist,
 * so opening a song cannot add it.
 */
import { useState } from "react";
import type { Chart } from "../lib/charts/types";
import { formatRoute } from "../lib/route";
import { searchSongbook, songbookLetters, songsUnder } from "../lib/songbook";

function Titles({ label, charts }: { label: string; charts: readonly Chart[] }) {
  return (
    <ul className="songbook-songs" aria-label={label}>
      {charts.map((c) => (
        <li key={c.slug}>
          <a className="songbook-title" href={formatRoute({ kind: "songbook", slug: c.slug })}>
            {c.title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SongbookView({
  charts, letter, query, focused, onLetter, onQuery, onFocus,
}: {
  charts: readonly Chart[];
  letter?: string;
  query: string;
  focused: boolean;
  onLetter(letter: string): void;
  onQuery(query: string): void;
  onFocus(focused: boolean): void;
}) {
  // While the box is in use the letters fold away, or the keyboard hides the
  // matches. A typed query keeps them away, so tapping a match moves nothing.
  const typed = query.trim() !== "";
  const searching = focused || typed;
  // A query of only punctuation finds nothing, and with the letters folded away
  // the box must still say so; an empty box asks for nothing and says nothing.
  const { songs: matches, closest } = searchSongbook(query, charts);

  return (
    <section className="songbook">
      <div className="songbook-bar">
        <h1>Songbook</h1>
        <a className="setlist-songbook" href={formatRoute({ kind: "setlist" })}>
          Setlist
        </a>
      </div>

      {!searching && (
        <div className="songbook-letters">
          {songbookLetters(charts).map((l) => (
            <button type="button" key={l} aria-pressed={l === letter} onClick={() => onLetter(l)}>
              {l}
            </button>
          ))}
        </div>
      )}
      <input
        className="tune-search"
        type="search"
        aria-label="Search songs"
        placeholder="Search any word"
        autoComplete="off"
        autoCapitalize="none"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        onFocus={() => onFocus(true)}
        onBlur={() => onFocus(false)}
      />

      {!searching && letter && (
        <Titles label={`Songs under ${letter}`} charts={songsUnder(letter, charts)} />
      )}
      {typed && matches.length === 0 && <p className="setlist-note">No songs match.</p>}
      {matches.length > 0 && closest && (
        <>
          <p className="setlist-note">No exact match. Closest:</p>
          <Titles label="Closest songs" charts={matches} />
        </>
      )}
      {matches.length > 0 && !closest && <Titles label="Matching songs" charts={matches} />}
    </section>
  );
}

export function SongbookPage({ charts }: { charts: readonly Chart[] }) {
  const [letter, setLetter] = useState<string>();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  return (
    <SongbookView
      charts={charts}
      letter={letter}
      query={query}
      focused={focused}
      onLetter={setLetter}
      onQuery={setQuery}
      onFocus={setFocused}
    />
  );
}
