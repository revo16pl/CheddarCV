import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { History, ChevronDown, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { listVersions, restoreVersion, type CvVersion } from '../../lib/api';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface VersionDropdownProps {
    cvId: string;
}

export function VersionDropdown({ cvId }: VersionDropdownProps) {
    const queryClient = useQueryClient();

    const { data: versionsData } = useQuery({
        queryKey: ['versions', cvId],
        queryFn: () => listVersions(cvId),
        refetchInterval: 30000, // Refresh every 30s
    });

    const restoreMutation = useMutation({
        mutationFn: ({ versionId }: { versionId: string }) => restoreVersion(cvId, versionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['document', cvId] });
            queryClient.invalidateQueries({ queryKey: ['versions', cvId] });
            toast.success('Przywrócono wersję CV');
        },
        onError: () => {
            toast.error('Błąd przywracania wersji');
        },
    });

    const versions = versionsData?.versions || [];
    const hasVersions = versions.length > 0;

    if (!hasVersions) {
        return null; // Don't show if no versions
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                    <History size={14} />
                    <span className="text-xs">Historia wersji ({versions.length})</span>
                    <ChevronDown size={14} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-80 border-border/50">
                <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Historia wersji</span>
                    <Badge variant="secondary" className="text-[10px]">
                        {versions.length}/25
                    </Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-96 overflow-y-auto">
                    {/* Active Version Item */}
                    <DropdownMenuItem
                        className="flex flex-col items-start gap-1 p-3 cursor-default bg-accent/50"
                        onSelect={(e) => e.preventDefault()}
                    >
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                <span className="text-xs font-semibold">Aktualna Wersja (Edytowana)</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Najnowszy stan dokumentu
                        </p>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {versions.map((version) => (
                        <DropdownMenuItem
                            key={version.id}
                            className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                            onClick={() => {
                                if (confirm(`Przywrócić wersję v${version.versionNumber}?\n\nObecny stan zostanie zapisany jako nowa wersja.`)) {
                                    restoreMutation.mutate({ versionId: version.id });
                                }
                            }}
                        >
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[10px]">
                                        v{version.versionNumber}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {new Date(version.createdAt).toLocaleString('pl-PL', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </span>
                                </div>
                                <RotateCcw size={12} className="text-muted-foreground" />
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                                {version.description}
                            </p>
                            <div className="flex gap-2 text-[10px] text-muted-foreground">
                                <span>{version.preview.skillsCount} umiejętności</span>
                                <span>•</span>
                                <span>{version.preview.experienceCount} doświadczeń</span>
                            </div>
                        </DropdownMenuItem>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
