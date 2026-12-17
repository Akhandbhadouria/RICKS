// KIT · CAPTIONS. Default since 2026-12-15: ONE word at a time (Rick's Clips, measured six of six: one word, held for its
// spoken time, centred at ~70 % height), heavy white uppercase with a dark stroke, a small pop (x1.12 -> 1 over 4 frames).
// `perChunk` > 1 gives the older style: chunks of up to N words (a comma or full stop closes a chunk), the spoken word yellow
// and 6 % bigger. Finished shorts pin `captionWords: 4` in their FilmSpec so they re-render unchanged.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export type Word = { t: string; s: number; f0: number; f1: number };

export const chunkWords = (WORDS: Word[], max = 4) => { const out: Word[][] = []; let cur: Word[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1]; if (!nx || nx.s !== w.s || cur.length >= max || /[,.!?;:]$/.test(w.t)) { out.push(cur); cur = []; } }); return out; };

const BASE: React.CSSProperties = { fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, textTransform: "uppercase", WebkitTextStroke: "12px #140c0c", paintOrder: "stroke", display: "inline-block" };

/** one word on screen: from 1 f before it is spoken until 1 f before the next word (held at most 14 f past its end in a pause) */
const OneWord: React.FC<{ words: Word[]; bottom: number; size: number }> = ({ words, bottom, size }) => {
  const F = useCurrentFrame();
  const i = words.findIndex((w, k) => F >= w.f0 - 1 && F < (words[k + 1]?.f0 ?? 1e9) - 1 && F < w.f1 + 14);
  if (i < 0) return null;
  const w = words[i], age = F - (w.f0 - 1), pop = 1 + 0.12 * Math.max(0, 1 - age / 4);
  const t = w.t.replace(/[,.!?;:"“”]+$/g, "").replace(/^["“”]+/, "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, pointerEvents: "none" }}>
      <div style={{ maxWidth: 980, textAlign: "center", lineHeight: 1.1 }}>
        <span style={{ ...BASE, color: "#ffffff", fontSize: t.length > 10 ? size * 0.85 : size, transformOrigin: "50% 60%", transform: `scale(${pop})` }}>{t}</span>
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ words: Word[]; bottom?: number; size?: number; perChunk?: number }> = ({ words, bottom = 560, size, perChunk = 1 }) => {
  const F = useCurrentFrame(), CH = React.useMemo(() => chunkWords(words, perChunk), [words, perChunk]);
  if (perChunk <= 1) return <OneWord words={words} bottom={bottom} size={size ?? 104} />;
  const line = CH.find((l, i) => F >= l[0].f0 - 1 && (F < (CH[i + 1]?.[0].f0 ?? 1e9) - 1) && F < l[l.length - 1].f1 + 14);
  if (!line) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, textAlign: "center", fontSize: size ?? 80, lineHeight: 1.18 }}>
        {line.map((w, i) => { const on = F >= w.f0 && F < w.f1 + 2, shown = F >= w.f0 - 1;
          return <span key={i} style={{ ...BASE, color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, margin: "0 18px",
            transformOrigin: "50% 60%", transform: `scale(${on ? 1.06 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>
  );
};
