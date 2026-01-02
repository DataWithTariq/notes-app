"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useNotes } from "@/hooks/use-notes";
import { SearchBar } from "@/components/search-bar";
import { NoteList } from "@/components/note-list";
import { NoteEditor } from "@/components/note-editor";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, Menu, X } from "lucide-react";

export default function Home() {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    notes,
    isLoading,
    isSaving,
    createNote,
    updateNote,
    deleteNote,
    searchNotes,
  } = useNotes();

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Filter notes based on search query
  const filteredNotes = useMemo(() => {
    return searchNotes(searchQuery);
  }, [searchQuery, searchNotes]);

  // Get selected note
  const selectedNote = useMemo(() => {
    return notes.find((note) => note.id === selectedNoteId) || null;
  }, [notes, selectedNoteId]);

  // Handle new note creation
  const handleCreateNote = () => {
    const newNote = createNote();
    setSelectedNoteId(newNote.id);
    // Close sidebar on mobile after creating note
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Handle note selection
  const handleNoteSelect = (noteId: string) => {
    setSelectedNoteId(noteId);
    // Close sidebar on mobile after selecting note
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Handle note deletion
  const handleNoteDelete = (noteId: string) => {
    deleteNote(noteId);
    // If we deleted the selected note, clear selection
    if (selectedNoteId === noteId) {
      setSelectedNoteId(null);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+N or Cmd+N: Create new note
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        handleCreateNote();
      }

      // Ctrl+K or Cmd+K: Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        // Open sidebar on mobile if closed
        if (window.innerWidth < 768) {
          setIsSidebarOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </Button>

      {/* Sidebar */}
      <aside
        className={`
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          fixed md:static
          inset-y-0 left-0
          z-40
          w-full md:w-[380px]
          bg-background
          border-r
          transition-transform duration-200
          ease-in-out
          flex flex-col
        `}
      >
        {/* Sidebar Header */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Notes</h1>
            <Button onClick={handleCreateNote} size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Nouvelle note
            </Button>
          </div>
          <SearchBar
            ref={searchInputRef}
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>

        <Separator />

        {/* Notes List */}
        <div className="flex-1 overflow-hidden p-6">
          <NoteList
            notes={filteredNotes}
            selectedNoteId={selectedNoteId}
            onNoteSelect={handleNoteSelect}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <NoteEditor
          note={selectedNote}
          onUpdate={updateNote}
          onDelete={handleNoteDelete}
          isSaving={isSaving}
        />
      </main>

      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
