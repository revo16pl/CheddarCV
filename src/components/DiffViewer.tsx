import { computeDiff } from '../lib/diff';
import { cn } from '../lib/utils'; // Assuming cn exists in this relative path or adjust accordingly

interface DiffViewerProps {
    oldText: string;
    newText: string;
    className?: string;
}

export function DiffViewer({ oldText, newText, className }: DiffViewerProps) {
    const diff = computeDiff(oldText || '', newText || '');

    // Check if there are any changes
    const hasChanges = diff.some(part => part.added || part.removed);

    if (!hasChanges) {
        return <div className={cn("text-xs text-muted-foreground italic", className)}>Brak zmian w tej sekcji.</div>;
    }

    return (
        <div className={cn("text-sm leading-relaxed whitespace-pre-wrap", className)}>
            {diff.map((part, index) => (
                <span
                    key={index}
                    className={cn(
                        part.added && "bg-green-100 text-green-800 decoration-clone px-0.5 rounded-sm dark:bg-green-900/40 dark:text-green-300 font-medium",
                        part.removed && "bg-red-100 text-red-800 line-through decoration-clone px-0.5 rounded-sm dark:bg-red-900/40 dark:text-red-300 opacity-70"
                    )}
                >
                    {part.value}
                </span>
            ))}
        </div>
    );
}
