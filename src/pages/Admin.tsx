import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Link } from 'react-router-dom';
import {
    LayoutTemplate,
    Plus,
    Trash2,
    Edit2,
    Save,
    Settings,
    ArrowLeft,
    BookOpen,
    Info,
    CheckCircle2,
    X,
    Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { getTemplates, deleteTemplate, updateTemplate, createTemplate, Template, getSettings, updateSettings } from '../lib/api';
import { cn } from '../lib/utils';
import { TemplateEditorModal } from '../components/TemplateEditorModal';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function Admin() {
    const [activeTab, setActiveTab] = useState<'templates' | 'guide' | 'settings'>('templates');
    const [editingTemplate, setEditingTemplate] = useState<Template | null | undefined>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [apiKey, setApiKey] = useState('');
    const queryClient = useQueryClient();

    const { data: templates, isLoading } = useQuery({
        queryKey: ['templates'],
        queryFn: getTemplates
    });

    // Fetch Settings
    useQuery({
        queryKey: ['settings'],
        queryFn: async () => {
            try {
                const s = await getSettings();
                if (s.apiKey) setApiKey(s.apiKey);
                return s;
            } catch (e) { return null; }
        }
    });

    const updateSettingsMutation = useMutation({
        mutationFn: updateSettings,
        onSuccess: () => toast.success('Zapisano ustawienia'),
        onError: () => toast.error('Błąd zapisu ustawień')
    });

    const deleteMutation = useMutation({
        mutationFn: deleteTemplate,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['templates'] });
            toast.success('Usunięto szablon');
        },
        onError: (err: any) => {
            toast.error('Błąd usuwania', { description: err.message });
        }
    });

    return (
        <div className="min-h-screen bg-muted/30 flex flex-col">
            {/* Header */}
            <header className="h-16 bg-card border-b border-border flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors" title="Wróć do Dashboardu">
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 className="text-xl font-bold text-card-foreground flex items-center gap-2">
                        <Settings className="text-primary" size={24} />
                        Panel Administratora
                    </h1>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar Navigation */}
                <aside className="w-72 bg-card border-r border-border p-4 flex flex-col gap-2">
                    <button
                        onClick={() => setActiveTab('templates')}
                        className={cn(
                            "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'templates'
                                ? "bg-primary text-primary-foreground shadow-md"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                    >
                        <LayoutTemplate size={18} />
                        Zarządzanie Szablonami
                    </button>
                    <button
                        onClick={() => setActiveTab('guide')}
                        className={cn(
                            "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'guide'
                                ? "bg-primary text-primary-foreground shadow-md"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                    >
                        <BookOpen size={18} />
                        Instrukcja Tworzenia
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={cn(
                            "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
                            activeTab === 'settings'
                                ? "bg-primary text-primary-foreground shadow-md"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                    >
                        <Settings size={18} />
                        Ustawienia Systemowe
                    </button>
                </aside>

                {/* Content Area */}
                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    {activeTab === 'templates' && (
                        <div className="max-w-6xl mx-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-card-foreground">Szablony CV</h2>
                                    <p className="text-muted-foreground text-sm">Zarządzaj dostępnymi wzorami dokumentów.</p>
                                </div>
                                <Button
                                    onClick={() => {
                                        setEditingTemplate(null);
                                        setIsModalOpen(true);
                                    }}
                                    className="gap-2"
                                >
                                    <Plus size={18} />
                                    Nowy Szablon
                                </Button>
                            </div>

                            {isLoading ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-64 bg-muted rounded-xl border border-border" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {templates?.map((template) => (
                                        <Card key={template.id} className="group overflow-hidden p-0 transition-colors hover:border-primary/50">
                                            <CardContent className="p-0">
                                                <div className="aspect-[1/1.2] bg-neutral-100 relative overflow-hidden flex items-center justify-center p-6">
                                                    {template.thumbnail ? (
                                                        <img
                                                            src={`data:${template.thumbnail.mimeType};base64,${template.thumbnail.base64}`}
                                                            className="w-full h-full object-contain shadow-sm bg-white"
                                                        />
                                                    ) : (
                                                        <LayoutTemplate size={48} className="text-muted/30" />
                                                    )}
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                        <Button
                                                            size="icon"
                                                            className="rounded-full shadow-lg"
                                                            variant="secondary"
                                                            onClick={() => {
                                                                setEditingTemplate(template);
                                                                setIsModalOpen(true);
                                                            }}
                                                            title={template.isSystem ? "Podgląd szablonu (Tylko do odczytu)" : "Edytuj szablon"}
                                                        >
                                                            {template.isSystem ? <Eye size={18} /> : <Edit2 size={18} />}
                                                        </Button>
                                                        {!template.isSystem && (
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button
                                                                        size="icon"
                                                                        variant="destructive"
                                                                        className="rounded-full shadow-lg"
                                                                        title="Usuń szablon"
                                                                    >
                                                                        <Trash2 size={18} />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Czy na pewno chcesz usunąć ten szablon?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            Usunięcie szablonu "{template.name}" jest nieodwracalne. Nie można usunąć szablonu, który jest używany przez istniejące CV.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Anuluj</AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={() => deleteMutation.mutate(template.id)}
                                                                            className="bg-red-600 hover:bg-red-700"
                                                                        >
                                                                            Usuń trwale
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                            <CardFooter className="p-4 border-t border-border bg-card flex items-center justify-between">
                                                <h3 className="font-semibold text-card-foreground truncate text-sm flex items-center gap-2">
                                                    {template.name}
                                                    {template.isSystem && (
                                                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">System</Badge>
                                                    )}
                                                </h3>
                                            </CardFooter>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'guide' && (
                        <div className="max-w-4xl mx-auto space-y-8">
                            <div className="space-y-2">
                                <h1 className="text-3xl font-extrabold text-card-foreground">Instrukcja Tworzenia Szablonów</h1>
                                <p className="text-muted-foreground italic">Jak budować piękne i funkcjonalne wzory CV dla CheddarCV.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-6 bg-card rounded-xl border border-border shadow-sm space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                            <Info size={18} />
                                        </div>
                                        <h3 className="font-bold text-base">Architektura Izolowana</h3>
                                    </div>
                                    <p className="text-sm text-neutral-600 leading-relaxed">
                                        Szablony renderowane są w <strong>Shadow DOM</strong>. Gwarantuje to, że style aplikacji (np. Tailwind) nie wpływają na wygląd CV, a CSS szablonu nie "wycieka" na zewnątrz.
                                    </p>
                                </div>
                                <div className="p-6 bg-card rounded-xl border border-border shadow-sm space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                            <CheckCircle2 size={18} />
                                        </div>
                                        <h3 className="font-bold text-base">Format A4</h3>
                                    </div>
                                    <p className="text-sm text-neutral-600 leading-relaxed">
                                        Dokumenty mają sztywne wymiary <strong>210mm x 297mm</strong>. Używaj jednostek absolutnych (`mm`, `pt`, `px`) zamiast relatywnych względem ekranu (`vh`, `vw`), aby zapewnić idealny wydruk PDF.
                                    </p>
                                </div>
                            </div>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <span className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground rounded-full text-xs">1</span>
                                    Struktura HTML
                                </h2>
                                <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
                                    <p className="text-sm text-neutral-600">Korzystamy z silnika <strong>Handlebars</strong>. Wszystkie dane są przekazywane w spójnej strukturze obiektowej:</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                                        <div className="space-y-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Główne Zmienne</span>
                                            <ul className="text-xs font-mono space-y-2 text-foreground bg-muted/50 p-4 rounded-lg border border-border">
                                                <li>personal.firstName, personal.lastName</li>
                                                <li>personal.jobTitle, personal.email</li>
                                                <li>personal.phone, personal.location</li>
                                                <li>personal.links <span className="text-muted-foreground">(lista: label, url)</span></li>
                                                <li className="font-bold text-primary">summary <span className="font-normal text-muted-foreground">(RichText - użyj helpera!)</span></li>
                                                <li className="font-bold text-primary">interests <span className="font-normal text-muted-foreground">(RichText)</span>, gdpr <span className="font-normal text-muted-foreground">(Text)</span></li>
                                            </ul>
                                        </div>
                                        <div className="space-y-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Struktura List (Pętle)</span>
                                            <div className="text-xs font-mono space-y-4 text-foreground bg-muted/50 p-4 rounded-lg border border-border h-full overflow-y-auto">
                                                <div>
                                                    <span className="font-bold block text-primary mb-1">experience</span>
                                                    <span className="text-muted-foreground leading-relaxed">jobTitle, employer, startDate, endDate, description (RichText), isCurrent</span>
                                                </div>
                                                <div>
                                                    <span className="font-bold block text-primary mb-1">education</span>
                                                    <span className="text-muted-foreground leading-relaxed">school, degree, startDate, endDate</span>
                                                </div>
                                                <div>
                                                    <span className="font-bold block text-primary mb-1">projects</span>
                                                    <span className="text-muted-foreground leading-relaxed">name, role, description (RichText)</span>
                                                </div>
                                                <div className="pt-2 border-t border-border grid grid-cols-2 gap-4">
                                                    <div>
                                                        <span className="font-bold block text-primary mb-1">skills</span>
                                                        <span className="text-muted-foreground">name</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-bold block text-primary mb-1">languages</span>
                                                        <span className="text-muted-foreground">name, level</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <span className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground rounded-full text-xs">2</span>
                                    Stylizacja CSS i Typografia
                                </h2>
                                <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <div className="text-green-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Najlepsze Praktyki
                                            </div>
                                            <ul className="text-sm text-muted-foreground list-disc pl-4 space-y-1">
                                                <li>Stosuj <code>pt</code> dla czcionek – to standard w dokumentach drukowanych.</li>
                                                <li>Definiuj <code>box-sizing: border-box</code> na początku stylów.</li>
                                                <li>Flexbox pozwala na łatwe budowanie kolumn (np. Lewa kolumna z danymi).</li>
                                            </ul>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="text-red-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-red-500" /> Czego unikać
                                            </div>
                                            <ul className="text-sm text-muted-foreground list-disc pl-4 space-y-1">
                                                <li>Nie używaj <code>vh</code>/<code>vw</code> – psują układ przy eksporcie PDF.</li>
                                                <li>Unikaj zewnętrznych skryptów JS – szablony są statyczne.</li>
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-muted/30 rounded-lg border border-border">
                                        <h4 className="text-sm font-bold mb-2 flex items-center gap-2">
                                            <CheckCircle2 size={14} className="text-primary" />
                                            Importowanie fontów (Google Fonts)
                                        </h4>
                                        <p className="text-xs text-muted-foreground mb-3">Aby użyć niestandardowych czcionek, dodaj <code>@import</code> na samej górze sekcji CSS:</p>
                                        <pre className="text-[10px] bg-card p-3 rounded border border-border">
                                            {`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');

.cv-page {
  font-family: 'Inter', sans-serif;
}`}
                                        </pre>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <span className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground rounded-full text-xs">3</span>
                                    Zaawansowana Logika (Handlebars)
                                </h2>
                                <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-bold">Tekst Formatowany (Rich Text)</h4>
                                        <p className="text-xs text-muted-foreground">Pola <code>summary</code>, <code>description</code> (w Experience/Projects) oraz <code>interests</code> zawierają HTML. Aby poprawnie je wyświetlić (i obsłużyć różne formaty danych), <strong>zawsze używaj helpera <code>richText</code></strong>:</p>
                                        <pre className="text-[10px] bg-muted p-3 rounded border border-border overflow-x-auto font-mono">
                                            {`<!-- Przykład dla Summary -->
<div class="summary">
  {{richText summary}}
</div>

<!-- Przykład wewn. pętli experience -->
{{#each experience}}
  <div class="job-desc">
    {{richText description}}
  </div>
{{/each}}`}
                                        </pre>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-bold">Renderowanie Warunkowe</h4>
                                            <p className="text-xs text-muted-foreground">Użyj <code>{"{{#if key}} ... {{/if}}"}</code> aby pokazać sekcję tylko gdy dane istnieją.</p>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="text-sm font-bold">Zdjęcie Profilowe</h4>
                                            <p className="text-xs text-muted-foreground">Zdjęcie jest obiektem Base64. Użyj bloku:</p>
                                            <pre className="text-[10px] bg-muted p-2 rounded border border-border overflow-x-auto">
                                                {`{{#personal.photo}}
  <img src="{{base64}}" />
{{/personal.photo}}`}
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="max-w-2xl mx-auto space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-card-foreground">Ustawienia Systemowe</h2>
                                <p className="text-muted-foreground text-sm">Konfiguracja API i parametrów globalnych.</p>
                            </div>
                            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium">Klucz API OpenAI</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="password"
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            placeholder="sk-..."
                                            className="flex-1 border border-input bg-transparent rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-ring outline-none"
                                        />
                                        <Button
                                            onClick={() => updateSettingsMutation.mutate(apiKey)}
                                            disabled={updateSettingsMutation.isPending}
                                            className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                                        >
                                            {updateSettingsMutation.isPending ? 'Zapisywanie...' : 'Zapisz'}
                                        </Button>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground italic">Wymagane do działania inteligentnego asystenta CV.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            <TemplateEditorModal
                open={isModalOpen}
                template={editingTemplate}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingTemplate(null);
                }}
            />
        </div>
    );
}
