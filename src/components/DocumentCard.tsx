import { FileText, Calendar, MoreVertical, Edit2, Trash2, Copy } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";


interface DocumentCardProps {
    id: string;
    fileName: string;
    isReady: boolean;
    updatedAt: string;
    thumbnail?: { base64: string, mimeType: string } | null;
    onEdit: (id: string) => void;
    onDuplicate: (id: string) => void;
    onDelete: (id: string) => void;
}

export function DocumentCard({ id, fileName, isReady, updatedAt, thumbnail, onEdit, onDuplicate, onDelete }: DocumentCardProps) {
    const date = new Date(updatedAt).toLocaleDateString('pl-PL', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    return (
        <Card data-testid="cv-card" className="group overflow-hidden p-0 transition-colors hover:border-primary/50">
            {/* Thumbnail Area */}
            <CardContent className="p-0">
                <div
                    onClick={() => onEdit(id)}
                    className="aspect-[1/1.41] bg-muted relative cursor-pointer overflow-hidden border-b border-border"
                >
                    {thumbnail ? (
                        <img
                            src={`data:${thumbnail.mimeType};base64,${thumbnail.base64}`}
                            alt={fileName}
                            className="w-full h-full object-contain object-center"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <FileText size={48} strokeWidth={1} />
                        </div>
                    )}

                    {/* Overlay Action */}
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button variant="secondary" size="sm" className="shadow-lg">
                            Edytuj CV
                        </Button>
                    </div>
                </div>
            </CardContent>

            {/* Footer Area */}
            <CardFooter className="flex-col items-start gap-2 p-4">
                <div className="flex items-start justify-between gap-2 w-full">
                    <h3 className="font-semibold text-card-foreground truncate flex-1" title={fileName}>
                        {fileName}
                    </h3>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted outline-none">
                                <MoreVertical size={16} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(id)}>
                                <Edit2 className="mr-2 h-4 w-4" />
                                Edytuj
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDuplicate(id)}>
                                <Copy className="mr-2 h-4 w-4" />
                                Duplikuj
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete(id)} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Usuń
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center text-xs text-muted-foreground gap-1.5">
                        <Calendar size={12} />
                        <span>{date}</span>
                    </div>
                    <Badge variant={isReady ? "success" : "secondary"} className="text-[10px] font-bold">
                        {isReady ? "GOTOWE" : "DRAFT"}
                    </Badge>
                </div>
            </CardFooter>
        </Card>
    );
}
