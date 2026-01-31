import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Settings, Loader2 } from 'lucide-react';
import { DocumentCard } from '../components/DocumentCard';
import { fetchDocuments, createDocument, deleteDocument, duplicateDocument, CvDocument } from '../lib/api';
import { useState } from 'react';
import { toast } from 'sonner';
import { useNavigate, Link } from 'react-router-dom';
import { Skeleton } from "@/components/ui/skeleton";

import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function Dashboard() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const { data: documents, isLoading, isError } = useQuery({
        queryKey: ['documents'],
        queryFn: fetchDocuments,
    });

    const createMutation = useMutation({
        mutationFn: createDocument,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Utworzono nowy dokument');
            navigate(`/editor/${data.id}`);
        },
        onError: () => toast.error('Błąd tworzenia dokumentu'),
    });

    const duplicateMutation = useMutation({
        mutationFn: duplicateDocument,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Zduplikowano dokument');
        },
        onError: () => toast.error('Błąd duplikacji dokumentu'),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteDocument,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            toast.success('Usunięto dokument');
            setDeleteId(null);
        },
        onError: () => toast.error('Błąd usuwania dokumentu'),
    });

    const handleCreate = async () => {
        try {
            await createMutation.mutateAsync();
        } catch (err) {
            console.error('Failed to create document:', err);
        }
    };

    const handleEdit = (id: string) => {
        navigate(`/editor/${id}`);
    };

    const handleDuplicate = (id: string) => {
        duplicateMutation.mutate(id);
    };

    const handleDeleteClick = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            deleteMutation.mutate(deleteId);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                {/* Header */}
                <header className="bg-card border-b border-border sticky top-0 z-10 px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold shadow-sm">
                            C
                        </div>
                        <h1 className="text-xl font-bold tracking-tight">CheddarCV</h1>
                    </div>
                </header>

                {/* Loading Skeletons */}
                <main className="max-w-7xl mx-auto px-8 py-12">
                    <div className="flex items-center justify-between mb-8">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="space-y-3">
                                <Skeleton className="aspect-[1/1.41] w-full rounded-lg" />
                                <Skeleton className="h-4 w-3/4" />
                                <div className="flex items-center justify-between">
                                    <Skeleton className="h-3 w-1/2" />
                                    <Skeleton className="h-5 w-16 rounded-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center text-red-500">
                Błąd ładowania dokumentów. Sprawdź połączenie z serwerem.
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Header */}
            <header className="bg-card border-b border-border sticky top-0 z-10 px-8 py-4 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
                    <img
                        src="/src/Assets/CheddarCV.webp"
                        alt="CheddarCV Logo"
                        className="h-16 w-auto"
                    />
                    <img
                        src="/src/Assets/logotext.svg"
                        alt="Cheddar Resume Editor"
                        className="h-12 w-auto mt-2"
                    />
                </Link>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        onClick={() => navigate('/admin')}
                        title="Panel Administratora"
                        className="gap-2"
                    >
                        <Settings size={18} />
                        Ustawienia
                    </Button>
                    <Button
                        onClick={handleCreate}
                        disabled={createMutation.isPending}
                        className="shadow-sm gap-2"
                    >
                        {createMutation.isPending ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Tworzenie...
                            </>
                        ) : (
                            <>
                                <Plus size={16} />
                                Utwórz CV
                            </>
                        )}
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-8 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-semibold">Twoje Dokumenty</h2>
                    <span className="text-sm text-muted-foreground">
                        {documents?.length || 0} plików
                    </span>
                </div>

                {documents && documents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {documents.map((doc: CvDocument) => (
                            <DocumentCard
                                key={doc.id}
                                id={doc.id}
                                fileName={doc.fileName}
                                isReady={doc.isReady}
                                updatedAt={doc.updatedAt}
                                thumbnail={doc.thumbnail}
                                onEdit={handleEdit}
                                onDuplicate={handleDuplicate}
                                onDelete={handleDeleteClick}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-neutral-300">
                        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
                            <Plus size={32} className="text-neutral-400" />
                        </div>
                        <h3 className="text-lg font-medium mb-1">Brak dokumentów</h3>
                        <p className="text-neutral-500 mb-6">Stwórz swoje pierwsze CV, aby zacząć.</p>
                        <button
                            onClick={handleCreate}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm hover:underline"
                        >
                            Utwórz nowy dokument
                        </button>
                    </div>
                )}
            </main>

            <AlertDialog open={!!deleteId} onOpenChange={(open: boolean) => !open && setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Czy na pewno chcesz usunąć ten dokument?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tej operacji nie można cofnąć. Dokument zostanie trwale usunięty z Twojego dysku.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Usuń
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
