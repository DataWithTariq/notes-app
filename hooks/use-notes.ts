"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Note, NotesStore } from "@/lib/types";

const STORAGE_KEY = "notes-app-v1";
const STORE_VERSION = "1.0";
const AUTOSAVE_DELAY = 500; // ms

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function loadNotesFromStorage(): Note[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const data: NotesStore = JSON.parse(stored);
    return data.notes || [];
  } catch (error) {
    console.error("Failed to load notes from localStorage:", error);
    return [];
  }
}

function saveNotesToStorage(notes: Note[]): void {
  if (typeof window === "undefined") return;

  try {
    const data: NotesStore = {
      notes,
      version: STORE_VERSION,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save notes to localStorage:", error);
  }
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load notes on mount
  useEffect(() => {
    const loadedNotes = loadNotesFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNotes(loadedNotes);
    setIsLoading(false);
  }, []);

  // Debounced save to localStorage
  const debouncedSave = useCallback((notesToSave: Note[]) => {
    setIsSaving(true);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveNotesToStorage(notesToSave);
      setIsSaving(false);
      saveTimeoutRef.current = null;
    }, AUTOSAVE_DELAY);
  }, []);

  // Create a new note
  const createNote = useCallback(() => {
    const newNote: Note = {
      id: generateId(),
      title: "",
      content: "",
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setNotes((prevNotes) => {
      const updatedNotes = [newNote, ...prevNotes];
      debouncedSave(updatedNotes);
      return updatedNotes;
    });

    return newNote;
  }, [debouncedSave]);

  // Update an existing note
  const updateNote = useCallback(
    (id: string, updates: Partial<Omit<Note, "id" | "createdAt">>) => {
      setNotes((prevNotes) => {
        const updatedNotes = prevNotes.map((note) =>
          note.id === id
            ? { ...note, ...updates, updatedAt: new Date().toISOString() }
            : note
        );
        debouncedSave(updatedNotes);
        return updatedNotes;
      });
    },
    [debouncedSave]
  );

  // Delete a note
  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prevNotes) => {
        const updatedNotes = prevNotes.filter((note) => note.id !== id);
        debouncedSave(updatedNotes);
        return updatedNotes;
      });
    },
    [debouncedSave]
  );

  // Search notes (case-insensitive, searches title, content, and tags)
  const searchNotes = useCallback(
    (query: string): Note[] => {
      if (!query.trim()) {
        return notes;
      }

      const lowerQuery = query.toLowerCase();
      return notes.filter(
        (note) =>
          note.title.toLowerCase().includes(lowerQuery) ||
          note.content.toLowerCase().includes(lowerQuery) ||
          note.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
      );
    },
    [notes]
  );

  // Get sorted notes (by updatedAt, most recent first)
  const getSortedNotes = useCallback((): Note[] => {
    return [...notes].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [notes]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    notes: getSortedNotes(),
    isLoading,
    isSaving,
    createNote,
    updateNote,
    deleteNote,
    searchNotes,
  };
}
