import { useEffect, useRef, useState } from "react";
import { Check, Pencil, Trash2, X, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Todo } from "@/hooks/useTodos";

interface Props {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDragEnd: () => void;
  isDragging: boolean;
}

export function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commit = () => {
    if (draft.trim()) onEdit(todo.id, draft);
    else setDraft(todo.text);
    setEditing(false);
  };

  return (
    <li
      draggable={!editing}
      onDragStart={() => onDragStart(todo.id)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(todo.id);
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "group glass rounded-2xl p-4 flex items-center gap-3 animate-slide-in transition-all duration-300",
        "hover:shadow-[0_12px_40px_-12px_hsl(var(--primary)/0.35)] hover:-translate-y-0.5",
        isDragging && "opacity-40 scale-95",
      )}
    >
      <GripVertical className="w-4 h-4 text-muted-foreground/50 cursor-grab active:cursor-grabbing shrink-0" />

      {/* Custom checkbox */}
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? "Mark as pending" : "Mark as completed"}
        className={cn(
          "shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300",
          todo.completed
            ? "gradient-primary border-transparent animate-pop"
            : "border-primary/40 hover:border-primary hover:scale-110",
        )}
      >
        {todo.completed && <Check className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={3} />}
      </button>

      {/* Text or edit input */}
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(todo.text);
              setEditing(false);
            }
          }}
          className="flex-1 bg-transparent border-b border-primary/40 outline-none text-foreground py-0.5"
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          className={cn(
            "flex-1 transition-all duration-300 break-words",
            todo.completed && "line-through text-muted-foreground",
          )}
        >
          {todo.text}
        </span>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
        {editing ? (
          <button
            onClick={commit}
            className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"
            aria-label="Save"
          >
            <Check className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors hover:scale-110"
            aria-label="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={() => onDelete(todo.id)}
          className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors hover:scale-110"
          aria-label="Delete"
        >
          {editing ? <X className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
        </button>
      </div>
    </li>
  );
}
