import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus } from 'lucide-react';
import TaskRow from './TaskRow';
import type { Task } from '../types';
import { db, INBOX_ID } from '../db';
import { subtasksOf } from '../logic';
import { addTask } from '../repo';
import { parseNatural } from '../natural';

const MIME = 'application/x-lifedash-task';
const LONG_PRESS_MS = 450;
const MOVE_CANCEL_PX = 12;

function InlineSubtaskAdd({ parentTask, depth }: { parentTask: Task; depth: number }) {
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    try {
      const p = parseNatural(trimmed);
      await addTask({
        title: p.title || trimmed,
        projectId: parentTask.projectId || INBOX_ID,
        parentId: parentTask.id,
        dueDate: p.dueDate ?? parentTask.dueDate,
        dueTime: p.dueTime ?? null,
        durationMinutes: p.durationMinutes ?? null,
        recurrence: p.recurrence ?? null,
        priority: p.priority || 0,
      });
      setTitle('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="task-inline-subtask-add"
      style={{ paddingLeft: `${14 + depth * 24}px` }}
    >
      {!isOpen ? (
        <button
          type="button"
          className="btn-ghost mini inline-subtask-trigger"
          onClick={() => setIsOpen(true)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: 12, padding: '3px 8px' }}
        >
          <Plus size={13} aria-hidden="true" />
          <span>Add subtask…</span>
        </button>
      ) : (
        <form className="task-inline-subtask-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Subtask title (e.g. Call client tomorrow at 2pm 30m p1)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setIsOpen(false);
                setTitle('');
              }
            }}
          />
          <button type="submit" className="btn-primary mini" disabled={busy || !title.trim()}>
            Add
          </button>
          <button
            type="button"
            className="btn-secondary mini"
            onClick={() => {
              setIsOpen(false);
              setTitle('');
            }}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

// A task list with optional drag-to-reorder (HTML5 on desktop, long-press
// on touch). onReorder receives the dragged task id, the drop-target row id
// and whether it lands after it.
export default function TaskList(props: {
  tasks: Task[];
  allTasks: Task[];
  showDate?: boolean;
  projectLabelFor?: (t: Task) => string | undefined;
  onOpen: (id: string) => void;
  onTag?: (tag: string) => void;
  onReorder?: (dragId: string, targetId: string, after: boolean) => void | Promise<void>;
}) {
  const liveTasks = useLiveQuery(() => db.tasks.toArray(), []);
  const allTasks = liveTasks ?? props.allTasks ?? [];
  const taskMap = new Map(allTasks.map((t) => [t.id, t]));

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null);
  const [touchDrag, setTouchDrag] = useState<{ id: string; startY: number; dy: number } | null>(null);
  const press = useRef<{ id: string; y: number; timer: number } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dnd = !!props.onReorder && !busy;

  async function reorder(dragId: string, targetId: string, after: boolean) {
    if (writing.current || !props.onReorder) return;
    writing.current = true; setBusy(true); setError('');
    try { await props.onReorder(dragId, targetId, after); }
    catch { setError("Couldn't save the task order. Check the current order, then drag the task again."); }
    finally { writing.current = false; setBusy(false); }
  }

  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  };

  const targetAt = (x: number, y: number): { id: string; after: boolean } | null => {
    const el = document.elementFromPoint(x, y)?.closest('[data-task-id]');
    if (!el || !listRef.current?.contains(el)) return null;
    const id = (el as HTMLElement).dataset.taskId!;
    if (id === touchDrag?.id) return null;
    const r = el.getBoundingClientRect();
    return { id, after: y > r.top + r.height / 2 };
  };

  // While a touch drag is active the finger may be over a different row, so
  // move/up/cancel live on the list container; only the press starts per-row.
  const rowTouchProps = (t: Task) =>
    dnd
      ? {
          onPointerDown: (e: React.PointerEvent) => {
            if (e.pointerType !== 'touch') return;
            cancelPress();
            const y = e.clientY;
            press.current = {
              id: t.id,
              y,
              timer: window.setTimeout(() => {
                setTouchDrag({ id: t.id, startY: y, dy: 0 });
                press.current = null;
              }, LONG_PRESS_MS),
            };
          },
          onPointerMove: (e: React.PointerEvent) => {
            if (e.pointerType !== 'touch') return;
            if (press.current && Math.abs(e.clientY - press.current.y) > MOVE_CANCEL_PX) cancelPress();
          },
          onPointerUp: cancelPress,
          onPointerCancel: cancelPress,
        }
      : {};

  const listTouchProps = !dnd
    ? {}
    : {
        onPointerMove: (e: React.PointerEvent) => {
          if (e.pointerType !== 'touch' || !touchDrag) return;
          setTouchDrag({ ...touchDrag, dy: e.clientY - touchDrag.startY });
          setOver(targetAt(e.clientX, e.clientY));
        },
        onPointerUp: (e: React.PointerEvent) => {
          if (e.pointerType !== 'touch' || !touchDrag) return;
          const target = over ?? targetAt(e.clientX, e.clientY);
          const dragId = touchDrag.id;
          setTouchDrag(null);
          setOver(null);
          cancelPress();
          if (target) void reorder(dragId, target.id, target.after);
        },
        onPointerCancel: () => {
          cancelPress();
          setTouchDrag(null);
          setOver(null);
        },
      };

  function renderSubtree(parent: Task, depth: number, seen: Set<string> = new Set()) {
    // A parent loop (bad data merged from another device) would otherwise
    // recurse forever and blank the whole list.
    const subs = subtasksOf(allTasks, parent.id).filter((s) => !seen.has(s.id));
    return (
      <div className="task-subtasks-tree" key={`subs-${parent.id}`}>
        {subs.map((s) => {
          const liveSub = taskMap.get(s.id) ?? s;
          const isExp = expandedIds.has(liveSub.id);
          return (
            <div key={liveSub.id} className="task-subtask-item">
              <TaskRow
                task={liveSub}
                allTasks={allTasks}
                showDate={props.showDate}
                projectLabel={props.projectLabelFor?.(liveSub)}
                onOpen={props.onOpen}
                onTag={props.onTag}
                isSubtask
                depth={depth}
                isExpanded={isExp}
                onToggleExpand={toggleExpand}
              />
              {isExp && renderSubtree(liveSub, depth + 1, new Set([...seen, liveSub.id]))}
            </div>
          );
        })}
        <InlineSubtaskAdd parentTask={parent} depth={depth} />
      </div>
    );
  }

  return (
    <div className="task-list" aria-busy={busy} ref={listRef} onDragEnd={() => setOver(null)} style={touchDrag ? { touchAction: 'none' } : undefined} {...listTouchProps}>
      {error && <p role="alert" className="task-feedback">{error}</p>}
      {props.tasks.map((t) => {
        const liveTask = taskMap.get(t.id) ?? t;
        const isExp = expandedIds.has(liveTask.id);
        return (
          <div
            key={liveTask.id}
            data-task-id={liveTask.id}
            draggable={dnd}
            className={[
              over?.id === liveTask.id ? (over.after ? 'drop-after' : 'drop-before') : '',
              touchDrag?.id === liveTask.id ? 'touch-dragging' : '',
            ].join(' ').trim()}
            style={touchDrag?.id === liveTask.id ? { transform: `translateY(${touchDrag.dy}px)` } : undefined}
            onContextMenu={(e) => {
              if (touchDrag) e.preventDefault();
            }}
            {...rowTouchProps(liveTask)}
            onDragStart={
              dnd
                ? (e) => {
                    e.dataTransfer.setData(MIME, liveTask.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }
                : undefined
            }
            onDragOver={
              dnd
                ? (e) => {
                    if (!e.dataTransfer.types.includes(MIME)) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    const r = e.currentTarget.getBoundingClientRect();
                    setOver({ id: liveTask.id, after: e.clientY > r.top + r.height / 2 });
                  }
                : undefined
            }
            onDrop={
              dnd
                ? (e) => {
                    const id = e.dataTransfer.getData(MIME);
                    if (!id) return;
                    e.preventDefault();
                    const after = over?.id === liveTask.id ? over.after : false;
                    setOver(null);
                    void reorder(id, liveTask.id, after);
                  }
                : undefined
            }
          >
            <TaskRow
              task={liveTask}
              allTasks={allTasks}
              showDate={props.showDate}
              projectLabel={props.projectLabelFor?.(liveTask)}
              onOpen={props.onOpen}
              onTag={props.onTag}
              isExpanded={isExp}
              onToggleExpand={toggleExpand}
            />
            {isExp && renderSubtree(liveTask, 1)}
          </div>
        );
      })}
    </div>
  );
}

export const TASK_DRAG_MIME = MIME;
