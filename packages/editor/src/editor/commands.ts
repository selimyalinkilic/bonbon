import {
  baseKeymap,
  chainCommands,
  exitCode,
  setBlockType,
  toggleMark,
  wrapIn,
  lift,
} from 'prosemirror-commands';
import { history, redo, undo } from 'prosemirror-history';
import { inputRules, textblockTypeInputRule, wrappingInputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import type { MarkType, NodeType } from 'prosemirror-model';
import { liftListItem, sinkListItem, splitListItem, wrapInList } from 'prosemirror-schema-list';
import type { Command, EditorState, Plugin } from 'prosemirror-state';

import { schema } from '../schema.js';

const node = (name: string): NodeType => schema.nodes[name]!;
const mark = (name: string): MarkType => schema.marks[name]!;
const item = node('list_item');

function inside(state: EditorState, type: NodeType): boolean {
  const { $from } = state.selection;
  for (let depth = $from.depth; depth > 0; depth--)
    if ($from.node(depth).type === type) return true;
  return false;
}

/** Whether the mark is on the selection, or on what is typed next. */
export function hasMark(state: EditorState, type: MarkType): boolean {
  const { from, to, empty, $from } = state.selection;
  if (empty) return !!type.isInSet(state.storedMarks ?? $from.marks());
  return state.doc.rangeHasMark(from, to, type);
}

export interface Tool {
  name: string;
  icon: string;
  run: Command;
  /** Absent for an action that is not on or off. */
  on?: (state: EditorState) => boolean;
}

const markTool = (name: string, icon: string): Tool => ({
  name,
  icon,
  run: toggleMark(mark(name)),
  on: (state) => hasMark(state, mark(name)),
});
const blockTool = (name: string, icon: string, type: NodeType, attrs?: { level: number }): Tool => {
  const on = (state: EditorState) => state.selection.$from.parent.hasMarkup(type, attrs, undefined);
  return {
    name,
    icon,
    on,
    run: (state, dispatch) =>
      setBlockType(on(state) ? node('paragraph') : type, on(state) ? null : attrs)(state, dispatch),
  };
};
const listTool = (name: string, icon: string, type: NodeType): Tool => {
  const on = (state: EditorState) => inside(state, type);
  return {
    name,
    icon,
    on,
    run: (state, dispatch) => (on(state) ? liftListItem(item) : wrapInList(type))(state, dispatch),
  };
};

/** The buttons of the toolbar, in groups. The icons are paths on a grid of 24. */
export const tools: readonly (readonly Tool[])[] = [
  [
    markTool('strong', 'M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z'),
    markTool('em', 'M10 5h8M6 19h8M14 5l-4 14'),
    markTool('underline', 'M7 4v7a5 5 0 0010 0V4M5 20h14'),
    markTool(
      'strike',
      'M17 7a4 4 0 00-4-2h-2a3.5 3.5 0 00-3 5M4 12h16M7 16a4 4 0 004 3h2a3.5 3.5 0 003.5-4',
    ),
    markTool('code', 'M8 7l-5 5 5 5M16 7l5 5-5 5'),
  ],
  [
    blockTool('h2', 'M4 5v14M14 5v14M4 12h10M18 11l3-2v10', node('heading'), { level: 2 }),
    blockTool(
      'h3',
      'M4 7v10M11 7v10M4 12h7M15.500 11a2.500 2.500 0 114.500 1.500L15.500 17H21',
      node('heading'),
      { level: 3 },
    ),
    listTool('bullet', 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', node('bullet_list')),
    listTool(
      'ordered',
      'M10 6h11M10 12h11M10 18h11M3 5l2-1v5M3 15.500a1.500 1.500 0 112.500 1L3 20h3',
      node('ordered_list'),
    ),
    {
      name: 'quote',
      icon: 'M10 7H4v6h4v4M20 7h-6v6h4v4',
      on: (state) => inside(state, node('blockquote')),
      run: (state, dispatch) =>
        (inside(state, node('blockquote')) ? lift : wrapIn(node('blockquote')))(state, dispatch),
    },
    blockTool('pre', 'M4 4h16v16H4zM8 10l2.500 2L8 14M13 15h3', node('code_block')),
  ],
  [
    { name: 'undo', icon: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', run: undo },
    { name: 'redo', icon: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3', run: redo },
  ],
];

export const LINK =
  'M10 14a4.500 4.500 0 006.500 0l3-3A4.600 4.600 0 0013 4.500l-1 1M14 10a4.500 4.500 0 00-6.500 0l-3 3a4.600 4.600 0 006.500 6.500l1-1';

const lineBreak: Command = (state, dispatch) => {
  dispatch?.(state.tr.replaceSelectionWith(node('hard_break').create()).scrollIntoView());
  return true;
};

/** Typing, keys and history. `openLink` runs for Mod-k. */
export function plugins(openLink: () => void): Plugin[] {
  return [
    inputRules({
      rules: [
        textblockTypeInputRule(/^##\s$/, node('heading'), { level: 2 }),
        textblockTypeInputRule(/^###\s$/, node('heading'), { level: 3 }),
        textblockTypeInputRule(/^```$/, node('code_block')),
        wrappingInputRule(/^\s*[-*]\s$/, node('bullet_list')),
        wrappingInputRule(/^1\.\s$/, node('ordered_list')),
        wrappingInputRule(/^>\s$/, node('blockquote')),
      ],
    }),
    keymap({
      'Mod-b': toggleMark(mark('strong')),
      'Mod-i': toggleMark(mark('em')),
      'Mod-u': toggleMark(mark('underline')),
      'Mod-z': undo,
      'Mod-y': redo,
      'Shift-Mod-z': redo,
      'Mod-k': () => {
        openLink();
        return true;
      },
      Enter: splitListItem(item),
      'Shift-Enter': chainCommands(exitCode, lineBreak),
      // Only where there is something to move: otherwise Tab leaves the editor, as in every field.
      Tab: sinkListItem(item),
      'Shift-Tab': (state, dispatch) => {
        const { $from } = state.selection;
        // An entry of the outermost list stays, and the focus goes back to the toolbar.
        return $from.depth > 4 && inside(state, item) && liftListItem(item)(state, dispatch);
      },
    }),
    keymap(baseKeymap),
    history(),
  ];
}
