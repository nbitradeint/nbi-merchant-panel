"use client";

import { Table, TableCell, TableHeader } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Check,
  ChevronDown,
  ExternalLink,
  IndentDecrease,
  IndentIncrease,
  Link2,
  Minus,
  Plus,
  Table as TableIcon,
  Trash2,
  Unlink,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, RichTextEditor as EditorRoot } from "@/components/editor";
import { FontSize } from "@/components/editor/font-size";
import { Indent } from "@/components/editor/indent";
import { ResizableTableRow, TableLimits } from "@/components/editor/table-limits";
import { ImagePlaceholder } from "@/components/editor/extensions/image-placeholder";
import { ImagePlaceholderToolbar } from "@/components/editor/extensions/image-placeholder/toolbar";
import { PasteCleanup } from "@/components/editor/extensions/paste-cleanup";
import "@/components/editor/extensions/image-placeholder/style.css";
import "@/components/editor/extensions/ui/style.css";
import { cn } from "@/lib/cn";

type Props = {
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

const MAX_ROWS = 8;
const MAX_COLS = 10;
const MAX_CELL_CHARS = 150;
const MAX_CELL_LINES = 4;

const DEFAULT_FONT_SIZE = 14;
const MIN_FONT_SIZE = 10;
const MAX_FONT_SIZE = 36;

type TextStyleOption = {
  id: string;
  label: string;
  previewClass: string;
  isActive: (ed: Editor) => boolean;
  apply: (ed: Editor) => void;
};

const TEXT_STYLES: TextStyleOption[] = [
  {
    id: "normal",
    label: "Normal text",
    previewClass: "text-sm font-normal text-ink",
    isActive: (ed) =>
      !ed.isActive("heading") &&
      ed.getAttributes("textStyle").fontSize !== "26px" &&
      ed.getAttributes("textStyle").fontSize !== "18px",
    apply: (ed) => ed.chain().focus().setParagraph().unsetFontSize().run(),
  },
  {
    id: "title",
    label: "Title",
    previewClass: "text-xl font-bold text-ink",
    isActive: (ed) => ed.getAttributes("textStyle").fontSize === "26px",
    apply: (ed) => ed.chain().focus().setParagraph().setFontSize("26px").run(),
  },
  {
    id: "subtitle",
    label: "Subtitle",
    previewClass: "text-base font-medium text-muted",
    isActive: (ed) => ed.getAttributes("textStyle").fontSize === "18px",
    apply: (ed) => ed.chain().focus().setParagraph().setFontSize("18px").run(),
  },
  {
    id: "h1",
    label: "Heading 1",
    previewClass: "text-lg font-bold text-ink",
    isActive: (ed) => ed.isActive("heading", { level: 1 }),
    apply: (ed) => ed.chain().focus().unsetFontSize().setHeading({ level: 1 }).run(),
  },
  {
    id: "h2",
    label: "Heading 2",
    previewClass: "text-base font-semibold text-ink",
    isActive: (ed) => ed.isActive("heading", { level: 2 }),
    apply: (ed) => ed.chain().focus().unsetFontSize().setHeading({ level: 2 }).run(),
  },
  {
    id: "h3",
    label: "Heading 3",
    previewClass: "text-sm font-semibold text-muted",
    isActive: (ed) => ed.isActive("heading", { level: 3 }),
    apply: (ed) => ed.chain().focus().unsetFontSize().setHeading({ level: 3 }).run(),
  },
];

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function RichTextEditor({
  label,
  value,
  onChange,
  error,
  disabled = false,
}: Props) {
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const [alignMenuOpen, setAlignMenuOpen] = useState(false);
  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const [hoverSize, setHoverSize] = useState({ rows: 3, cols: 3 });

  // Track table presence & dimensions reliably across selection/transaction updates
  const [tableState, setTableState] = useState({ inTable: false, rows: 0, cols: 0 });
  const [, setTick] = useState(0);

  const linkRef = useRef<HTMLDivElement>(null);

  const syncEditorState = useCallback((ed: Editor) => {
    setTick((t) => (t + 1) % 10000);
    const { $from } = ed.state.selection;
    let found = false;
    for (let d = $from.depth; d > 0; d--) {
      const node = $from.node(d);
      if (node.type.name === "table") {
        setTableState({
          inTable: true,
          rows: node.childCount,
          cols: node.firstChild?.childCount ?? 0,
        });
        found = true;
        break;
      }
    }
    if (!found) {
      setTableState({ inTable: false, rows: 0, cols: 0 });
    }
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
      }),
      Underline,
      TextStyle,
      FontSize,
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Indent,
      ImagePlaceholder,
      PasteCleanup,
      Table.configure({
        resizable: true,
        cellMinWidth: 85,
      }),
      ResizableTableRow,
      TableHeader,
      TableCell,
      TableLimits.configure({
        maxRows: MAX_ROWS,
        maxCols: MAX_COLS,
        maxCellChars: MAX_CELL_CHARS,
        maxCellLines: MAX_CELL_LINES,
        allowListsInTable: false,
      }),
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
      syncEditorState(ed);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      syncEditorState(ed);
    },
    onTransaction: ({ editor: ed }) => {
      syncEditorState(ed);
    },
    editorProps: {
      attributes: {
        class: cn(
          "min-h-[180px] max-h-[360px] overflow-auto px-3 py-2.5 text-sm text-ink outline-none",
          "[&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold",
          "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5",
          "[&_a]:text-emerald-700 [&_a]:underline [&_a]:cursor-pointer",
          // Plain white table: starts compact and expands as you write
          "[&_table]:my-2 [&_table]:!w-auto [&_table]:!table-auto [&_table]:border-collapse [&_table]:!bg-white [&_table]:text-sm",
          "[&_th]:relative [&_th]:min-w-[85px] [&_th]:max-w-[320px] [&_th]:h-[38px] [&_th]:border [&_th]:border-slate-300 [&_th]:!bg-white [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-normal [&_th]:align-top [&_th]:break-words",
          "[&_td]:relative [&_td]:min-w-[85px] [&_td]:max-w-[320px] [&_td]:h-[38px] [&_td]:border [&_td]:border-slate-300 [&_td]:!bg-white [&_td]:px-2.5 [&_td]:py-1.5 [&_td]:align-top [&_td]:break-words",
          // Column resize handle
          "[&_.column-resize-handle]:absolute [&_.column-resize-handle]:top-0 [&_.column-resize-handle]:right-[-2px] [&_.column-resize-handle]:bottom-0 [&_.column-resize-handle]:w-1 [&_.column-resize-handle]:cursor-col-resize [&_.column-resize-handle]:bg-emerald-500/70"
        ),
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  // Close Link popover on outside click
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (linkRef.current && !linkRef.current.contains(e.target as Node)) {
        setLinkMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  if (!editor) {
    return <div className="h-[220px] animate-pulse rounded-lg border border-line bg-surface" />;
  }

  const { inTable, rows: currentRows, cols: currentCols } = tableState;
  const canAddRow = currentRows < MAX_ROWS;
  const canAddCol = currentCols < MAX_COLS;

  // Current font size number
  const rawFontSize = editor.getAttributes("textStyle").fontSize as string | undefined;
  const currentFontSize = rawFontSize ? parseInt(rawFontSize, 10) || DEFAULT_FONT_SIZE : DEFAULT_FONT_SIZE;

  const changeFontSize = (delta: number) => {
    const next = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, currentFontSize + delta));
    editor.chain().focus().setFontSize(`${next}px`).run();
  };

  // Active text style
  const activeStyle = TEXT_STYLES.find((s) => s.isActive(editor)) ?? TEXT_STYLES[0];

  // Active alignment
  const activeAlign: "left" | "center" | "right" | "justify" = editor.isActive({ textAlign: "center" })
    ? "center"
    : editor.isActive({ textAlign: "right" })
    ? "right"
    : editor.isActive({ textAlign: "justify" })
    ? "justify"
    : "left";

  const ActiveAlignIcon =
    activeAlign === "center"
      ? AlignCenter
      : activeAlign === "right"
      ? AlignRight
      : activeAlign === "justify"
      ? AlignJustify
      : AlignLeft;

  const isLinkActive = editor.isActive("link");

  const openLinkPopover = () => {
    const existingHref = (editor.getAttributes("link").href as string | undefined) ?? "";
    setLinkUrl(existingHref);
    setLinkMenuOpen((prev) => !prev);
  };

  const applyLink = () => {
    const normalized = normalizeUrl(linkUrl);
    if (!normalized) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkMenuOpen(false);
      return;
    }

    if (editor.state.selection.empty && !isLinkActive) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "text",
          text: linkUrl.trim(),
          marks: [{ type: "link", attrs: { href: normalized } }],
        })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
    }
    setLinkMenuOpen(false);
  };

  const toolBtn = (active: boolean) =>
    cn(
      "cursor-pointer rounded p-1.5 transition-colors",
      active ? "bg-emerald-100 text-emerald-700" : "text-muted hover:bg-hover hover:text-ink"
    );

  return (
    <div className="w-full space-y-1.5">
      {label && <span className="block text-sm font-medium text-ink">{label}</span>}

      <div
        className={cn(
          "overflow-visible rounded-lg border bg-surface transition-colors",
          error
            ? "border-red-600"
            : "border-line focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        <EditorRoot editor={editor} variant="compact">
          <EditorRoot.Toolbar className="flex flex-wrap items-center gap-1 border-b border-line bg-canvas px-2 py-1.5">
            {/* Image 2: Style Hover Dropdown (Normal text, Title, Subtitle, Heading 1-3) */}
            {!inTable && (
              <div
                className="relative"
                onMouseEnter={() => !disabled && setStyleMenuOpen(true)}
                onMouseLeave={() => setStyleMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setStyleMenuOpen((prev) => !prev)}
                  className="flex h-7 cursor-pointer items-center gap-1.5 rounded border border-line bg-surface px-2 text-xs font-medium text-ink hover:bg-hover"
                >
                  <span className="max-w-[92px] truncate">{activeStyle.label}</span>
                  <ChevronDown size={13} className="text-muted" />
                </button>

                {styleMenuOpen && (
                  <div className="absolute left-0 top-full z-50 w-48 pt-1">
                    <div className="overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl ring-1 ring-black/5">
                      {TEXT_STYLES.map((style) => {
                        const selected = style.id === activeStyle.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => {
                              style.apply(editor);
                              setStyleMenuOpen(false);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 border-b border-line/50 px-3 py-2 text-left last:border-b-0 hover:bg-slate-50"
                          >
                            <span className="w-4 shrink-0 text-emerald-600">
                              {selected && <Check size={14} />}
                            </span>
                            <span className={style.previewClass}>{style.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Image 1: Font Size Decrease / Increase (- [ 14 ] +) */}
            <div className="flex items-center gap-0.5 px-0.5">
              <button
                type="button"
                title="Decrease font size"
                disabled={currentFontSize <= MIN_FONT_SIZE}
                onClick={() => changeFontSize(-1)}
                className="cursor-pointer rounded p-1 text-ink hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={13} />
              </button>
              <span className="flex h-6 min-w-[28px] items-center justify-center rounded border border-line bg-white px-1.5 text-xs font-medium text-ink">
                {currentFontSize}
              </span>
              <button
                type="button"
                title="Increase font size"
                disabled={currentFontSize >= MAX_FONT_SIZE}
                onClick={() => changeFontSize(1)}
                className="cursor-pointer rounded p-1 text-ink hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={13} />
              </button>
            </div>

            <span className="mx-0.5 h-4 w-px bg-line" />

            {/* Bold, Italic, Underline */}
            <EditorRoot.ControlsGroup>
              <EditorRoot.Bold />
              <EditorRoot.Italic />
              <EditorRoot.Underline />
            </EditorRoot.ControlsGroup>

            {/* Lists (outside tables) */}
            {!inTable && (
              <EditorRoot.ControlsGroup>
                <EditorRoot.BulletList />
                <EditorRoot.OrderedList />
              </EditorRoot.ControlsGroup>
            )}

            {/* Image 4: Single Align Button with Hover Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => !disabled && setAlignMenuOpen(true)}
              onMouseLeave={() => setAlignMenuOpen(false)}
            >
              <button
                type="button"
                title="Text Alignment"
                onClick={() => setAlignMenuOpen((prev) => !prev)}
                className={cn(
                  "flex cursor-pointer items-center gap-0.5 rounded px-1.5 py-1.5 text-ink hover:bg-hover",
                  alignMenuOpen && "bg-hover"
                )}
              >
                <ActiveAlignIcon size={15} />
                <ChevronDown size={12} className="text-muted" />
              </button>

              {alignMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-max pt-1">
                  <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1.5 shadow-xl ring-1 ring-black/5">
                    {(
                      [
                        { value: "left", label: "Align Left", Icon: AlignLeft },
                        { value: "center", label: "Align Center", Icon: AlignCenter },
                        { value: "right", label: "Align Right", Icon: AlignRight },
                        { value: "justify", label: "Justify", Icon: AlignJustify },
                      ] as const
                    ).map(({ value: val, label: tip, Icon }) => (
                      <button
                        key={val}
                        type="button"
                        title={tip}
                        onClick={() => {
                          editor.chain().focus().setTextAlign(val).run();
                          setAlignMenuOpen(false);
                        }}
                        className={toolBtn(activeAlign === val)}
                      >
                        <Icon size={15} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Indent / Outdent (outside tables) */}
            {!inTable && (
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  title="Decrease Indent (Shift+Tab)"
                  onClick={() => editor.chain().focus().decreaseIndent().run()}
                  className={toolBtn(false)}
                >
                  <IndentDecrease size={15} />
                </button>
                <button
                  type="button"
                  title="Increase Indent (Tab)"
                  onClick={() => editor.chain().focus().increaseIndent().run()}
                  className={toolBtn(false)}
                >
                  <IndentIncrease size={15} />
                </button>
              </div>
            )}

            {/* Image 3: Single Link / Unlink Button with Solid White Popover */}
            <div ref={linkRef} className="relative">
              <button
                type="button"
                title={isLinkActive ? "Edit or Remove Link" : "Insert Link"}
                onClick={openLinkPopover}
                className={toolBtn(isLinkActive || linkMenuOpen)}
              >
                <Link2 size={15} />
              </button>

              {linkMenuOpen && (
                <div className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-xl border border-line bg-white p-2.5 shadow-xl ring-1 ring-black/10">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyLink();
                        }
                      }}
                      placeholder="https://example.com"
                      className="h-8 w-full rounded-lg border border-line bg-white px-2.5 text-xs text-ink placeholder:text-muted/70 focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyLink}
                      className="h-8 shrink-0 cursor-pointer rounded-lg bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      Save
                    </button>
                  </div>

                  {isLinkActive && (
                    <div className="mt-2 flex items-center justify-between border-t border-line pt-1.5 text-xs">
                      <a
                        href={normalizeUrl(linkUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                      >
                        Open link <ExternalLink size={11} />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          editor.chain().focus().extendMarkRange("link").unsetLink().run();
                          setLinkMenuOpen(false);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-red-600 hover:bg-red-50"
                      >
                        <Unlink size={12} /> Unlink
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Image Placeholder
            {!inTable && (
              <EditorRoot.ControlsGroup>
                <ImagePlaceholderToolbar />
              </EditorRoot.ControlsGroup>
            )} */}

            {/* Hover-enabled Plain White Table Grid Picker */}
            <div
              className="relative"
              onMouseEnter={() => !disabled && setTableMenuOpen(true)}
              onMouseLeave={() => setTableMenuOpen(false)}
            >
              <button
                type="button"
                title="Insert Table"
                disabled={disabled}
                onClick={() => setTableMenuOpen((prev) => !prev)}
                className={toolBtn(tableMenuOpen || inTable)}
              >
                <TableIcon size={15} />
              </button>

              {tableMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-max pt-1.5">
                  <div className="rounded-xl border border-line bg-white p-3 shadow-xl ring-1 ring-black/5">
                    <div
                      className="grid gap-1"
                      style={{ gridTemplateColumns: `repeat(${MAX_COLS}, 16px)` }}
                    >
                      {Array.from({ length: MAX_ROWS }).map((_, rIdx) =>
                        Array.from({ length: MAX_COLS }).map((__, cIdx) => {
                          const r = rIdx + 1;
                          const c = cIdx + 1;
                          const active = r <= hoverSize.rows && c <= hoverSize.cols;
                          return (
                            <button
                              key={`${r}-${c}`}
                              type="button"
                              aria-label={`Insert ${c} by ${r} table`}
                              onMouseEnter={() => setHoverSize({ rows: r, cols: c })}
                              onClick={() => {
                                editor
                                  .chain()
                                  .focus()
                                  .insertTable({ rows: r, cols: c, withHeaderRow: false })
                                  .run();
                                setTableMenuOpen(false);
                              }}
                              className={cn(
                                "size-4 cursor-pointer rounded-[2px] border transition-colors",
                                active
                                  ? "border-emerald-600 bg-emerald-100"
                                  : "border-line bg-white hover:border-muted"
                              )}
                            />
                          );
                        })
                      )}
                    </div>
                    <p className="mt-2 text-center text-xs font-medium text-muted">
                      {hoverSize.cols} × {hoverSize.rows} (max {MAX_COLS}×{MAX_ROWS})
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Persistent Table Controls (+Row, +Col, Delete Table) */}
            {inTable && (
              <div className="flex items-center gap-1 border-l border-line pl-1.5 text-xs">
                <button
                  type="button"
                  disabled={!canAddRow}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().addRowAfter().run()}
                  className="cursor-pointer rounded px-2 py-1 font-medium text-ink hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  + Row ({currentRows}/{MAX_ROWS})
                </button>
                <button
                  type="button"
                  disabled={!canAddCol}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().addColumnAfter().run()}
                  className="cursor-pointer rounded px-2 py-1 font-medium text-ink hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  + Col ({currentCols}/{MAX_COLS})
                </button>
                <button
                  type="button"
                  title="Delete Table"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editor.chain().focus().deleteTable().run()}
                  className="cursor-pointer rounded p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </EditorRoot.Toolbar>

          <div className="h-px w-full bg-line" />

          <EditorRoot.Content />

          {/* Responsive Bottom-Right Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas px-3 py-1 text-[11px] text-muted">
            <span>{inTable ? `Table: ${currentCols}×${currentRows} cells` : "NBI text editor"}</span>
            <span className="ml-auto">
              Max {MAX_CELL_CHARS} chars · {MAX_CELL_LINES} lines per cell
            </span>
          </div>
        </EditorRoot>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}





// // 1. Reusing It in Any FormWith React Hook Form + Zod (e.g., Merchant bio, Category description, CMS pages):TypeScriptimport { Controller } from "react-hook-form";
// import { RichTextEditor } from "@/components/ui/rich-text-editor";

// <Controller
//   control={control}
//   name="description"
//   render={({ field, fieldState }) => (
//     <RichTextEditor
//       label="Description"
//       value={field.value ?? ""}
//       onChange={field.onChange}
//       error={fieldState.error?.message}
//       disabled={isSubmitting}
//     />
//   )}
// />
// With Standard React State:TypeScriptconst [content, setContent] = useState("");

// <RichTextEditor
//   label="Terms & Conditions"
//   value={content}
//   onChange={setContent}
// />
// // 2. Optional: Make Table Limits Configurable via PropsRight now, MAX_ROWS = 8, MAX_COLS = 10, MAX_CELL_CHARS = 150, and MAX_CELL_LINES = 4 are hardcoded constants inside rich-text-editor.tsx. If you reuse the editor in another module that needs larger tables or longer cells, expose them as optional props with your current values as defaults:   TypeScripttype Props = {
//   label?: string;
//   value: string;
//   onChange: (html: string) => void;
//   placeholder?: string;
//   error?: string;
//   disabled?: boolean;
//   maxRows?: number;
//   maxCols?: number;
//   maxCellChars?: number;
//   maxCellLines?: number;
// };

// export function RichTextEditor({
//   label,
//   value,
//   onChange,
//   error,
//   disabled = false,
//   maxRows = 8,
//   maxCols = 10,
//   maxCellChars = 150,
//   maxCellLines = 4,
// }: Props) {
//   // Pass maxRows, maxCols, maxCellChars, maxCellLines into TableLimits.configure(...)
// // 3. Reusing the Output RendererWhenever you display saved rich-text HTML in a view modal, detail page, or storefront, pair it with StaticRenderer:TypeScriptimport { StaticRenderer } from "@/components/static-renderer";

// <StaticRenderer content={item.description} />
// (Just make sure @/components/editor/style.css remains imported in your root src/app/layout.tsx so every route gets the editor and table styles automatically.)