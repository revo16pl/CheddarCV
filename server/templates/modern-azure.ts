
export const MODERN_AZURE_TEMPLATE = {
    name: 'Modern Azure',
    html: `
<article class="cv-document">
    <header class="cv-header">
        <div class="header-left">
            <h1 class="user-name">{{personal.firstName}} {{personal.lastName}}</h1>
            <h2 class="user-title">{{personal.jobTitle}}</h2>
        </div>
        <div class="header-right">
            <div class="contact-grid">
                {{#if personal.email}}<div class="contact-item"><span>Email:</span> {{personal.email}}</div>{{/if}}
                {{#if personal.phone}}<div class="contact-item"><span>Tel:</span> {{personal.phone}}</div>{{/if}}
                {{#if personal.location}}<div class="contact-item"><span>Loc:</span> {{personal.location}}</div>{{/if}}
            </div>
        </div>
    </header>

    <div class="cv-content-grid">
        <main class="main-col">
            {{#if summary}}
            <section class="cv-section">
                <h3 class="section-title">Professional Summary</h3>
                <div class="rich-text">{{{summary}}}</div>
            </section>
            {{/if}}

            {{#if experience.length}}
            <section class="cv-section">
                <h3 class="section-title">Professional Experience</h3>
                {{#each experience}}
                <div class="job-item">
                    <div class="job-header">
                        <span class="job-role">{{jobTitle}}</span>
                        <span class="job-date">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
                    </div>
                    <div class="job-company">{{employer}}</div>
                    <div class="rich-text job-desc">{{{description}}}</div>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if projects.length}}
            <section class="cv-section">
                <h3 class="section-title">Key Projects</h3>
                {{#each projects}}
                <div class="project-item">
                    <div class="project-header">
                        <span class="project-name">{{name}}</span>
                        {{#if link}}<a href="{{link}}" class="project-link">Link</a>{{/if}}
                    </div>
                    <div class="project-role">{{role}}</div>
                    <div class="rich-text project-desc">{{{description}}}</div>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if interests}}
            <section class="cv-section">
                <h3 class="section-title">Interests</h3>
                <div class="rich-text">{{{interests}}}</div>
            </section>
            {{/if}}
        </main>

        <aside class="sidebar-col">
            {{#if personal.photo}}
            <div class="photo-wrapper">
                <img src="{{personal.photo.base64}}" alt="Profile" />
            </div>
            {{/if}}

            {{#if personal.links.length}}
            <section class="cv-section">
                <h4 class="sidebar-title">Links</h4>
                {{#each personal.links}}
                <div class="sidebar-item">
                    <strong>{{label}}</strong>
                    <a href="{{url}}" target="_blank">Link</a>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if skills.length}}
            <section class="cv-section">
                <h4 class="sidebar-title">Skills</h4>
                <div class="skills-list">
                    {{#each skills}}
                    <div class="skill-entry">
                        <span class="skill-name">{{name}}</span>
                        {{#if level}}<span class="skill-level">{{level}}</span>{{/if}}
                    </div>
                    {{/each}}
                </div>
            </section>
            {{/if}}

            {{#if education.length}}
            <section class="cv-section">
                <h4 class="sidebar-title">Education</h4>
                {{#each education}}
                <div class="edu-item">
                    <div class="edu-school">{{school}}</div>
                    <div class="edu-degree">{{degree}}</div>
                    <div class="edu-date">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if languages.length}}
            <section class="cv-section">
                <h4 class="sidebar-title">Languages</h4>
                {{#each languages}}
                <div class="sidebar-item">
                    <span>{{name}}</span>
                    <span class="item-meta">{{level}}</span>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if certifications.length}}
            <section class="cv-section">
                <h4 class="sidebar-title">Certifications</h4>
                {{#each certifications}}
                <div class="sidebar-item cert-item">
                    <span class="cert-name">{{name}}</span>
                    <span class="cert-meta">{{issuer}} {{#if date}}({{date}}){{/if}}</span>
                </div>
                {{/each}}
            </section>
            {{/if}}
        </aside>
    </div>

    {{#if gdpr}}
    <footer class="cv-footer">
        <div class="gdpr-text">{{gdpr}}</div>
    </footer>
    {{/if}}
</article>`,
    css: `
.cv-document {
    padding: 40px;
    font-family: 'Inter', system-ui, sans-serif;
    color: #1e293b; /* Slate 800 - Explicit Dark Color */
    line-height: 1.6;
    background: white;
    min-height: 297mm;
}
.cv-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 3px solid #2563eb;
    padding-bottom: 20px;
    margin-bottom: 30px;
}
.user-name {
    font-size: 36px;
    font-weight: 800;
    margin: 0;
    color: #1e3a8a;
    letter-spacing: -0.02em;
}
.user-title {
    font-size: 18px;
    font-weight: 500;
    color: #64748b;
    margin: 4px 0 0;
}
.contact-grid {
    text-align: right;
    font-size: 12px;
}
.contact-item span {
    font-weight: 700;
    color: #2563eb;
    margin-right: 4px;
}
.cv-content-grid {
    display: grid;
    grid-template-columns: 1fr 220px;
    gap: 40px;
}
.section-title {
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    color: #2563eb;
    margin-bottom: 12px;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 4px;
    margin-top: 5px;
}
.sidebar-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    color: #1e3a8a;
    margin: 0 0 10px;
}
.job-item, .project-item {
    margin-bottom: 20px;
}
.job-header, .project-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
}
.job-role, .project-name {
    font-weight: 700;
    font-size: 15px;
    color: #0f172a;
}
.job-date, .project-link {
    font-size: 11px;
    color: #64748b;
}
.job-company, .project-role {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
}
.photo-wrapper {
    width: 140px;
    height: 140px;
    margin-bottom: 20px;
    border-radius: 8px;
    overflow: hidden;
    background: #f1f5f9;
}
.photo-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.skill-entry {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    margin-bottom: 4px;
    padding: 4px 0;
    border-bottom: 1px dotted #e2e8f0;
}
.edu-item {
    margin-bottom: 12px;
}
.edu-school {
    font-weight: 700;
    font-size: 13px;
}
.edu-degree {
    font-size: 12px;
}
.edu-date {
    font-size: 10px;
    color: #64748b;
}
.sidebar-item {
    font-size: 12px;
    margin-bottom: 6px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
}
.sidebar-item a { color: #2563eb; text-decoration: none; }
.rich-text { font-size: 12px; color: #334155; }
.cv-footer { margin-top: 40px; padding-top: 10px; border-top: 1px solid #e2e8f0; }
.gdpr-text { font-size: 9px; color: #94a3b8; text-align: justify; }
.cert-item { flex-direction: column; gap: 2px; }
.cert-name { font-weight: 600; }
.cert-meta { font-size: 11px; color: #64748b; }
`
};
