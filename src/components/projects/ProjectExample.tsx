import { useState } from "react";
import { Check, Clock3, FileText, Minus } from "lucide-react";

const measurements = [
  {
    label: "Turbidity",
    unit: "NTU",
    readings: [3.2, 3.4, 3.1, 4.1, 4.5, 4.2, 5.6],
  },
  { label: "pH", unit: "", readings: [7.5, 7.4, 7.1, 7.2, 7.4, 7.3, 7.2] },
  {
    label: "Dissolved solids",
    unit: "mg/L",
    readings: [130, 149, 148, 143, 135, 128, 125],
  },
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function WaterChart() {
  const [day, setDay] = useState(days.length - 1);
  const [metric, setMetric] = useState(0);
  const { readings, unit, label } = measurements[metric];
  const max = Math.max(...readings);
  return (
    <>
      <div className="sample-options">
        {measurements.map((m, i) => (
          <button
            key={m.label}
            aria-pressed={metric === i}
            onClick={() => setMetric(i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="sample-score" aria-live="polite">
        <b key={readings[day]}>{readings[day]}</b>{" "}
        <small>
          {unit || label} · {days[day]}
        </small>
      </div>
      <div className="water-chart" aria-label={label}>
        {readings.map((n, i) => (
          <button
            key={days[i]}
            aria-pressed={day === i}
            aria-label={`${days[i]}, ${n} ${unit || label}`}
            onClick={() => setDay(i)}
          >
            <span>{n}</span>
            <i style={{ height: `${(n / max) * 68}%` }} />
            <span>{days[i]}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const passages = [
  "An index helps a database find rows without scanning the entire table.",
  "Each insert can take longer because the database also updates the index.",
];
const questions = [
  "Why use an index?",
  "What does it cost?",
  "Who invented it?",
];
function DocumentSearch() {
  const [question, setQuestion] = useState(0);
  return (
    <>
      <div className="sample-source">
        <FileText size={17} /> Database notes · p. 12
      </div>
      <div className="sample-options">
        {questions.map((q, i) => (
          <button
            key={q}
            aria-pressed={question === i}
            onClick={() => setQuestion(i)}
          >
            {q}
          </button>
        ))}
      </div>
      <div className="sample-passage" aria-live="polite">
        {passages.map((p, i) => (
          <span key={p}>{i === question ? <mark>{p}</mark> : p} </span>
        ))}
        {question >= passages.length && (
          <strong>These notes don’t answer that question.</strong>
        )}
      </div>
    </>
  );
}

const slots = [16, 17, 18, 19, 20];
const time = (hour: number) => `${hour}:00`;
function BookingCheck() {
  const [start, setStart] = useState(17);
  const end = start + 2;
  const existing = { start: 18, end: 19 };
  const overlaps = start < existing.end && end > existing.start;
  return (
    <>
      <div className="sample-source">
        <Clock3 size={17} />
        Ground A · Booked from {time(existing.start)} to {time(existing.end)}
      </div>
      <p>Choose a start time for a two-hour game.</p>
      <div className="sample-options">
        {slots.map((hour) => (
          <button
            key={hour}
            onClick={() => setStart(hour)}
            aria-pressed={start === hour}
          >
            {time(hour)}
          </button>
        ))}
      </div>
      <div className="sample-result" aria-live="polite">
        <strong key={start}>
          {time(start)} – {time(end)}
        </strong>
        {overlaps
          ? "Overlaps the existing booking. Try another time."
          : "Available. The two games don’t overlap."}
      </div>
    </>
  );
}

function HabitWeek() {
  const [done, setDone] = useState([true, true, false]);
  // Friday is still in progress, so only a missed Monday or Wednesday can reset today's streak.
  const count = done.reduce((streak, checked, index) => {
    if (checked) return streak + 1;
    return index === done.length - 1 ? streak : 0;
  }, 0);
  return (
    <>
      <div className="sample-source">Workout log · Today is Friday</div>
      <div className="sample-score" aria-live="polite">
        <b key={count}>{count}</b>{" "}
        <small>{count === 1 ? "workout" : "workouts"} in a row</small>
      </div>
      <div className="habit-week">
        {days.map((day, i) => {
          const index = i / 2;
          const scheduled = Number.isInteger(index) && index < done.length;
          return (
            <div key={day}>
              <small>{day}</small>
              {scheduled ? (
                <button
                  aria-label={day + " workout"}
                  aria-pressed={done[index]}
                  onClick={() =>
                    setDone(done.map((v, j) => (index === j ? !v : v)))
                  }
                >
                  {done[index] ? <Check size={17} /> : "+"}
                </button>
              ) : (
                <span aria-label="Rest day">
                  <Minus size={13} />
                </span>
              )}
            </div>
          );
        })}
      </div>
      <p>Check off Friday’s workout. Tuesday and Thursday are rest days.</p>
    </>
  );
}

const examples: Record<string, () => React.JSX.Element> = {
  aquaalert: WaterChart,
  studyassistant: DocumentSearch,
  boxcricket: BookingCheck,
  habitflow: HabitWeek,
};

export default function ProjectExample({ id }: { id: string }) {
  const Example = examples[id];
  if (!Example) return null;
  return (
    <aside className="project-example" aria-label="Interactive example">
      <div className="sample-label">Interactive example · Sample data</div>
      <div className="sample-panel">
        <Example />
      </div>
    </aside>
  );
}
