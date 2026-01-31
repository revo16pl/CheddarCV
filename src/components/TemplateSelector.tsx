
import { useQuery } from '@tanstack/react-query';
import { getTemplates, Template } from '../lib/api';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button'; // Assuming you have shadcn button or use raw button/className
import { LayoutTemplate, Loader2, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

interface TemplateSelectorProps {
    currentTemplateId: string;
    onSelect: (templateId: string) => void;
}

export function TemplateSelector({ currentTemplateId, onSelect }: TemplateSelectorProps) {
    const { data: templates, isLoading } = useQuery({
        queryKey: ['templates'],
        queryFn: getTemplates,
    });

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <Loader2 className="animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 p-1">
            {templates?.map((template: Template) => (
                <div
                    key={template.id}
                    data-testid="template-option"
                    data-template-name={template.name}
                    className={cn(
                        "group relative border rounded-lg overflow-hidden cursor-pointer transition-colors bg-card",
                        currentTemplateId === template.id ? "ring-2 ring-primary border-primary" : "border-border hover:border-primary/50"
                    )}
                    onClick={() => onSelect(template.id)}
                >
                    {/* Thumbnail Placeholder */}
                    <div className="aspect-[210/297] bg-muted relative">
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-muted/50 p-4 text-center">
                            {template.thumbnail?.base64 ? (
                                <img src={`data:${template.thumbnail.mimeType};base64,${template.thumbnail.base64}`} className="w-full h-full object-cover object-top" />
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <LayoutTemplate size={32} className="opacity-20" />
                                    <span className="font-semibold text-xs text-muted-foreground">{template.name}</span>
                                </div>
                            )}
                        </div>

                        {/* Selected Indicator */}
                        {currentTemplateId === template.id && (
                            <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-sm mx-1 my-1">
                                <Check size={14} />
                            </div>
                        )}

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                    </div>
                    <div className="p-3 bg-card border-t border-border flex items-center justify-between">
                        <h4 className="font-medium text-sm truncate">{template.name}</h4>
                        {template.isSystem && (
                            <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">System</span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
