"use client";

import { Note } from "@/lib/types";
import { NoteCard } from "@/components/note-card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NoteListProps {
  notes: Note[];
  selectedNoteId: string | null;
  onNoteSelect: (noteId: string) => void;
}

export function NoteList({
  notes,
  selectedNoteId,
  onNoteSelect,
}: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="flex items-center justify-center h-[400px] text-center p-6">
        <p className="text-muted-foreground">
          Aucune note trouvée.
          <br />
          Créez votre première note pour commencer.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-200px)]">
      <div className="space-y-2 pr-4">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            isSelected={selectedNoteId === note.id}
            onClick={() => onNoteSelect(note.id)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
