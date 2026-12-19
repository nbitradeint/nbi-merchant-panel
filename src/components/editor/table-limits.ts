import { Extension } from "@tiptap/core";
import { TableRow } from "@tiptap/extension-table";
import { Plugin, PluginKey } from "@tiptap/pm/state";

export interface TableLimitsOptions {
  maxRows: number;
  maxCols: number;
  maxCellChars: number;
  maxCellLines: number;
  allowListsInTable: boolean;
}

const MIN_ROW_HEIGHT = 36;
const MAX_ROW_HEIGHT = 240;

/** TableRow with persisted inline height for vertical drag-resizing */
export const ResizableTableRow = TableRow.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      height: {
        default: null,
        parseHTML: (el) => el.style.height || null,
        renderHTML: (attrs) =>
          attrs.height ? { style: `height: ${attrs.height}` } : {},
      },
    };
  },
});

export const TableLimits = Extension.create<TableLimitsOptions>({
  name: "tableLimits",

  addOptions() {
    return {
      maxRows: 8,
      maxCols: 10,
      maxCellChars: 150,
      maxCellLines: 4,
      allowListsInTable: false,
    };
  },

  addProseMirrorPlugins() {
    const { maxRows, maxCols, maxCellChars, maxCellLines, allowListsInTable } =
      this.options;

    const limitsPlugin = new Plugin({
      key: new PluginKey("tableLimits"),
      filterTransaction(tr) {
        if (!tr.docChanged) return true;

        let blocked = false;

        tr.doc.descendants((node) => {
          if (blocked) return false;

          if (node.type.name === "table") {
            if (node.childCount > maxRows) {
              blocked = true;
              return false;
            }
            node.forEach((row) => {
              if (row.childCount > maxCols) blocked = true;
            });
          }

          if (node.type.name === "tableCell" || node.type.name === "tableHeader") {
            if (node.textContent.length > maxCellChars) {
              blocked = true;
              return false;
            }

            let lines = 0;
            node.descendants((child) => {
              if (blocked) return false;

              if (
                !allowListsInTable &&
                (child.type.name === "bulletList" ||
                  child.type.name === "orderedList" ||
                  child.type.name === "taskList")
              ) {
                blocked = true;
                return false;
              }

              if (
                child.type.name === "paragraph" ||
                child.type.name === "heading" ||
                child.type.name === "hardBreak"
              ) {
                lines += 1;
              }
              return true;
            });

            if (lines > maxCellLines) {
              blocked = true;
              return false;
            }
          }

          return !blocked;
        });

        return !blocked;
      },
    });

    const rowResizePlugin = new Plugin({
      key: new PluginKey("tableRowResize"),
      props: {
        handleDOMEvents: {
          mousemove(view, event) {
            const target = event.target as HTMLElement | null;
            const cell = target?.closest("td, th") as HTMLElement | null;
            if (!cell) {
              if (view.dom.style.cursor === "row-resize") {
                view.dom.style.cursor = "";
              }
              return false;
            }
            const rect = cell.getBoundingClientRect();
            const nearBottom = rect.bottom - event.clientY <= 5 && rect.bottom - event.clientY >= 0;
            view.dom.style.cursor = nearBottom ? "row-resize" : "";
            return false;
          },

          mousedown(view, event) {
            if (!view.editable) return false;
            const target = event.target as HTMLElement | null;
            const cell = target?.closest("td, th") as HTMLElement | null;
            const trEl = cell?.closest("tr") as HTMLTableRowElement | null;
            if (!cell || !trEl) return false;

            const rect = cell.getBoundingClientRect();
            const nearBottom = rect.bottom - event.clientY <= 5 && rect.bottom - event.clientY >= 0;
            if (!nearBottom) return false;

            event.preventDefault();
            const startY = event.clientY;
            const startHeight = trEl.getBoundingClientRect().height;
            let finalHeight = Math.round(startHeight);

            const onMove = (ev: MouseEvent) => {
              finalHeight = Math.min(
                MAX_ROW_HEIGHT,
                Math.max(MIN_ROW_HEIGHT, Math.round(startHeight + (ev.clientY - startY)))
              );
              trEl.style.height = `${finalHeight}px`;
            };

            const onUp = () => {
              window.removeEventListener("mousemove", onMove);
              window.removeEventListener("mouseup", onUp);
              view.dom.style.cursor = "";

              try {
                const pos = view.posAtDOM(trEl, 0);
                const $pos = view.state.doc.resolve(pos);
                for (let d = $pos.depth; d > 0; d--) {
                  const n = $pos.node(d);
                  if (n.type.name === "tableRow") {
                    const rowPos = $pos.before(d);
                    const current = view.state.doc.nodeAt(rowPos);
                    if (current?.type.name === "tableRow") {
                      view.dispatch(
                        view.state.tr.setNodeMarkup(rowPos, undefined, {
                          ...current.attrs,
                          height: `${finalHeight}px`,
                        })
                      );
                    }
                    break;
                  }
                }
              } catch {
                // Ignore if row was detached during drag
              }
            };

            window.addEventListener("mousemove", onMove);
            window.addEventListener("mouseup", onUp);
            return true;
          },
        },
      },
    });

    return [limitsPlugin, rowResizePlugin];
  },
});