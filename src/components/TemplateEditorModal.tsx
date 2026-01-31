import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Renderer } from './Renderer';
import { Template, createTemplate, updateTemplate } from '../lib/api';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toJpeg } from 'html-to-image';
import { LayoutTemplate, Save, X, Eye, Code } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { cn } from '../lib/utils';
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

interface TemplateEditorModalProps {
    template?: Template | null;
    open: boolean;
    onClose: () => void;
}

// Dummy data for live preview
const PREVIEW_DATA = {
    personal: {
        firstName: 'Jan',
        lastName: 'Kowalski',
        jobTitle: 'Senior Fullstack Developer',
        email: 'jan.kowalski@example.com',
        phone: '+48 123 456 789',
        location: 'Warszawa, Polska'
    },
    summary: 'Doświadczony programista z 10-letnim stażem w budowaniu skalowalnych aplikacji webowych. Ekspert w React, Node.js i architekturze chmurowej.',
    experience: [
        {
            jobTitle: 'Lead Developer',
            employer: 'Tech Solutions Sp. z o.o.',
            startDate: '01.2020',
            endDate: 'Obecnie',
            description: '<p>Zalety pracy w tej firmie:</p><ul><li>Budowa platformy e-commerce</li><li>Zarządzanie zespołem 5 osób</li></ul>'
        },
        {
            jobTitle: 'Senior React Developer',
            employer: 'Software House',
            startDate: '06.2016',
            endDate: '12.2019',
            description: 'Implementacja nowoczesnych interfejsów użytkownika.'
        }
    ],
    education: [
        {
            school: 'Politechnika Warszawska',
            degree: 'Magister Informatyki',
            startDate: '2011',
            endDate: '2016'
        }
    ],
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    languages: ['Polski (Native)', 'Angielski (C1)'],
    projects: [
        {
            name: 'CheddarCV',
            description: 'Generator CV typu Open Source.'
        }
    ],
    certifications: [
        {
            name: 'AWS Certified Solutions Architect',
            issuer: 'Amazon Web Services',
            date: '2023'
        }
    ],
    interests: '<p>Fotografia krajobrazowa, wspinaczka górska, nowe technologie.</p>',
    gdpr: 'Wyrażam zgodę na przetwarzanie moich danych osobowych dla potrzeb niezbędnych do realizacji procesu rekrutacji (zgodnie z ustawą z dnia 10 maja 2018 roku o ochronie danych osobowych (Dz. Ustaw z 2018, poz. 1000) oraz zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 z dnia 27 kwietnia 2016 r. w sprawie ochrony osób fizycznych w związku z przetwarzaniem danych osobowych i w sprawie swobodnego przepływu takich danych oraz uchylenia dyrektywy 95/46/WE (RODO)).'
};

export function TemplateEditorModal({ template, open, onClose }: TemplateEditorModalProps) {
    const queryClient = useQueryClient();
    const previewContainerRef = useRef<HTMLDivElement>(null);
    const cvPageRef = useRef<HTMLDivElement>(null);
    const [showUnsavedAlert, setShowUnsavedAlert] = useState(false);

    const { register, handleSubmit, watch, reset, setValue, formState } = useForm({
        defaultValues: {
            name: '',
            html: '',
            css: ''
        }
    });

    useEffect(() => {
        if (template) {
            reset({
                name: template.name,
                html: template.html,
                css: template.css
            });
        } else {
            reset({
                name: 'Nowy Szablon',
                html: '<div class="cv-page">\n  <h1>{{personal.firstName}} {{personal.lastName}}</h1>\n  <h2>{{personal.jobTitle}}</h2>\n</div>',
                css: '.cv-page { padding: 40px; font-family: sans-serif; }'
            });
        }
    }, [template, reset, open]);

    const watchedHtml = watch('html');
    const watchedCss = watch('css');

    const generateThumbnail = async () => {
        if (!cvPageRef.current) return null;
        try {
            // Temporarily remove the scale transform to capture at full size
            const originalTransform = cvPageRef.current.style.transform;
            const originalTransformOrigin = cvPageRef.current.style.transformOrigin;

            cvPageRef.current.style.transform = 'none';
            cvPageRef.current.style.transformOrigin = 'initial';

            // Wait a bit for the DOM to settle
            await new Promise(resolve => setTimeout(resolve, 100));

            // Capture at reduced resolution for thumbnail
            const dataUrl = await toJpeg(cvPageRef.current, {
                quality: 0.7,
                pixelRatio: 0.3, // Scale down to ~30% for thumbnail
                backgroundColor: '#ffffff'
            });

            // Restore the original transform
            cvPageRef.current.style.transform = originalTransform;
            cvPageRef.current.style.transformOrigin = originalTransformOrigin;

            const base64 = dataUrl.split(',')[1];
            return {
                mimeType: 'image/jpeg',
                base64: base64
            };
        } catch (error) {
            console.error('Thumbnail generation failed:', error);
            return null;
        }
    };

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            const thumbnail = await generateThumbnail();
            const payload = { ...data, thumbnail };
            if (template) {
                return updateTemplate(template.id, payload);
            } else {
                return createTemplate(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['templates'] });
            toast.success(template ? 'Zaktualizowano szablon' : 'Utworzono szablon');
            onClose();
        },
        onError: (err: any) => {
            toast.error('Błąd zapisu', { description: err.message });
        }
    });


    const handleClose = () => {
        if (formState.isDirty) {
            setShowUnsavedAlert(true);
        } else {
            onClose();
        }
    };

    const confirmClose = () => {
        setShowUnsavedAlert(false);
        onClose();
    };

    return (
        <>
            <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
                <DialogContent className="max-w-[95vw] w-full h-[90vh] sm:max-w-[95vw] flex flex-col p-0 gap-0 overflow-hidden border-none shadow-2xl">
                    <DialogHeader className="p-4 border-b bg-card flex flex-row items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                <LayoutTemplate size={24} />
                            </div>
                            <div>
                                <DialogTitle className="text-xl flex items-center gap-2">
                                    {template ? `Edycja: ${template.name}` : 'Nowy Szablon'}
                                    {template?.isSystem && (
                                        <span className="text-[10px] bg-yellow-500/10 text-yellow-600 px-2 py-0.5 rounded-full border border-yellow-500/20 uppercase tracking-wider font-bold">
                                            Tylko do odczytu
                                        </span>
                                    )}
                                </DialogTitle>
                                <p className="text-xs text-muted-foreground italic">Tryb deweloperski</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 pr-8">
                            {!template?.isSystem && (
                                <Button
                                    onClick={handleSubmit((data) => mutation.mutate(data))}
                                    disabled={mutation.isPending}
                                    className="bg-primary text-primary-foreground gap-2"
                                >
                                    <Save size={18} />
                                    {mutation.isPending ? 'Zapisywanie...' : 'Zapisz'}
                                </Button>
                            )}
                        </div>
                    </DialogHeader>

                    <div className="flex-1 flex overflow-hidden">
                        {/* Left: Editor */}
                        <div className="w-1/2 flex flex-col border-r bg-muted/20 overflow-hidden">
                            <div className="p-4 space-y-4 flex-1 flex flex-col overflow-hidden">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Nazwa Szablonu</label>
                                    <input
                                        {...register('name')}
                                        disabled={!!template?.isSystem}
                                        className="w-full bg-card border border-border px-3 py-2 rounded-md outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                    />
                                </div>

                                <Tabs defaultValue="html" className="flex-1 flex flex-col overflow-hidden">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="html" className="text-xs">HTML (Handlebars)</TabsTrigger>
                                        <TabsTrigger value="css" className="text-xs">CSS (Scoped)</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="html" className="flex-1 overflow-hidden mt-2 border border-border rounded-md relative">
                                        <textarea
                                            {...register('html')}
                                            disabled={!!template?.isSystem}
                                            spellCheck={false}
                                            className="w-full h-full p-4 font-mono text-sm bg-card resize-none outline-none custom-scrollbar disabled:opacity-80 disabled:bg-muted/50"
                                        />
                                        {template?.isSystem && (
                                            <div className="absolute top-2 right-2 px-2 py-1 bg-muted/80 backdrop-blur text-[10px] rounded text-muted-foreground pointer-events-none">
                                                Locked
                                            </div>
                                        )}
                                    </TabsContent>
                                    <TabsContent value="css" className="flex-1 overflow-hidden mt-2 border border-border rounded-md relative">
                                        <textarea
                                            {...register('css')}
                                            disabled={!!template?.isSystem}
                                            spellCheck={false}
                                            className="w-full h-full p-4 font-mono text-sm bg-card resize-none outline-none custom-scrollbar disabled:opacity-80 disabled:bg-muted/50"
                                        />
                                        {template?.isSystem && (
                                            <div className="absolute top-2 right-2 px-2 py-1 bg-muted/80 backdrop-blur text-[10px] rounded text-muted-foreground pointer-events-none">
                                                Locked
                                            </div>
                                        )}
                                    </TabsContent>
                                </Tabs>
                            </div>
                        </div>

                        {/* Right: Preview */}
                        <div className="w-1/2 bg-muted/50 flex items-center justify-center overflow-auto p-8 custom-scrollbar">
                            {/* Wrapper to enforce strict centering sizing */}
                            <div className="relative shadow-2xl bg-white origin-center"
                                style={{ width: 'calc(210mm * 0.5)', height: 'calc(297mm * 0.5)' }}
                                ref={previewContainerRef}>
                                {/* Inner container with scale transform from top-left */}
                                <div
                                    ref={cvPageRef}
                                    style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '210mm', height: '297mm' }}>
                                    <Renderer
                                        html={watchedHtml}
                                        css={watchedCss}
                                        data={PREVIEW_DATA}
                                        scale={1} // We handle scaling in the wrapper now
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={showUnsavedAlert} onOpenChange={setShowUnsavedAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Masz niezapisane zmiany</AlertDialogTitle>
                        <AlertDialogDescription>
                            Jeśli wyjdziesz teraz, Twoje zmiany w szablonie zostaną utracone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Wróć do edycji</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmClose} className="bg-destructive hover:bg-destructive/90">
                            Odrzuć zmiany
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
