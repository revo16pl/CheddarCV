export interface LinkItem {
    id?: string;
    label: string;
    url: string;
}

export interface PhotoAsset {
    mimeType: string;
    base64: string;
    fileName?: string;
}

export interface PersonalInfo {
    firstName: string;
    lastName: string;
    jobTitle: string;
    phone: string;
    email: string;
    location: string;
    links: LinkItem[];
    photo?: PhotoAsset | null;
}

export interface RichText {
    format: 'html';
    value: string;
}

export interface ExperienceItem {
    id?: string;
    company: string; // Used in template as 'employer' often, need standardization
    employer?: string; // Alias for company to match some templates
    title?: string; // Alias for position
    jobTitle: string;
    position?: string; // Alias
    location: string;
    startMonth: string; // YYYY-MM
    endMonth?: string; // YYYY-MM
    startDate?: string; // Alias for startMonth
    endDate?: string; // Alias for endMonth
    isCurrent: boolean;
    description: RichText | string; // Allow string for legacy/simple compat
}

export interface EducationItem {
    id?: string;
    school: string;
    degree: string;
    fieldOfStudy: string;
    startMonth: string;
    endMonth?: string;
    startDate?: string;
    endDate?: string;
    isCurrent: boolean;
    description?: RichText | string;
}

export interface SkillItem {
    id?: string;
    name: string;
    level?: string;
}

export interface LanguageItem {
    id?: string;
    name: string;
    level: string;
}

export interface ProjectItem {
    id?: string;
    name: string;
    role: string;
    description: RichText | string;
    link?: string;
}

export interface CertificationItem {
    id?: string;
    name: string;
    issuer: string;
    date: string;
}

export interface CvData {
    personal: PersonalInfo;
    summary: RichText | string;
    experience: ExperienceItem[];
    education: EducationItem[];
    skills: SkillItem[];
    languages: LanguageItem[];
    projects: ProjectItem[];
    certifications?: CertificationItem[]; // Optional
    interests?: RichText | string; // Optional
    gdpr?: string; // Optional
}

export interface CvDocument {
    id: string;
    fileName: string;
    isReady: boolean;
    templateId: string;
    createdAt: string;
    updatedAt: string;
    data: CvData;
    thumbnail?: {
        base64: string;
        mimeType: string;
    } | null;
}

export interface Template {
    id: string;
    name: string;
    html: string;
    css: string;
    thumbnail?: { mimeType: string; base64: string } | null;
    isSystem?: boolean;
}

// AI Specific Types
export interface AiCvContext {
    jobTitle: string;
    summary: RichText | string;
    experience: ExperienceItem[];
    education: EducationItem[];
    skills: SkillItem[];
    languages: LanguageItem[];
    projects: ProjectItem[];
}

export interface BullshitIssue {
    message: string;
    section?: string;
    fieldPath?: string;
}

export interface AiResponse {
    analysis: {
        matchScore: number;
        strengths: string[];
        gaps: string[];
        recommendations: string[];
    };
    updatedCvData: Partial<CvData>;
    bullshit?: BullshitIssue[]; // Optional for backwards compatibility
}
