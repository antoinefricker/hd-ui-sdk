import {
  byCell,
  byCellRange,
  createCellRange,
  createGridFocus,
  createInlineEdit,
  definePrimitive,
  selects,
  textToCells,
  type CellRange,
  type GridCell,
} from "@ui-sdk/core"
import {
  afterCommit,
  cellId,
  cellIdsInBounds,
  clearCells,
  COLS,
  pasteBlock,
  ROWS,
  setCell,
  type CellId,
  type SheetData,
} from "../model/sheet"

export type SpreadsheetState = {
  active: GridCell | null
  /** `null` means the active cell is the whole selection. */
  range: CellRange | null
  editing: CellId | null
  values: SheetData
}

export type CellProps = { id: string; row: number; col: number }
export type CellRenderState = { value: string; editing: boolean }

export const spreadsheet = definePrimitive({
  name: "spreadsheet",
  state: (): SpreadsheetState => ({
    active: null,
    range: null,
    editing: null,
    values: {},
  }),
  api: (context) => {
    const { store } = context
    const grid = createGridFocus<SpreadsheetState>(context, {
      key: "active",
      rows: () => ROWS,
      cols: () => COLS,
    })
    const range = createCellRange<SpreadsheetState>(context, {
      key: "range",
      grid,
      rows: () => ROWS,
      cols: () => COLS,
    })
    const edit = createInlineEdit<SpreadsheetState>(context, {
      key: "editing",
      value: (id) => store.get().values[id] ?? "",
      commit: (id, text) => {
        store.set({ values: setCell(store.get().values, id, text) })
        return true
      },
    })
    const isEditing = () => store.get().editing !== null
    return {
      grid,
      range,
      edit,
      /** Delete / Backspace: clear every cell of the selection. */
      clearKeydown(event: KeyboardEvent) {
        if (event.key !== "Delete" && event.key !== "Backspace") return false
        const bounds = range.bounds(store.get())
        if (!bounds) return false
        event.preventDefault()
        const { values } = store.get()
        store.set({ values: clearCells(values, cellIdsInBounds(bounds)) })
        return true
      },
      /** Column letter: select the whole column (Shift: from the active column). */
      selectColumn(col: number, event: PointerEvent) {
        if (isEditing()) return
        event.preventDefault() // keep the focus we are about to set
        const from = event.shiftKey ? (grid.active()?.col ?? col) : col
        if (!event.shiftKey)
          grid.focus({ row: 0, col }, { reason: "item-press", event })
        range.selectColumns(from, col, { reason: "item-press", event })
      },
      /** Row number: select the whole row (Shift: from the active row). */
      selectRow(row: number, event: PointerEvent) {
        if (isEditing()) return
        event.preventDefault() // keep the focus we are about to set
        const from = event.shiftKey ? (grid.active()?.row ?? row) : row
        if (!event.shiftKey)
          grid.focus({ row, col: 0 }, { reason: "item-press", event })
        range.selectRows(from, row, { reason: "item-press", event })
      },
      copy(event: ClipboardEvent) {
        if (isEditing()) return
        const state = store.get()
        if (!range.bounds(state)) return
        const text = range.text(
          state,
          (cell) => state.values[cellId(cell)] ?? ""
        )
        event.preventDefault()
        event.clipboardData?.setData("text/plain", text)
      },
      paste(event: ClipboardEvent) {
        if (isEditing()) return
        const origin = range.bounds(store.get())
        if (!origin) return
        const block = textToCells(
          event.clipboardData?.getData("text/plain") ?? ""
        )
        event.preventDefault()
        store.set({
          values: pasteBlock(
            store.get().values,
            { row: origin.top, col: origin.left },
            block
          ),
        })
      },
      /** Commit keys from the editor: save, then move like a spreadsheet does. */
      inputKeydown(event: KeyboardEvent) {
        const from = grid.active()
        if (!edit.inputKeydown(event) || !from) return
        if (event.key !== "Enter" && event.key !== "Tab") return
        range.select(null, { reason: "list-navigation", event })
        const to = afterCommit(from, event.key, event.shiftKey)
        if (to) grid.focus(to, { reason: "list-navigation", event })
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({
        role: "grid",
        "aria-multiselectable": "true",
        "aria-rowcount": String(ROWS + 1),
        "aria-colcount": String(COLS + 1),
      }),
      on: {
        copy: (event, { api }) => api.copy(event),
        paste: (event, { api }) => api.paste(event),
      },
    }),
    row: slot<{ index: number }>({
      props: { index: "number" },
      attrs: (_state, { props }) => ({
        role: "row",
        "aria-rowindex": String(props.index + 1),
      }),
    }),
    columnheader: slot<{ id: string; col: number }>({
      props: { id: "string", col: "number" },
      attrs: (state, { props, api }) => {
        const b = api.range.bounds(state)
        return {
          role: "columnheader",
          "aria-colindex": String(props.col + 2),
          "data-active":
            b && props.col >= b.left && props.col <= b.right ? "" : undefined,
        }
      },
      on: {
        pointerdown: (event, { api, props }) =>
          api.selectColumn(props.col, event),
      },
    }),
    rowheader: slot<{ id: string; row: number }>({
      props: { id: "string", row: "number" },
      attrs: (state, { props, api }) => {
        const b = api.range.bounds(state)
        return {
          role: "rowheader",
          "data-active":
            b && props.row >= b.top && props.row <= b.bottom ? "" : undefined,
        }
      },
      on: {
        pointerdown: (event, { api, props }) => api.selectRow(props.row, event),
      },
    }),
    cell: slot<CellProps, CellRenderState>({
      props: { id: "string", row: "number", col: "number" },
      selects: selects({ active: byCell, range: byCellRange }),
      state: (state, { props }) => ({
        value: state.values[props.id] ?? "",
        editing: state.editing === props.id,
      }),
      attrs: (state, { props, api }) => ({
        role: "gridcell",
        ...api.range.cellAttrs(state, props),
        tabindex: api.grid.tabIndex(state, props),
        "aria-colindex": String(props.col + 2),
        "aria-label": props.id,
        "data-active": api.grid.isActive(state, props) ? "" : undefined,
        "data-editing": state.editing === props.id ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, props, store }) =>
          store.get().editing !== null ||
          api.clearKeydown(event) ||
          api.edit.keydown(event, props.id) ||
          api.range.keydown(event),
        dblclick: (event, { api, props }) => api.edit.dblclick(event, props.id),
        pointerdown: (event, { api, props, store }) =>
          store.get().editing === null && api.range.pointerdown(event, props),
      },
      bind: (el, { api, props }) => api.range.bind(el, props),
    }),
    input: slot({
      attrs: () => ({ "aria-label": "Cell value" }),
      on: {
        keydown: (event, { api }) => api.inputKeydown(event),
        focusout: (event, { api }) => api.edit.end("focus-out", event),
      },
      bind: (el, { api }) => api.edit.bindInput(el as HTMLInputElement),
    }),
  }),
})
