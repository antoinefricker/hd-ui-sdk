import {
  byCell,
  createGridFocus,
  createInlineEdit,
  definePrimitive,
  selects,
  type GridCell,
} from "@ui-sdk/core"
import {
  afterCommit,
  COLS,
  ROWS,
  setCell,
  type CellId,
  type SheetData,
} from "../model/sheet"

export type SpreadsheetState = {
  active: GridCell | null
  editing: CellId | null
  values: SheetData
}

export type CellProps = { id: string; row: number; col: number }
export type CellRenderState = { value: string; editing: boolean }

export const spreadsheet = definePrimitive({
  name: "spreadsheet",
  state: (): SpreadsheetState => ({ active: null, editing: null, values: {} }),
  api: (context) => {
    const { store } = context
    const grid = createGridFocus<SpreadsheetState>(context, {
      key: "active",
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
    return {
      grid,
      edit,
      /** Commit keys from the editor: save, then move like a spreadsheet does. */
      inputKeydown(event: KeyboardEvent) {
        const from = grid.active()
        if (!edit.inputKeydown(event) || !from) return
        if (event.key !== "Enter" && event.key !== "Tab") return
        const to = afterCommit(from, event.key, event.shiftKey)
        if (to) grid.focus(to, { reason: "list-navigation", event })
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({
        role: "grid",
        "aria-rowcount": String(ROWS + 1),
        "aria-colcount": String(COLS + 1),
      }),
    }),
    row: slot<{ index: number }>({
      props: { index: "number" },
      attrs: (_state, { props }) => ({
        role: "row",
        "aria-rowindex": String(props.index + 1),
      }),
    }),
    columnheader: slot<{ col: number }>({
      props: { col: "number" },
      attrs: (state, { props }) => ({
        role: "columnheader",
        "aria-colindex": String(props.col + 2),
        "data-active": state.active?.col === props.col ? "" : undefined,
      }),
    }),
    rowheader: slot<{ row: number }>({
      props: { row: "number" },
      attrs: (state, { props }) => ({
        role: "rowheader",
        "data-active": state.active?.row === props.row ? "" : undefined,
      }),
    }),
    cell: slot<CellProps, CellRenderState>({
      props: { id: "string", row: "number", col: "number" },
      selects: selects({ active: byCell }),
      state: (state, { props }) => ({
        value: state.values[props.id] ?? "",
        editing: state.editing === props.id,
      }),
      attrs: (state, { props, api }) => ({
        role: "gridcell",
        tabindex: api.grid.tabIndex(state, props),
        "aria-colindex": String(props.col + 2),
        "aria-label": props.id,
        "data-active": api.grid.isActive(state, props) ? "" : undefined,
        "data-editing": state.editing === props.id ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, props, store }) =>
          store.get().editing !== null ||
          api.edit.keydown(event, props.id) ||
          api.grid.keydown(event),
        dblclick: (event, { api, props }) => api.edit.dblclick(event, props.id),
        pointerdown: (event, { api, props, store }) =>
          store.get().editing === null &&
          api.grid.focus(props, { reason: "item-press", event }),
      },
      bind: (el, { api, props }) => api.grid.bind(el, props),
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
