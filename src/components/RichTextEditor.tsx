
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List } from 'lucide-react';
import { cn } from '../lib/utils';
import { useEffect } from 'react';
import { Separator } from './ui/separator';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export function RichTextEditor({ value, onChange, placeholder, className }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                bulletList: {
                    keepMarks: true,
                    keepAttributes: false,
                },
                orderedList: false, // Restricted per PRD
                blockquote: false,
                codeBlock: false,
                horizontalRule: false,
            }),
            Placeholder.configure({
                placeholder: placeholder || 'Wpisz treść...',
            }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: cn(
                    "prose prose-sm max-w-none focus:outline-none min-h-[100px] px-3 py-2",
                    "prose prose-sm max-w-none focus:outline-none min-h-[100px] px-3 py-2",
                    "prose-p:my-1 prose-ul:my-1 prose-li:my-0",
                    "[&_ul]:list-disc [&_ul]:pl-5", // Explicitly enforce list style
                    className
                ),
            },
        },
        onUpdate: ({ editor }) => {
            // Get HTML content
            const html = editor.getHTML();
            // If empty (just <p></p>), return empty string to keep form clean
            onChange(html === '<p></p>' ? '' : html);
        },
    });

    // Update content if value changes externally (e.g. from DB load)
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    if (!editor) {
        return null;
    }

    return (
        <div className="border border-input rounded-md overflow-hidden bg-background focus-within:ring-1 focus-within:ring-ring">
            {/* Toolbar */}
            <div className="flex items-center gap-1 border-b border-border bg-muted/30 p-1">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    disabled={!editor.can().chain().focus().toggleBold().run()}
                    className={cn(
                        "p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground",
                        editor.isActive('bold') && "bg-muted text-foreground font-medium"
                    )}
                    title="Pogrubienie (Cmd+B)"
                >
                    <Bold size={14} />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    disabled={!editor.can().chain().focus().toggleItalic().run()}
                    className={cn(
                        "p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground",
                        editor.isActive('italic') && "bg-muted text-foreground font-medium"
                    )}
                    title="Kursywa (Cmd+I)"
                >
                    <Italic size={14} />
                </button>
                <Separator orientation="vertical" className="h-4 mx-1" />
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={cn(
                        "p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground",
                        editor.isActive('bulletList') && "bg-muted text-foreground font-medium"
                    )}
                    title="Lista punktowana"
                >
                    <List size={14} />
                </button>
            </div>

            {/* Content Area */}
            <EditorContent editor={editor} />
        </div>
    );
}
