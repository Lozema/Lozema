/* Formatted text. A file of its own, because the editor inside is large: `import { RichTextEditor } from '@lozema/react/rich-text'`.
   The page also loads the styles: `lozema-rich-text.css`, or `@lozema/core/rich-text.css`. */
export { allowedChoices, allowedHtml } from './allowed';
export type { HeldText, TextTarget } from './target';
export { RichTextEditor, type RichTextEditorProps, type TextHandle, type TextHelperProps, type TextPlaceholder, type TextTool } from './RichTextEditor';
