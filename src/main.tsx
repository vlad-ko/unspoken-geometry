import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Field } from './Field';
import { length, options, snapshot, split, type Ending } from './experiment';
import './style.css';

function App() {
  const [ending, setEnding] = useState<Ending>('A');
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [blind, setBlind] = useState(false);
  const [marks, setMarks] = useState<Record<Ending, number[]>>({ A: [], B: [], C: [] });
  const data = useMemo(() => snapshot(ending, at), [ending, at]);
  const selected = data.turns[at],
    marked = marks[ending].includes(at);
  const echoes = data.threads.filter((e) => e.to === at);
  function seek(i: number) {
    setPlaying(false);
    setAt(i);
  }
  useEffect(() => {
    if (!playing) return;
    if (at === length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(
      () => setAt((i) => Math.min(i + 1, length - 1)),
      Math.max(2900, selected.text.length * 60),
    );
    return () => clearTimeout(timer);
  }, [at, playing, selected]);
  function choose(key: Ending) {
    setEnding(key);
    seek(Math.min(at, split - 1));
  }
  function mark() {
    const list = marks[ending];
    setMarks({ ...marks, [ending]: marked ? list.filter((n) => n !== at) : [...list, at] });
  }
  return (
    <>
      <header>
        <strong>
          <span className="logo" aria-hidden="true">
            ◎
          </span>{' '}
          Unspoken Geometry
        </strong>
        <nav>
          <a href="/dictionary.html">Visual dictionary</a>
          <a href="/prototypes/notebook.html">Transcript lab</a>
          <a href="https://github.com/vlad-ko/unspoken-geometry">GitHub</a>
        </nav>
      </header>
      <main>
        <div className="intro">
          <div>
            <small>Experiment 01</small>
            <h1>The missed joke</h1>
          </div>
          <div className="choices" role="group" aria-label="Choose an ending">
            <span>Ending</span>
            {options.map((k) => (
              <button
                key={k}
                aria-label={'Ending ' + k}
                aria-pressed={k === ending}
                onClick={() => choose(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <Field data={data} />
        <section className="caption" aria-live="polite">
          <small className={at % 2 ? 'pink' : 'blue'}>
            {blind ? 'Silent viewing' : selected.speaker}
          </small>
          <p>{blind ? 'When did something shift?' : '“' + selected.text + '”'}</p>
        </section>
        <div className="controls">
          <button onClick={() => seek(at - 1)} disabled={at === 0} aria-label="Previous turn">
            ←
          </button>
          <button
            className="primary"
            onClick={() => {
              if (at === length - 1) setAt(0);
              setPlaying(!playing);
            }}
          >
            {playing ? 'Pause' : at === length - 1 ? 'Replay' : 'Play'}
          </button>
          <button onClick={() => seek(at + 1)} disabled={at === length - 1} aria-label="Next turn">
            →
          </button>
          <div className="track">
            {Array.from({ length }, (_, i) => (
              <button
                key={i}
                aria-label={'Turn ' + (i + 1) + (marks[ending].includes(i) ? ', marked' : '')}
                className={(i <= at ? 'lit ' : '') + (marks[ending].includes(i) ? 'marked' : '')}
                aria-current={i === at ? 'step' : undefined}
                onClick={() => seek(i)}
              />
            ))}
          </div>
          <span className="count">
            {at + 1} / {length}
          </span>
        </div>
        <div className="tools">
          <label>
            <input type="checkbox" checked={blind} onChange={() => setBlind(!blind)} /> Hide words
          </label>
          <button onClick={mark} aria-pressed={marked}>
            {marked ? 'Marked' : 'Mark this turn'}
          </button>
        </div>
        {!blind && echoes.length > 0 && (
          <div className="echoes">
            Repeated words
            {echoes.map((e) => (
              <button key={e.from} onClick={() => seek(e.from)}>
                Turn {e.from + 1} · {e.words.join(', ')}
              </button>
            ))}
          </div>
        )}
        <div className="studies">
          <small>Explore with Synaplicity</small>
          <a href="/independent.html">Read independently →</a>
          <a href="/readings.html">The second plate · annotated →</a>
          <a href="/position.html">Room to move →</a>
          <a href="/depth.html">The porch light →</a>
        </div>
        <details>
          <summary>How to read the field</summary>
          <p>
            Three fictional versions share the first five turns. Change endings to replay from the
            fork. C repeats the wording as a control. Try hiding the text, marking an interesting
            turn and then revealing the conversation. Marks are local to each version and clear on
            reload.
          </p>
          <p>
            Each voice leaves a light. Threads between lights link literal word repeats. Color and
            motion are artistic. The field does not measure understanding, emotion or intent.
          </p>
          <p>
            <a href="/prototypes/notebook.html">Explore your own transcript</a> or{' '}
            <a href="/prototypes/voices.html">try the original two-voice study</a>. Both run in this
            browser.
          </p>
        </details>
      </main>
    </>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
