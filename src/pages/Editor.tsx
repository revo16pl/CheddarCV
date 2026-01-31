import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { ArrowLeft, Save, Plus, Trash2, Download, History, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { getDocument, updateDocument, downloadPdf, getTemplates, listVersions, restoreVersion, type CvVersion } from '../lib/api';
import { cn } from '../lib/utils';
import { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { Renderer } from '../components/Renderer';
import { useBlocker } from 'react-router-dom';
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
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RichTextEditor } from '../components/RichTextEditor';
import { TemplateSelector } from '../components/TemplateSelector';
import { AiAssistant } from '../components/Editor/AiAssistant';
import { VersionDropdown } from '../components/Editor/VersionDropdown';
import { toJpeg } from 'html-to-image';

export function Editor() {
    const { id } = useParams<{ id: string }>();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [fileName, setFileName] = useState('');
    const [activeTab, setActiveTab] = useState("content");

    // UI State
    const [sidebarWidth, setSidebarWidth] = useState(650); // Slightly wider default for Tabs
    const [scale, setScale] = useState(0.9);
    const previewContainerRef = useRef<HTMLDivElement>(null);
    const cvPageRef = useRef<HTMLDivElement>(null);
    const isResizingRef = useRef(false);

    // Auto-scale Preview (Best Fit: Contain)
    useLayoutEffect(() => {
        const calculateScale = () => {
            if (!previewContainerRef.current) return;
            const containerWidth = previewContainerRef.current.offsetWidth;
            const containerHeight = previewContainerRef.current.offsetHeight;

            const padding = 64; // p-8 * 2

            const availableWidth = containerWidth - padding;
            const availableHeight = containerHeight - padding;

            const a4WidthPx = 794; // 210mm @ 96dpi
            const a4HeightPx = 1123; // 297mm @ 96dpi

            // Calculate ratios
            const widthScale = availableWidth / a4WidthPx;
            const heightScale = availableHeight / a4HeightPx;

            // Use the smaller ratio to ensure full containment ("Fit to Page")
            let newScale = Math.min(widthScale, heightScale);

            // Clamp scale broadly
            newScale = Math.min(Math.max(newScale, 0.2), 1.1);

            setScale(newScale);
        };

        const observer = new ResizeObserver(calculateScale);
        if (previewContainerRef.current) {
            observer.observe(previewContainerRef.current);
        }

        // Initial calc
        calculateScale();

        return () => observer.disconnect();
    }, [sidebarWidth]);

    // Sidebar Resizing Logic
    const startResizing = (e: React.MouseEvent) => {
        isResizingRef.current = true;
        window.document.addEventListener('mousemove', handleMouseMove);
        window.document.addEventListener('mouseup', handleMouseUp);
        window.document.body.style.cursor = 'col-resize';
        window.document.body.style.userSelect = 'none';
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isResizingRef.current) return;
        const newWidth = window.innerWidth - e.clientX;
        // Min 350px, Max 800px
        if (newWidth >= 350 && newWidth <= 1200) {
            setSidebarWidth(newWidth);
        }
    };

    const handleMouseUp = () => {
        isResizingRef.current = false;
        window.document.removeEventListener('mousemove', handleMouseMove);
        window.document.removeEventListener('mouseup', handleMouseUp);
        window.document.body.style.cursor = '';
        window.document.body.style.userSelect = '';
    };

    const { data: document, isLoading, isError } = useQuery({
        queryKey: ['document', id],
        queryFn: async () => {
            const doc = await getDocument(id!);
            setFileName(doc.fileName);
            return doc;
        },
        enabled: !!id,
    });

    const { data: allTemplates } = useQuery({
        queryKey: ['templates'],
        queryFn: getTemplates
    });

    const { register, control, handleSubmit, reset, setValue, watch, getValues, formState: { isDirty } } = useForm();

    // Block navigation if form is dirty
    const blocker = useBlocker(
        ({ currentLocation, historyAction }) =>
            isDirty && historyAction !== "REPLACE"
    );
    const photoPreview = watch('personal.photo');

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Plik jest za duży', {
                description: 'Zdjęcie musi być mniejsze niż 2MB.'
            });
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setValue('personal.photo', {
                mimeType: file.type,
                base64: reader.result as string,
                fileName: file.name
            }, { shouldDirty: true });
        };
        reader.readAsDataURL(file);
    };

    // Arrays
    const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({ control, name: "experience" });
    const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({ control, name: "education" });
    const { fields: skillsFields, append: appendSkill, remove: removeSkill } = useFieldArray({ control, name: "skills" });
    const { fields: languagesFields, append: appendLanguage, remove: removeLanguage } = useFieldArray({ control, name: "languages" });
    const { fields: projectsFields, append: appendProject, remove: removeProject } = useFieldArray({ control, name: "projects" });
    const { fields: linksFields, append: appendLink, remove: removeLink } = useFieldArray({ control, name: "personal.links" });

    // Reset form when document loads or updates (e.g. after restore)
    const initializedIdRef = useRef<string | null>(null);
    const lastUpdatedAtRef = useRef<string | null>(null);

    useEffect(() => {
        const hasIdChanged = document?.id !== initializedIdRef.current;
        const hasDateChanged = document?.updatedAt !== lastUpdatedAtRef.current;

        if (document && (hasIdChanged || hasDateChanged)) {
            console.log('🔄 Initializing form with document data', document.id);
            // Switch to content tab when loading new data/version to ensure Tiptap initializes correctly
            setActiveTab("content");
            const personal = document.data.personal || {};
            const experience = Array.isArray(document.data.experience) ? document.data.experience : [];
            const education = Array.isArray(document.data.education) ? document.data.education : [];
            const skills = Array.isArray(document.data.skills) ? document.data.skills : [];
            const languages = Array.isArray(document.data.languages) ? document.data.languages : [];
            const projects = Array.isArray(document.data.projects) ? document.data.projects : [];

            reset({
                personal: {
                    ...personal,
                    links: Array.isArray(personal?.links) ? personal.links : []
                },
                experience,
                education,
                skills,
                languages,
                projects,
                summary: document.data.summary || '',
                interests: document.data.interests || '',
                gdpr: document.data.gdpr || '',
                templateId: document.templateId,
                isReady: document.isReady
            });
            initializedIdRef.current = document.id;
            lastUpdatedAtRef.current = document.updatedAt;
        }
    }, [document, reset]);

    // Warn before closing/refreshing if there are unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const saveMutation = useMutation({
        mutationFn: async (data: any) => {
            if (!document) return;
            const { thumbnail, templateId, isReady, _forceDirty, ...formData } = data;

            const updatedData = {
                ...document.data,
                personal: formData.personal,
                experience: formData.experience,
                education: formData.education,
                skills: formData.skills,
                languages: formData.languages,
                projects: formData.projects,
                summary: formData.summary,
                interests: formData.interests,
                gdpr: formData.gdpr,
            };

            await updateDocument(id!, {
                data: updatedData,
                ...(thumbnail ? { thumbnail } : {}),
                ...(templateId ? { templateId } : {}),
                isReady: !!isReady
            });

            return { ...formData, templateId, isReady };
        },
        onSuccess: (savedData) => {
            queryClient.invalidateQueries({ queryKey: ['documents'] });
            queryClient.invalidateQueries({ queryKey: ['document', id] });
            reset(savedData);
            toast.success('Zapisano zmiany!', { description: 'Twoje CV zostało bezpiecznie zaktualizowane.' });
        },
        onError: (err) => {
            console.error(err);
            toast.error('Błąd zapisu.');
        }
    });

    const generateThumbnail = async () => {
        if (!cvPageRef.current) return null;
        try {
            const originalTransform = cvPageRef.current.style.transform;
            const originalTransformOrigin = cvPageRef.current.style.transformOrigin;
            cvPageRef.current.style.transform = 'none';
            cvPageRef.current.style.transformOrigin = 'initial';
            await new Promise(resolve => setTimeout(resolve, 100));
            const dataUrl = await toJpeg(cvPageRef.current, {
                quality: 0.7,
                pixelRatio: 0.3,
                backgroundColor: '#ffffff',
                cacheBust: true,
            });
            cvPageRef.current.style.transform = originalTransform;
            cvPageRef.current.style.transformOrigin = originalTransformOrigin;
            const base64 = dataUrl.split(',')[1];
            return { mimeType: 'image/jpeg', base64: base64 };
        } catch (error) {
            console.error('Thumbnail generation failed:', error);
            return null;
        }
    };

    const onSubmit = async (data: any) => {
        if (data.isReady) {
            const missing = [];
            if (!data.personal?.firstName?.trim()) missing.push('Imię');
            if (!data.personal?.lastName?.trim()) missing.push('Nazwisko');
            if (!data.personal?.email?.trim()) missing.push('Email');
            if (missing.length > 0) {
                toast.error('Nie można zapisać jako "Gotowe"', { description: `Uzupełnij wymagane pola: ${missing.join(', ')}` });
                return;
            }
        }
        const thumbnail = await generateThumbnail();
        saveMutation.mutate({ ...data, thumbnail });
    };

    const handleDownload = async () => {
        if (!document) return;
        try {
            await saveMutation.mutateAsync(getValues());
            toast.info('Generowanie PDF...');
            await downloadPdf(document.id, document.fileName);
            toast.success('Pobrano PDF!');
        } catch (e) {
            console.error(e);
            toast.error('Błąd generowania PDF');
        }
    };

    if (isLoading) return <div className="flex items-center justify-center h-screen text-muted-foreground">Ładowanie edytora...</div>;
    if (isError) return <div className="flex items-center justify-center h-screen text-destructive">Nie udało się załadować dokumentu.</div>;
    if (!document) return <div className="flex items-center justify-center h-screen text-muted-foreground">Dokument nie istnieje.</div>;

    return (
        <div className="h-screen flex flex-col bg-muted/30 overflow-hidden">
            {/* Header */}
            <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <Link to="/" className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors" title="Wróć do Dashboardu">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <input
                            type="text"
                            value={fileName}
                            onChange={(e) => setFileName(e.target.value)}
                            onBlur={async () => {
                                if (fileName !== document?.fileName) {
                                    await updateDocument(id!, { fileName });
                                    queryClient.invalidateQueries({ queryKey: ['documents'] });
                                }
                            }}
                            className="font-semibold text-card-foreground bg-transparent border-transparent hover:border-input focus:border-ring border rounded px-2 py-1 transition-all outline-none"
                        />
                        <div className="text-xs text-muted-foreground px-2">Ostatni zapis: {new Date(document.updatedAt).toLocaleTimeString()}</div>
                    </div>

                    {/* Version Dropdown */}
                    <VersionDropdown cvId={id!} />
                </div>

                <div className="flex items-center gap-2">
                    <Controller
                        control={control}
                        name="isReady"
                        render={({ field: { value, onChange } }) => (
                            <div className="flex items-center gap-2 px-1 mr-4">
                                <Switch checked={value} onCheckedChange={onChange} />
                                <span className={cn("text-xs font-medium cursor-pointer select-none w-12 text-center", value ? "text-primary" : "text-muted-foreground")} onClick={() => onChange(!value)}>
                                    {value ? "GOTOWE" : "DRAFT"}
                                </span>
                            </div>
                        )}
                    />
                    <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/90 transition-colors shadow-sm">
                        <Download size={16} /> <span>Pobierz PDF</span>
                    </button>
                    <button onClick={handleSubmit(onSubmit)} disabled={!isDirty || saveMutation.isPending} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                        <Save size={16} /> {saveMutation.isPending ? 'Zapisywanie...' : 'Zapisz'}
                    </button>
                </div>
            </header>

            {/* Split View */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel: Preview */}
                <div id="preview-section" ref={previewContainerRef} className="flex-1 min-w-0 bg-muted/30 p-8 flex items-start justify-center overflow-auto custom-scrollbar">
                    {(() => {
                        const currentTemplateId = watch('templateId');
                        const activeTemplate = allTemplates?.find(t => t.id === currentTemplateId) || document.template;
                        if (activeTemplate) {
                            return <Renderer ref={cvPageRef} html={activeTemplate.html} css={activeTemplate.css} data={watch()} scale={scale} />;
                        }
                        return <div className="text-muted-foreground">Ładowanie szablonu...</div>;
                    })()}
                </div>

                {/* Right Panel: Tabs */}
                <div style={{ width: sidebarWidth }} className="bg-card border-l border-border flex flex-col shadow-xl z-10 relative">
                    <div onMouseDown={startResizing} className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/50 transition-colors z-50" />

                    <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="content" className="flex flex-col h-full w-full">
                        <div className="p-4 border-b border-border bg-card">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="content">Treść</TabsTrigger>
                                <TabsTrigger value="template">Szablon</TabsTrigger>
                                <TabsTrigger value="ai">Asystent AI</TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <TabsContent value="content" className="m-0 space-y-6">
                                <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                                    {/* Personal Info */}
                                    <section className="space-y-6">
                                        <div className="flex items-center gap-4 p-3 border border-dashed border-border rounded-lg bg-muted/20">
                                            <div className="relative w-16 h-16 shrink-0 rounded-full overflow-hidden bg-muted flex items-center justify-center border border-border">
                                                {photoPreview?.base64 ? <img src={photoPreview.base64} className="w-full h-full object-cover" /> : <span className="text-xs text-muted-foreground">Brak</span>}
                                            </div>
                                            <div className="flex-1">
                                                <label className="block text-xs font-medium text-foreground mb-1">Zdjęcie</label>
                                                <input type="file" accept="image/png, image/jpeg" onChange={handlePhotoUpload} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
                                            </div>
                                            {photoPreview && <button type="button" onClick={() => setValue('personal.photo', null, { shouldDirty: true })} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 size={16} /></button>}
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <input {...register('personal.firstName')} placeholder="Imię" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />
                                            <input {...register('personal.lastName')} placeholder="Nazwisko" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />
                                        </div>
                                        <input {...register('personal.jobTitle')} placeholder="Tytuł zawodowy (np. Senior UX)" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />
                                        <div className="grid grid-cols-2 gap-4">
                                            <input {...register('personal.email')} placeholder="Email" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />
                                            <input {...register('personal.phone')} placeholder="Telefon" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />
                                        </div>
                                        <input {...register('personal.location')} placeholder="Lokalizacja" className="input-field border border-input rounded px-3 py-2 text-sm w-full" />

                                        {/* Links */}
                                        <div>
                                            <div className="flex justify-between mb-2"><label className="text-xs font-medium">Linki</label><button type="button" onClick={() => appendLink({ label: '', url: '' })} className="text-xs text-primary flex gap-1"><Plus size={12} /> Link</button></div>
                                            <div className="space-y-2">
                                                {linksFields.map((f, i) => (
                                                    <div key={f.id} className="flex gap-2">
                                                        <input {...register(`personal.links.${i}.label`)} placeholder="Label" className="input-field border border-input rounded px-2 py-1 text-xs flex-1" />
                                                        <input {...register(`personal.links.${i}.url`)} placeholder="URL" className="input-field border border-input rounded px-2 py-1 text-xs flex-[2]" />
                                                        <button type="button" onClick={() => removeLink(i)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </section>

                                    <hr className="border-border" />

                                    {/* Summary */}
                                    <section>
                                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Podsumowanie</h3>
                                        <Controller control={control} name="summary" render={({ field }) => (
                                            <RichTextEditor value={typeof field.value === 'string' ? field.value : field.value?.value || ''} onChange={(val) => field.onChange(val)} placeholder="Opisz swoje cele..." />
                                        )} />
                                    </section>

                                    {/* Experience */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center"><h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Doświadczenie</h3><button type="button" onClick={() => appendExperience({ jobTitle: '', employer: '', startDate: '', endDate: '', description: '', isCurrent: false })} className="text-xs text-primary font-medium flex gap-1"><Plus size={14} /> Dodaj</button></div>
                                        {experienceFields.map((f, i) => (
                                            <div key={f.id} className="p-4 bg-muted/50 rounded-lg border border-border space-y-3 relative group">
                                                <button type="button" onClick={() => removeExperience(i)} className="absolute top-2 right-2 p-1.5 rounded-md bg-secondary border border-border text-muted-foreground hover:text-destructive-foreground hover:bg-destructive hover:border-destructive opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16} /></button>
                                                <input {...register(`experience.${i}.jobTitle`)} placeholder="Stanowisko" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <input {...register(`experience.${i}.employer`)} placeholder="Pracodawca" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input {...register(`experience.${i}.startDate`)} placeholder="Od (MM/YYYY)" className="input-field border border-input rounded px-2 py-1.5 text-sm" />
                                                    <input {...register(`experience.${i}.endDate`)} placeholder="Do (MM/YYYY)" className="input-field border border-input rounded px-2 py-1.5 text-sm" />
                                                </div>
                                                <Controller control={control} name={`experience.${i}.description`} render={({ field }) => (
                                                    <RichTextEditor value={typeof field.value === 'string' ? field.value : field.value?.value || ''} onChange={(val) => field.onChange(val)} />
                                                )} />
                                            </div>
                                        ))}
                                    </section>

                                    {/* Education */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center"><h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Edukacja</h3><button type="button" onClick={() => appendEducation({ school: '', degree: '', startDate: '', endDate: '' })} className="text-xs text-primary font-medium flex gap-1"><Plus size={14} /> Dodaj</button></div>
                                        {educationFields.map((f, i) => (
                                            <div key={f.id} className="p-4 bg-muted/50 rounded-lg border border-border space-y-3 relative group">
                                                <button type="button" onClick={() => removeEducation(i)} className="absolute top-2 right-2 p-1.5 rounded-md bg-secondary border border-border text-muted-foreground hover:text-destructive-foreground hover:bg-destructive hover:border-destructive opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16} /></button>
                                                <input {...register(`education.${i}.school`)} placeholder="Szkoła" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <input {...register(`education.${i}.degree`)} placeholder="Kierunek / Stopień" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input {...register(`education.${i}.startDate`)} placeholder="Od" className="input-field border border-input rounded px-2 py-1.5 text-sm" />
                                                    <input {...register(`education.${i}.endDate`)} placeholder="Do" className="input-field border border-input rounded px-2 py-1.5 text-sm" />
                                                </div>
                                            </div>
                                        ))}
                                    </section>

                                    {/* Skills */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center"><h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Umiejętności</h3><button type="button" onClick={() => appendSkill({ name: '' })} className="text-xs text-primary font-medium flex gap-1"><Plus size={14} /> Dodaj</button></div>
                                        <div className="grid grid-cols-2 gap-2">
                                            {skillsFields.map((f, i) => (
                                                <div key={f.id} className="flex gap-1">
                                                    <input {...register(`skills.${i}.name`)} placeholder="np. React" className="input-field border border-input rounded px-2 py-1 text-sm flex-1" />
                                                    <button type="button" onClick={() => removeSkill(i)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* Projects */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center"><h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Projekty</h3><button type="button" onClick={() => appendProject({ name: '', role: '', description: '' })} className="text-xs text-primary font-medium flex gap-1"><Plus size={14} /> Dodaj</button></div>
                                        {projectsFields.map((f, i) => (
                                            <div key={f.id} className="p-4 bg-muted/50 rounded-lg border border-border space-y-3 relative group">
                                                <button type="button" onClick={() => removeProject(i)} className="absolute top-2 right-2 p-1.5 rounded-md bg-secondary border border-border text-muted-foreground hover:text-destructive-foreground hover:bg-destructive hover:border-destructive opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16} /></button>
                                                <input {...register(`projects.${i}.name`)} placeholder="Nazwa Projektu" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <input {...register(`projects.${i}.role`)} placeholder="Rola" className="input-field w-full border border-input rounded px-2 py-1.5 text-sm" />
                                                <Controller control={control} name={`projects.${i}.description`} render={({ field }) => (
                                                    <RichTextEditor value={typeof field.value === 'string' ? field.value : field.value?.value || ''} onChange={(val) => field.onChange(val)} />
                                                )} />
                                            </div>
                                        ))}
                                    </section>

                                    {/* Languages */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center"><h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Języki</h3><button type="button" onClick={() => appendLanguage({ name: '', level: '' })} className="text-xs text-primary font-medium flex gap-1"><Plus size={14} /> Dodaj</button></div>
                                        {languagesFields.map((f, i) => (
                                            <div key={f.id} className="flex gap-2">
                                                <input {...register(`languages.${i}.name`)} placeholder="Język" className="input-field border border-input rounded px-2 py-1 text-sm flex-1" />
                                                <input {...register(`languages.${i}.level`)} placeholder="Poziom" className="input-field border border-input rounded px-2 py-1 text-sm w-24" />
                                                <button type="button" onClick={() => removeLanguage(i)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                                            </div>
                                        ))}
                                    </section>

                                    {/* Interests */}
                                    <section>
                                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Zainteresowania</h3>
                                        <textarea
                                            {...register('interests')}
                                            placeholder="np. Alpinizm, fotografia, szachy..."
                                            className="input-field w-full border border-input rounded px-3 py-2 text-sm resize-none"
                                            rows={3}
                                        />
                                    </section>

                                    {/* GDPR */}
                                    <section>
                                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Klauzula RODO</h3>
                                        <textarea
                                            {...register('gdpr')}
                                            placeholder="Wyrażam zgodę na przetwarzanie moich danych osobowych..."
                                            className="input-field w-full border border-input rounded px-3 py-2 text-sm resize-none"
                                            rows={3}
                                        />
                                    </section>

                                </form>
                            </TabsContent>

                            <TabsContent value="template" className="m-0">
                                <TemplateSelector
                                    currentTemplateId={watch('templateId')}
                                    onSelect={(templateId) => {
                                        setValue('templateId', templateId, { shouldDirty: true });
                                        toast.success('Zmieniono szablon');
                                    }}
                                />
                            </TabsContent>

                            <TabsContent value="ai" className="m-0">
                                <AiAssistant
                                    getValues={getValues}
                                    setValue={setValue}
                                    onApply={() => setActiveTab("content")}
                                    cvId={id!}
                                    templateId={watch('templateId')}
                                    onVersionCreated={() => {
                                        queryClient.invalidateQueries({ queryKey: ['versions', id] });
                                    }}
                                />
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </div>

            {/* Unsaved Changes Dialog */}
            <AlertDialog open={blocker.state === "blocked"}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Niezapisane zmiany</AlertDialogTitle>
                        <AlertDialogDescription>
                            Masz niezapisane zmiany. Czy chcesz je zapisać przed wyjściem?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => blocker.reset?.()}>
                            Anuluj
                        </AlertDialogCancel>
                        <Button
                            variant="outline"
                            onClick={() => {
                                blocker.proceed?.();
                            }}
                        >
                            Odrzuć zmiany
                        </Button>
                        <AlertDialogAction
                            onClick={async () => {
                                await handleSubmit(onSubmit)();
                                blocker.proceed?.();
                            }}
                        >
                            Zapisz i wyjdź
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
