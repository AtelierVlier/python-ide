// Alleen wat de IDE gebruikt. Geen autocomplete, zoeken of lint.
export {EditorState, Compartment, Prec} from "@codemirror/state";
export {EditorView, lineNumbers, keymap, drawSelection} from "@codemirror/view";
export {history, defaultKeymap, historyKeymap, indentWithTab} from "@codemirror/commands";
export {syntaxHighlighting, defaultHighlightStyle, HighlightStyle, indentUnit} from "@codemirror/language";
export {tags} from "@lezer/highlight";
export {python} from "@codemirror/lang-python";
