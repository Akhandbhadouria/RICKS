// KIT · CAPTIONS (the benchmark style): the sentence in chunks of up to 4 words (a comma or full stop closes a chunk),
// heavy white uppercase with a dark stroke, the word being said in yellow and 6% bigger, sitting in the lower third.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export type Word = { t: string; s: number; f0: number; f1: number };

export const chunkWords = (WORDS: Word[], max = 4) => { const out: Word[][] = []; let cur: Word[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1]; if (!nx || nx.s !== w.s || cur.length >= max || /[,.!?;:]$/.test(w.t)) { out.push(cur); cur = []; } }); return out; };

export const Captions: React.FC<{ words: Word[]; bottom?: number; size?: number }> = ({ words, bottom = 560, size = 80 }) => {
  const F = useCurrentFrame(), CH = React.useMemo(() => chunkWords(words), [words]);
  const line = CH.find((l, i) => F >= l[0].f0 - 1 && (F < (CH[i + 1]?.[0].f0 ?? 1e9) - 1) && F < l[l.length - 1].f1 + 14);
  if (!line) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: size, lineHeight: 1.18, fontWeight: 900, textTransform: "uppercase" }}>
        {line.map((w, i) => { const on = F >= w.f0 && F < w.f1 + 2, shown = F >= w.f0 - 1;
          return <span key={i} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "12px #140c0c", paintOrder: "stroke", margin: "0 18px",
            display: "inline-block", transformOrigin: "50% 60%", transform: `scale(${on ? 1.06 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>
  );
};
