import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Pilcrow,
  List,
  ListOrdered,
  Undo2,
  Redo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadEditorImage } from "@/lib/blog-api";

type RichTextEditorProps = {
  /** Initial HTML. Re-applied whenever `resetSignal` changes (e.g. editing a different post). */
  value: string;
  resetSignal?: string | number;
  onChange: (html: string) => void;
  placeholder?: string;
  onError?: (message: string) => void;
};

const STATE_CMDS = ["bold", "italic", "underline", "insertUnorderedList", "insertOrderedList"] as const;

export function RichTextEditor({
  value,
  resetSignal,
  onChange,
  placeholder = "Write the full blog content here...",
  onError,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const [dragover, setDragover] = useState(false);
  const [active, setActive] = useState<Record<string, boolean>>({});

  // Seed the editor's HTML on mount and whenever we switch posts.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      /* not supported everywhere; harmless */
    }
    editor.innerHTML = value || "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const sync = () => {
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const updateStates = () => {
    const next: Record<string, boolean> = {};
    for (const cmd of STATE_CMDS) {
      try {
        next[cmd] = document.queryCommandState(cmd);
      } catch {
        next[cmd] = false;
      }
    }
    setActive(next);
  };

  const run = (action: { cmd?: string; block?: string }) => {
    editorRef.current?.focus();
    if (action.cmd) {
      document.execCommand(action.cmd, false);
    } else if (action.block) {
      document.execCommand("formatBlock", false, action.block);
    }
    sync();
    updateStates();
  };

  useEffect(() => {
    const onSelectionChange = () => {
      if (document.activeElement === editorRef.current) updateStates();
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  // --- Image support: paste or drag-and-drop uploads through the server ---
  const insertImage = (url: string) => {
    editorRef.current?.focus();
    document.execCommand("insertImage", false, url);
    sync();
  };

  const handleImageFiles = (files: FileList | File[]) => {
    Array.from(files).forEach((file) => {
      if (!file.type || file.type.indexOf("image/") !== 0) return;
      uploadEditorImage(file)
        .then(insertImage)
        .catch((err: unknown) => onError?.(err instanceof Error ? err.message : "Image upload failed."));
    });
  };

  const toolbarButton = (
    key: string,
    title: string,
    onClick: () => void,
    icon: React.ReactNode,
    isActive = false,
  ) => (
    <button
      key={key}
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm transition-colors",
        "border-border bg-background text-foreground hover:border-primary/50 hover:text-primary",
        isActive && "border-primary bg-accent text-primary",
      )}
    >
      {icon}
    </button>
  );

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-muted/40 transition-colors",
        focused && "border-primary ring-4 ring-primary/15",
        dragover && "border-primary",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-2.5">
        <div className="inline-flex gap-1.5">
          {toolbarButton("bold", "Bold", () => run({ cmd: "bold" }), <Bold className="h-4 w-4" />, active.bold)}
          {toolbarButton("italic", "Italic", () => run({ cmd: "italic" }), <Italic className="h-4 w-4" />, active.italic)}
          {toolbarButton("underline", "Underline", () => run({ cmd: "underline" }), <Underline className="h-4 w-4" />, active.underline)}
        </div>
        <div className="inline-flex gap-1.5">
          {toolbarButton("h1", "Heading 1", () => run({ block: "H1" }), <Heading1 className="h-4 w-4" />)}
          {toolbarButton("h2", "Heading 2", () => run({ block: "H2" }), <Heading2 className="h-4 w-4" />)}
          {toolbarButton("p", "Paragraph", () => run({ block: "P" }), <Pilcrow className="h-4 w-4" />)}
        </div>
        <div className="inline-flex gap-1.5">
          {toolbarButton("ul", "Bullet list", () => run({ cmd: "insertUnorderedList" }), <List className="h-4 w-4" />, active.insertUnorderedList)}
          {toolbarButton("ol", "Numbered list", () => run({ cmd: "insertOrderedList" }), <ListOrdered className="h-4 w-4" />, active.insertOrderedList)}
        </div>
        <div className="inline-flex gap-1.5">
          {toolbarButton("undo", "Undo", () => run({ cmd: "undo" }), <Undo2 className="h-4 w-4" />)}
          {toolbarButton("redo", "Redo", () => run({ cmd: "redo" }), <Redo2 className="h-4 w-4" />)}
        </div>
        <select
          aria-label="Text style"
          className="ml-auto h-8 rounded-md border border-border bg-background px-2 text-sm text-foreground"
          value=""
          onChange={(e) => {
            if (e.target.value) run({ block: e.target.value });
            e.target.value = "";
          }}
        >
          <option value="">Normal</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
        </select>
      </div>

      <div
        ref={editorRef}
        id="content-editor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        className="prose prose-sm dark:prose-invert max-w-none min-h-[260px] overflow-y-auto px-4 py-4 leading-7 outline-none"
        onInput={sync}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPaste={(event) => {
          const items = event.clipboardData?.items;
          if (!items) return;
          const images = Array.from(items).filter((item) => item.type?.indexOf("image/") === 0);
          if (images.length) {
            event.preventDefault();
            images.forEach((item) => {
              const file = item.getAsFile();
              if (file) handleImageFiles([file]);
            });
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragover(true);
        }}
        onDragLeave={() => setDragover(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragover(false);
          if (event.dataTransfer?.files?.length) handleImageFiles(event.dataTransfer.files);
        }}
      />
    </div>
  );
}
