import { useState } from 'react';

type Step = { id: string; icon: string; label: string };
const correct: Step[] = [
  { id: 'fill', icon: '🫖', label: 'Fill the kettle with water' },
  { id: 'boil', icon: '🔥', label: 'Boil the water' },
  { id: 'pour', icon: '☕', label: 'Pour the hot water into a cup' },
  { id: 'milk', icon: '🥛', label: 'Add a little milk' },
];
const shuffled = [correct[2], correct[0], correct[3], correct[1]];

export default function TeaTimeGame({ onEvent }: { onEvent: (event: string) => void }) {
  const [steps, setSteps] = useState<Step[]>(shuffled);
  const [selected, setSelected] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [message, setMessage] = useState('Drag the steps into the order you would make a cup of tea.');
  const [checked, setChecked] = useState(false);

  const move = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const from = steps.findIndex(s => s.id === fromId);
    const to = steps.findIndex(s => s.id === toId);
    if (from < 0 || to < 0) return;
    const next = [...steps];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setSteps(next);
    setChecked(false);
    setMessage('Lovely. You can keep arranging the steps until they feel right.');
    onEvent(`reordered tea step ${item.label}`);
  };

  const checkOrder = () => {
    const right = steps.every((s, i) => s.id === correct[i].id);
    setChecked(true);
    setMessage(right
      ? 'That is the way! You have put the tea-making steps in a lovely order.'
      : 'A thoughtful try. Have another look at what needs to happen first.');
    onEvent(right ? 'tea sequence completed' : 'tea sequence checked');
  };

  return <div className="tea-wrap">
    <div className="tea-art">🫖 <span>☕</span></div>
    <h2>Let's make a cup of tea</h2>
    <p>Move each little step into the order that feels right. You can drag a tile, or use the arrows.</p>
    <ol className="tea-steps">
      {steps.map((step, index) => <li
        key={step.id}
        className={`tea-step ${selected === step.id ? 'tea-step-selected' : ''}`}
        draggable
        onDragStart={() => setDragged(step.id)}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); if (dragged) move(dragged, step.id); setDragged(null); }}
        onDragEnd={() => setDragged(null)}
      >
        <button className="tea-step-main" onClick={() => { if (selected && selected !== step.id) { move(selected, step.id); setSelected(null); } else { setSelected(step.id); setMessage(`${step.label} selected. Tap another step to move it here, or use the arrows.`); } }} aria-pressed={selected === step.id}>
          <span className="tea-step-number">{index + 1}</span>
          <span className="tea-step-icon">{step.icon}</span>
          <span className="tea-step-label">{step.label}</span>
          <span className="tea-grip" aria-hidden="true">⠿</span>
        </button>
        <div className="tea-reorder">
          <button aria-label={`Move ${step.label} up`} disabled={index === 0} onClick={() => move(step.id, steps[index - 1].id)}>↑</button>
          <button aria-label={`Move ${step.label} down`} disabled={index === steps.length - 1} onClick={() => move(step.id, steps[index + 1].id)}>↓</button>
        </div>
      </li>)}
    </ol>
    <p className={`tea-feedback ${checked ? 'is-checked' : ''}`} aria-live="polite">{message}</p>
    <div className="tea-actions">
      <button className="quiet" onClick={() => { setSteps([...shuffled]); setSelected(null); setChecked(false); setMessage('The steps have been mixed up again. Take your time.'); }}>Mix them again</button>
      <button className="primary" onClick={checkOrder}>Check my order</button>
    </div>
  </div>;
}
