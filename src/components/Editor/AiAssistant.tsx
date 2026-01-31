import { useState } from 'react';
import { UseFormGetValues, UseFormSetValue } from 'react-hook-form';
import { Sparkles, ArrowRight, AlertTriangle, CheckCircle2, RotateCcw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { generateAiContent, createVersionSnapshot } from '../../lib/api';
import { AiResponse } from '../../types/cv';
import { cn } from '../../lib/utils';
import { Button } from '@/components/ui/button';
import { DiffViewer } from '../DiffViewer';




// Demo mode - set to true to use mock data instead of real API
const DEMO_MODE = false;

// Mock AI response for demo purposes
const getMockAiResponse = (jobDescription: string): AiResponse => {
    return {
        analysis: {
            matchScore: 78,
            strengths: [
                "Silne doświadczenie w technologiach wymaganych w ogłoszeniu",
                "Odpowiednie wykształcenie techniczne",
                "Projekty pokazują praktyczne zastosowanie umiejętności"
            ],
            gaps: [
                "Brak doświadczenia z Kubernetes (wymieniony w ogłoszeniu)",
                "Podsumowanie mogłoby bardziej podkreślać leadership skills"
            ],
            recommendations: [
                "Dodaj informacje o pracy zespołowej i zarządzaniu projektami",
                "Rozszerz sekcję umiejętności o narzędzia DevOps",
                "Dostosuj podsumowanie do konkretnego stanowiska"
            ]
        },
        updatedCvData: {
            summary: `Doświadczony Full Stack Developer z 5+ letnim doświadczeniem w tworzeniu skalowalnych aplikacji webowych. Specjalizuję się w React, Node.js i architekturze mikroserwisów. Pasjonat czystego kodu i najlepszych praktyk. Szukam możliwości wykorzystania mojej wiedzy technicznej w dynamicznym zespole, gdzie mogę przyczynić się do innowacyjnych projektów i dalej rozwijać swoje umiejętności w ${jobDescription.slice(0, 50)}...`,
            skills: [
                { name: "React & TypeScript", level: "Expert" },
                { name: "Node.js & Express", level: "Advanced" },
                { name: "PostgreSQL & MongoDB", level: "Advanced" },
                { name: "Docker & CI/CD", level: "Intermediate" },
                { name: "AWS & Cloud Services", level: "Intermediate" },
                { name: "Kubernetes (learning)", level: "Beginner" }
            ]
        }
    };
};

interface AiAssistantProps {
    getValues: UseFormGetValues<any>;
    setValue: UseFormSetValue<any>;
    onApply: () => void;
    cvId: string;
    templateId: string;
    onVersionCreated?: () => void; // Callback to invalidate version queries
}

export function AiAssistant({ getValues, setValue, onApply, cvId, templateId, onVersionCreated }: AiAssistantProps) {
    const [jobDescription, setJobDescription] = useState('');
    const [instructions, setInstructions] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AiResponse | null>(null);

    const handleGenerate = async () => {
        if (!jobDescription.trim()) return;

        setIsLoading(true);
        setResult(null);

        try {
            if (DEMO_MODE) {
                // Demo mode: simulate API delay and return mock data
                await new Promise(resolve => setTimeout(resolve, 2000)); // 2s delay for realism
                const mockResponse = getMockAiResponse(jobDescription);
                setResult(mockResponse);
                toast.success('Analiza zakończona (DEMO MODE)', { description: 'Sprawdź sugerowane zmiany.' });
            } else {
                // Real API mode
                const currentData = getValues();

                // Filter context (Privacy NFR-12)
                const cvContext = {
                    jobTitle: currentData.personal?.jobTitle,
                    summary: currentData.summary,
                    experience: currentData.experience,
                    education: currentData.education,
                    skills: currentData.skills,
                    languages: currentData.languages,
                    projects: currentData.projects,
                    interests: currentData.interests
                };

                const response = await generateAiContent({
                    jobDescription,
                    instructions,
                    cvContext
                });

                setResult(response);
                toast.success('Analiza zakończona', { description: 'Sprawdź sugerowane zmiany.' });
            }

        } catch (error: any) {
            console.error(error);
            toast.error('Błąd AI', { description: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    const applyChanges = async () => {
        if (!result || !result.updatedCvData) return;

        try {
            // 1. Create version snapshot BEFORE applying changes
            const currentData = getValues();
            await createVersionSnapshot(cvId, {
                data: currentData,
                templateId,
                description: 'Przed optymalizacją AI'
            });

            // 2. Switch tab FIRST to ensure Editor is visible (critical for Tiptap)
            onApply();

            // 3. Apply changes after a tick to allow Tiptap to mount/measure
            setTimeout(() => {
                const changes = result.updatedCvData;
                Object.entries(changes).forEach(([key, value]) => {
                    setValue(key, value, { shouldDirty: true });
                });

                setResult(null); // Reset state

                // Invalidate version queries to show dropdown immediately
                if (onVersionCreated) {
                    onVersionCreated();
                }

                toast.success('Zastosowano zmiany z AI!', {
                    description: 'Poprzednia wersja została zapisana w historii'
                });
            }, 50);
        } catch (error) {
            console.error('Failed to create version snapshot:', error);
            toast.error('Błąd podczas tworzenia wersji', {
                description: 'Zmiany nie zostały zastosowane'
            });
        }
    };

    return (
        <div className="space-y-6">
            {!result ? (
                // STATE 1: INPUT
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                        <div className="flex items-start gap-3 mb-4">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <Sparkles className="text-primary" size={20} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-foreground mb-1">Asystent AI</h3>
                                <p className="text-sm text-muted-foreground">
                                    Wklej opis stanowiska, a AI zoptymalizuje Twoje CV pod kątem wymagań.
                                </p>
                                {DEMO_MODE && (
                                    <p className="text-xs text-primary mt-2 font-medium">
                                        🎭 Tryb DEMO - używa zamockowanych danych (bez API key)
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Opis stanowiska <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                placeholder="Wklej tutaj opis stanowiska z ogłoszenia..."
                                className="w-full border border-input rounded-lg px-3 py-2 text-sm min-h-[200px] resize-none outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Dodatkowe instrukcje <span className="text-muted-foreground text-xs">(opcjonalne)</span>
                            </label>
                            <textarea
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                                placeholder="np. Podkreśl doświadczenie w pracy zdalnej, dodaj więcej projektów open-source..."
                                className="w-full border border-input rounded-lg px-3 py-2 text-sm min-h-[100px] resize-none outline-none focus:ring-1 focus:ring-ring focus:border-ring transition-all"
                            />
                        </div>

                        <Button
                            onClick={handleGenerate}
                            disabled={!jobDescription.trim() || isLoading}
                            className={cn("w-full transition-all", isLoading && "opacity-100 disabled:opacity-100 cursor-wait")}
                            size="lg"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Analizuję CV...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-5 w-5" />
                                    Uruchom Asystenta AI
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            ) : (
                // STATE 2: RESULTS
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Analysis Summary */}
                    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-lg">Analiza dopasowania</h3>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Dopasowanie:</span>
                                <span className={cn(
                                    "text-2xl font-bold",
                                    result.analysis.matchScore >= 80 ? "text-green-600" :
                                        result.analysis.matchScore >= 60 ? "text-yellow-600" :
                                            "text-red-600"
                                )}>
                                    {result.analysis.matchScore}%
                                </span>
                            </div>
                        </div>

                        {/* Strengths */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <CheckCircle2 className="text-green-600" size={18} />
                                <h4 className="font-medium text-sm">Mocne strony</h4>
                            </div>
                            <ul className="space-y-1 ml-6">
                                {result.analysis.strengths.map((strength, i) => (
                                    <li key={i} className="text-sm text-muted-foreground list-disc">{strength}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Gaps */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="text-yellow-600" size={18} />
                                <h4 className="font-medium text-sm">Braki do uzupełnienia</h4>
                            </div>
                            <ul className="space-y-1 ml-6">
                                {result.analysis.gaps.map((gap, i) => (
                                    <li key={i} className="text-sm text-muted-foreground list-disc">{gap}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Recommendations */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="text-primary" size={18} />
                                <h4 className="font-medium text-sm">Rekomendacje</h4>
                            </div>
                            <ul className="space-y-1 ml-6">
                                {result.analysis.recommendations.map((rec, i) => (
                                    <li key={i} className="text-sm text-muted-foreground list-disc">{rec}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Proposed Changes Review */}
                    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="text-primary" size={18} />
                            <h3 className="font-semibold text-lg">Proponowane Zmiany</h3>
                        </div>

                        {/* Summary Diff */}
                        {result.updatedCvData.summary && result.updatedCvData.summary !== getValues().summary && (
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Podsumowanie</h4>
                                <div className="bg-muted/30 p-4 rounded-lg border border-border">
                                    <DiffViewer
                                        oldText={((typeof getValues().summary === 'object' ? (getValues().summary as any)?.value : getValues().summary) || '') as string}
                                        newText={result.updatedCvData.summary as string}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Experience Diff */}
                        {result.updatedCvData.experience && result.updatedCvData.experience.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Doświadczenie</h4>
                                <div className="space-y-3">
                                    {result.updatedCvData.experience.map((newItem: any, index: number) => {
                                        const currentExp = getValues().experience || [];
                                        // Try to find match by ID first, then loose match by role+company
                                        const oldItem = currentExp.find((e: any) => e.id === newItem.id)
                                            || currentExp.find((e: any) => e.jobTitle === newItem.jobTitle && e.employer === newItem.company)
                                            || currentExp[index];

                                        // Skip if description is identical
                                        if (newItem.description === oldItem?.description) return null;
                                        if (!oldItem && !newItem.description) return null;

                                        return (
                                            <div key={index} className="bg-muted/30 p-4 rounded-lg border border-border">
                                                <div className="mb-2 text-xs font-semibold text-muted-foreground">
                                                    {newItem.jobTitle} @ {newItem.company}
                                                </div>
                                                <DiffViewer
                                                    oldText={oldItem?.description || ''}
                                                    newText={newItem.description}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="space-y-3 pt-2">
                        <div className="flex gap-3">
                            <Button
                                onClick={applyChanges}
                                className="flex-1 shadow-md hover:scale-[1.02] transition-transform"
                                size="lg"
                            >
                                <CheckCircle2 className="mr-2 h-5 w-5" />
                                Zatwierdź i Zastosuj
                            </Button>
                            <Button
                                onClick={() => setResult(null)}
                                variant="outline"
                                size="lg"
                            >
                                <RotateCcw className="mr-2 h-5 w-5" />
                                Odrzuć
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                            💡 Utworzymy nową wersję CV dopiero po zatwierdzeniu zmian.
                        </p>
                    </div>

                </div>
            )}
        </div>
    );
}
