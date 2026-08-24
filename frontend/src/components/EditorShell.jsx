import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
const tools = [['B', 'Bold', (editor) => editor.chain().focus().toggleBold().run(), 'bold'], ['I', 'Italic', (editor) => editor.chain().focus().toggleItalic().run(), 'italic'], ['U', 'Underline', (editor) => editor.chain().focus().toggleUnderline().run(), 'underline'], ['H', 'Heading', (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(), 'heading'], ['•', 'Bulleted list', (editor) => editor.chain().focus().toggleBulletList().run(), 'bulletList'], ['1.', 'Numbered list', (editor) => editor.chain().focus().toggleOrderedList().run(), 'orderedList'], ['↶', 'Undo', (editor) => editor.chain().focus().undo().run(), null, (editor) => editor.can().undo()], ['↷', 'Redo', (editor) => editor.chain().focus().redo().run(), null, (editor) => editor.can().redo()]];
export default function EditorShell({ content, onChange }) {
  const editor = useEditor({ extensions: [StarterKit, Underline], content, onUpdate: ({ editor: current }) => onChange(current.getJSON()), editorProps: { attributes: { class: 'editor-content', 'aria-label': 'Document content' } } }, [content]);
  if (!editor) return null;
  return <div className="editor-workspace"><div className="toolbar" role="toolbar" aria-label="Document formatting toolbar">{tools.map(([symbol, label, action, active, enabled]) => <button key={label} type="button" title={label} aria-label={label} className={active && editor.isActive(active) ? 'active-tool' : ''} disabled={enabled && !enabled(editor)} onClick={() => action(editor)}>{symbol}</button>)}</div><main className="page"><EditorContent editor={editor} /></main></div>;
}
