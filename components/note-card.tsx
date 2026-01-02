"use client";

import { Note } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface NoteCardProps {
  note: Note;
  isSelected: boolean;
  onClick: () => void;
}

export function NoteCard({ note, isSelected, onClick }: NoteCardProps) {
  const preview = note.content.slice(0, 100);
  const hasMore = note.content.length > 100;

  return (
    <Card
      className={`cursor-pointer transition-all hover:border-primary ${
        isSelected ? "border-primary bg-accent" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <h3 className="font-semibold truncate mb-1">
          {note.title || "Sans titre"}
        </h3>
        <p className="text-sm text-muted-foreground mb-2">
          {preview}
          {hasMore && "..."}
        </p>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {note.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {note.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{note.tags.length - 3}
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDistanceToNow(new Date(note.updatedAt), {
              addSuffix: true,
              locale: fr,
            })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
