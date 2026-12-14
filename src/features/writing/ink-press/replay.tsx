"use client";

import { useEffect, useRef, useState } from "react";

type Reply = {
  answer: string | null;
  right: boolean;
  cut_off: boolean;
  tokens: number;
  seconds: number;
  reasoning: string;
};
type Arm = "release" | "adapter";
type Question = {
  label: string;
  depth: number;
  question: string;
  replies: Record<string, Record<Arm, Reply>>;
};
type Data = { cap: number; questions: Question[] };

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ARMS: [Arm, string, string][] = [
  ["release", "Base model", "var(--chart-base)"],
  ["adapter", "RL adapter", "var(--chart-rl)"],
];

const outcome = (reply: Reply) => (reply.cut_off ? "⏱ cut off" : reply.right ? "✓ right" : "✗ wrong");
const verdict = (reply: Reply) => (reply.cut_off ? "⏱ cut off at the token limit" : outcome(reply));

function MeterBars({
  replies,
  field,
  scale,
}: {
  replies: Record<Arm, Reply>;
  field: "tokens" | "seconds";
  scale: number;
}) {
  return (
    <>
      {ARMS.map(([arm, name, color]) => {
        const value = replies[arm][field];
        const width = `calc(${Math.min(100, (100 * value) / scale)}% * 0.82)`;
        return (
          <div key={arm} className="replay-meter">
            <div className="chart-note">{name}</div>
            <div className="relative h-4">
              <div className="replay-bar" style={{ width, background: color }} />
              <div className="replay-bar-tip" style={{ left: width }}>
                {field === "seconds" ? value.toFixed(1) : value}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

export function Replay() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [seed, setSeed] = useState("0");
  const [speed, setSpeed] = useState(30);
  const [playing, setPlaying] = useState(false);
  // Seconds of recorded time revealed so far; Infinity shows the whole replies.
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);
  const promptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${basePath}/ink-press-replay.json`)
      .then((response) => response.json())
      .then((loaded: Data) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          clockRef.current = Infinity;
          setClock(Infinity);
        }
        setData(loaded);
      })
      .catch(() => setFailed(true));
  }, []);

  const replies = data?.questions[chosen].replies[seed];
  const longest = replies ? Math.max(...ARMS.map(([arm]) => replies[arm].seconds)) : 0;

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      clockRef.current += ((now - last) / 1000) * speed;
      last = now;
      setClock(clockRef.current);
      if (clockRef.current >= longest) {
        setPlaying(false);
        return;
      }
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, speed, longest]);

  if (failed) return <p className="post-note">The replay data could not be loaded.</p>;
  if (!data || !replies) return <p className="post-note">Loading the replay…</p>;

  const rewind = (to: number) => {
    setPlaying(false);
    clockRef.current = to;
    setClock(to);
  };

  const play = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (clockRef.current >= longest) rewind(0);
    setPlaying(true);
  };

  return (
    <div className="replay">
      <h2>Replay one question</h2>
      <div className="replay-controls">
        <label>
          Question
          <select
            value={chosen}
            onChange={(event) => {
              setChosen(Number(event.target.value));
              rewind(0);
            }}
          >
            {data.questions.map((question, index) => (
              <option key={index} value={index}>
                {question.label}, depth {question.depth}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sampling seed
          <select
            value={seed}
            onChange={(event) => {
              setSeed(event.target.value);
              rewind(0);
            }}
          >
            <option>0</option>
            <option>1</option>
            <option>2</option>
          </select>
        </label>
        <label>
          Speed
          <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
            <option value={10}>10 times recorded</option>
            <option value={30}>30 times recorded</option>
            <option value={90}>90 times recorded</option>
          </select>
        </label>
        <button type="button" className="replay-primary" onClick={play}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={() => rewind(Infinity)}>
          Show whole replies
        </button>
      </div>

      <div ref={promptRef} className="replay-question">
        <pre>{data.questions[chosen].question}</pre>
      </div>

      <div className="replay-panels">
        {ARMS.map(([arm, name, color]) => {
          const reply = replies[arm];
          const part = Math.min(1, clock / reply.seconds);
          return (
            <section key={arm} className="replay-panel">
              <header>
                <i className="swatch" style={{ background: color }} />
                {name}
              </header>
              <div className="chart-note my-1.5 tabular-nums">
                {Math.floor(part * reply.tokens)} of {reply.tokens} tokens · {(part * reply.seconds).toFixed(1)} of{" "}
                {reply.seconds.toFixed(1)} s
              </div>
              <pre className="replay-reply" tabIndex={0}>
                {reply.reasoning.slice(0, Math.floor(part * reply.reasoning.length))}
              </pre>
              <div className="replay-answer">
                {part >= 1 ? (
                  <>
                    Answer: <strong>{reply.answer ?? "no answer"}</strong> · {verdict(reply)}
                  </>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
      <p className="post-note">
        Each reply is revealed at a constant rate over its recorded request time, so the replay shows how long a reply
        took and not when each word was written. The text is the model&apos;s reasoning, then its answer.
      </p>

      <div className="replay-panels">
        <div>
          <h3>Generated tokens, this question</h3>
          <MeterBars replies={replies} field="tokens" scale={data.cap} />
          <div className="chart-note">Scale ends at the limit of {data.cap} tokens.</div>
        </div>
        <div>
          <h3>Seconds for the request, this question</h3>
          <MeterBars replies={replies} field="seconds" scale={longest} />
          <div className="chart-note">One request at a time on one H200.</div>
        </div>
      </div>

      <h2>All 60 questions at this sampling seed</h2>
      <p className="post-note">
        Select a row to replay it. Depth is the number of the twelve updates the answer depends on.
      </p>
      <div className="replay-scroll">
        <table>
          <thead>
            <tr>
              <th>Question</th>
              <th>Depth</th>
              <th>Base model tokens</th>
              <th>RL adapter tokens</th>
              <th>Base model</th>
              <th>RL adapter</th>
            </tr>
          </thead>
          <tbody>
            {data.questions.map((question, index) => {
              const row = question.replies[seed];
              const choose = () => {
                setChosen(index);
                rewind(0);
                promptRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              };
              return (
                <tr
                  key={index}
                  tabIndex={0}
                  aria-selected={index === chosen}
                  onClick={choose}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      choose();
                    }
                  }}
                >
                  <td>{question.label}</td>
                  <td>{question.depth}</td>
                  {ARMS.map(([arm, , color]) => (
                    <td key={arm}>
                      <div className="flex items-center gap-2">
                        <span className="w-8 text-right">{row[arm].tokens}</span>
                        <div className="relative h-2.5 min-w-16 flex-1">
                          <div
                            className="replay-bar h-2.5"
                            style={{ width: `${Math.min(100, (100 * row[arm].tokens) / data.cap)}%`, background: color }}
                          />
                        </div>
                      </div>
                    </td>
                  ))}
                  {ARMS.map(([arm]) => (
                    <td key={arm} title={verdict(row[arm])}>
                      {outcome(row[arm])}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="post-note">
        Source: the 360 replies of <code>competition/state_tracking/results/paired-dev-1</code> in the competition
        repository, unchanged.
      </p>
    </div>
  );
}
