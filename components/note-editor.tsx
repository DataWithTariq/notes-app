"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Note } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Check, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface NoteEditorProps {
  note: Note | null;
  onUpdate: (noteId: string, updates: Partial<Note>) => void;
  onDelete: (noteId: string) => void;
  isSaving: boolean;
}

const DEBOUNCE_DELAY = 500; // ms

export function NoteEditor({
  note,
  onUpdate,
  onDelete,
  isSaving,
}: NoteEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Update local state when note changes
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTagsInput(note.tags.join(", "));
      setHasUnsavedChanges(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id]); // Only reset when note ID changes

  // Debounced update function
  const debouncedUpdate = useCallback(
    (updates: Partial<Note>) => {
      if (!note) return;

      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      setHasUnsavedChanges(true);

      updateTimeoutRef.current = setTimeout(() => {
        onUpdate(note.id, updates);
        setHasUnsavedChanges(false);
      }, DEBOUNCE_DELAY);
    },
    [note, onUpdate]
  );

  // Handle title change
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    debouncedUpdate({ title: newTitle });
  };

  // Handle content change
  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    debouncedUpdate({ content: newContent });
  };

  // Handle tags change
  const handleTagsChange = (newTagsInput: string) => {
    setTagsInput(newTagsInput);
    const tags = newTagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
    debouncedUpdate({ tags });
  };

  // Handle delete
  const handleDelete = () => {
    if (note) {
      onDelete(note.id);
    }
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // Auto-focus title on new note
  useEffect(() => {
    if (note && !note.title && !note.content && titleInputRef.current) {
      titleInputRef.current.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id]);

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full text-center p-8">
        <div className="max-w-md">
          <p className="text-lg text-muted-foreground">
            Sélectionnez une note ou créez-en une nouvelle pour commencer.
          </p>
        </div>
      </div>
    );
  }

  const parsedTags = tagsInput
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-4 p-6 overflow-y-auto">
        {/* Title */}
        <div>
          <Input
            ref={titleInputRef}
            placeholder="Titre de la note"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="text-2xl font-bold border-0 focus-visible:ring-0 px-0"
          />
        </div>

        {/* Tags */}
        <div>
          <Input
            placeholder="Tags (séparés par des virgules)"
            value={tagsInput}
            onChange={(e) => handleTagsChange(e.target.value)}
            className="border-0 focus-visible:ring-0 px-0"
          />
          {parsedTags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {parsedTags.map((tag, index) => (
                <Badge key={`${tag}-${index}`} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1">
          <Textarea
            placeholder="Commencez à écrire..."
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            className="min-h-[400px] border-0 focus-visible:ring-0 px-0 resize-none"
          />
        </div>
      </div>

      {/* Footer with save status and delete button */}
      <div className="border-t p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          {hasUnsavedChanges || isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">Sauvegarde...</span>
            </>
          ) : (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Sauvegardé</span>
            </>
          )}
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer cette note?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. La note sera définitivement
                supprimée.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
