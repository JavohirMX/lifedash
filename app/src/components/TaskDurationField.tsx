import { useEffect, useRef, useState } from 'react';
import { updateTask } from '../repo';
import { fmtD, parseDuration } from '../duration';

type Props = {
  id: string;
  durationMinutes: number | null | undefined;
  label?: string;
};

export default function TaskDurationField(props: Props) {
  return <DurationField key={props.id} {...props} />;
}

const PRESETS = [
  { mins: 15, label: '15m' },
  { mins: 30, label: '30m' },
  { mins: 45, label: '45m' },
  { mins: 60, label: '1h' },
  { mins: 120, label: '2h' },
];

function DurationField({ id, durationMinutes: savedDur, label = 'Estimated duration' }: Props) {
  const currentVal = savedDur ?? null;
  const [val, setVal] = useState<number | null>(currentVal);
  const [inputValue, setInputValue] = useState<string>(() => (currentVal ? fmtD(currentVal) : ''));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const writing = useRef(false);
  const failed = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!writing.current && !failed.current) {
      setVal(currentVal);
      setInputValue(currentVal ? fmtD(currentVal) : '');
    }
  }, [currentVal]);

  async function save(next: number | null) {
    if (writing.current) return;
    writing.current = true;
    setVal(next);
    setInputValue(next ? fmtD(next) : '');
    setBusy(true);
    setError('');

    try {
      await updateTask(id, { durationMinutes: next });
      failed.current = false;
    } catch {
      failed.current = true;
      if (mounted.current) {
        setError("Duration wasn't saved. Your choice is kept here. Retry to save it.");
      }
    } finally {
      writing.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInputValue(e.target.value);
    setError('');
  }

  function handleInputBlur() {
    const raw = inputValue.trim();
    if (!raw) {
      if (val !== null) void save(null);
      return;
    }
    const parsed = parseDuration(raw);
    if (parsed === null) {
      setError('Enter a duration like 30m, 1h, or 1 to 1440 minutes.');
      return;
    }
    if (parsed !== val) {
      void save(parsed);
    } else {
      setInputValue(fmtD(parsed));
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleInputBlur();
    }
  }

  return (
    <div className="date-field-container duration" aria-busy={busy}>
      <div className="field">
        <div className="date-field-header">
          <span className="field-label">{label}</span>
          {val !== null && (
            <button
              type="button"
              className="preset-chip clear"
              disabled={busy}
              onClick={() => void save(null)}
              aria-label="Clear duration estimate"
            >
              Clear
            </button>
          )}
        </div>

        <div className="date-presets" role="group" aria-label="Quick duration options">
          {PRESETS.map((p) => (
            <button
              key={p.mins}
              type="button"
              className={`preset-chip ${val === p.mins ? 'active' : ''}`}
              disabled={busy}
              onClick={() => void save(p.mins)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          aria-label={label}
          value={inputValue}
          placeholder="e.g. 30m, 1h, 45"
          readOnly={busy}
          aria-disabled={busy}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
        />
      </div>

      {busy && <p className="sub-add-feedback" role="status">Saving duration…</p>}
      {error && (
        <div className="sub-add-feedback">
          <p role="alert">{error}</p>
          <button className="btn-secondary" onClick={() => handleInputBlur()}>
            Retry duration
          </button>
        </div>
      )}
    </div>
  );
}
