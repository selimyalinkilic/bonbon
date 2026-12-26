/** One row: the values by the key of their column. */
export type TableRow = Readonly<Record<string, unknown>>;

/** One column. */
export interface TableColumn {
  /** Name of the value in a row. */
  key: string;
  /** Text of the header. */
  label: string;
  /** The header sorts by this column. */
  sortable?: boolean;
  /** Side of the text; numbers stand at the end without it. */
  align?: 'start' | 'center' | 'end';
  /** Text, node or Lit template for a cell. */
  render?: (value: unknown, row: TableRow) => unknown;
}
