import { CvDocument, CvData, AiResponse, AiCvContext, Template } from '../types/cv';

// This file acts as the "Bridge" between the Frontend (React) and the Backend (Node.js/Fastify).
// All HTTP requests (GET, POST, PUT, DELETE) are defined here.
// Re-export for convenience if needed, or just use from types
export type { CvDocument, CvData, Template };

// Fetches the list of all CVs from the server
export async function fetchDocuments(): Promise<CvDocument[]> {
    // '/api/documents' is the endpoint defined in server/routes/documents.ts
    const res = await fetch('/api/documents');
    if (!res.ok) throw new Error('Failed to fetch documents');
    return res.json();
}

export async function createDocument(): Promise<{ id: string }> {
    const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    });
    if (!res.ok) throw new Error('Failed to create document');
    return res.json();
}

export async function getDocument(id: string): Promise<CvDocument & { template: any }> {
    const res = await fetch(`/api/documents/${id}`);
    if (!res.ok) throw new Error('Failed to fetch document');
    return res.json();
}

export async function updateDocument(id: string, payload: Partial<CvDocument> & { data?: Partial<CvData> }): Promise<void> {
    const res = await fetch(`/api/documents/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update document');
}

export async function downloadPdf(id: string, fileName: string): Promise<void> {
    const res = await fetch(`/api/documents/${id}/export`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to download PDF');

    // Trigger download blob
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

export async function duplicateDocument(id: string): Promise<{ id: string }> {
    const res = await fetch(`/api/documents/${id}/duplicate`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to duplicate document');
    return res.json();
}

export async function deleteDocument(id: string): Promise<void> {
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete document');
}

export async function getTemplates(): Promise<Template[]> {
    const res = await fetch('/api/templates');
    if (!res.ok) throw new Error('Failed to fetch templates');
    return res.json();
}

export async function createTemplate(payload: Partial<Template>): Promise<{ id: string }> {
    const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create template');
    return res.json();
}

export async function updateTemplate(id: string, payload: Partial<Template>): Promise<void> {
    const res = await fetch(`/api/templates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update template');
}

export async function deleteTemplate(id: string): Promise<void> {
    const res = await fetch(`/api/templates/${id}`, {
        method: 'DELETE'
    });
    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to delete template');
    }
}

// --- Settings API ---

export async function getSettings(): Promise<{ apiKey: string }> {
    const res = await fetch('/api/settings');
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
}

export async function updateSettings(apiKey: string): Promise<void> {
    const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
    });
    if (!res.ok) throw new Error('Failed to update settings');
}

// --- AI API ---

export async function generateAiContent(payload: {
    jobDescription: string;
    instructions: string;
    cvContext: Partial<AiCvContext>;
}): Promise<AiResponse> {
    const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate content');
    }
    return res.json();
}

// --- CV Versions API ---

export interface CvVersion {
    id: string;
    versionNumber: number;
    createdAt: string;
    description: string;
    preview: {
        summary: string;
        skillsCount: number;
        experienceCount: number;
    };
}

export async function createVersionSnapshot(cvId: string, payload: {
    data: any;
    templateId: string;
    description?: string;
}): Promise<{ versionId: string; versionNumber: number; createdAt: string }> {
    const res = await fetch(`/api/cv/${cvId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create version snapshot');
    }
    return res.json();
}

export async function listVersions(cvId: string): Promise<{ versions: CvVersion[] }> {
    const res = await fetch(`/api/cv/${cvId}/versions`);

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch versions');
    }
    return res.json();
}

export async function restoreVersion(cvId: string, versionId: string): Promise<{ success: boolean; restoredData: any }> {
    const res = await fetch(`/api/cv/${cvId}/versions/${versionId}/restore`, {
        method: 'POST'
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to restore version');
    }
    return res.json();
}
