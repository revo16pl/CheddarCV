
export const CREATIVE_SLATE_TEMPLATE = {
    name: 'Creative Slate',
    html: `
<article class="cv-document creative-slate">
    <aside class="side-bar">
        {{#if personal.photo}}
        <div class="user-photo">
            <img src="{{personal.photo.base64}}" />
        </div>
        {{/if}}

        <div class="sidebar-content">
            <section class="side-section">
                <h3 class="side-head">Contact</h3>
                <div class="side-info">
                    {{#if personal.email}}<div class="info-line"><strong>E:</strong> {{personal.email}}</div>{{/if}}
                    {{#if personal.phone}}<div class="info-line"><strong>P:</strong> {{personal.phone}}</div>{{/if}}
                    {{#if personal.location}}<div class="info-line"><strong>L:</strong> {{personal.location}}</div>{{/if}}
                </div>
            </section>

            {{#if skills}}
            <section class="side-section">
                <h3 class="side-head">Key Skills</h3>
                <div class="badge-grid">
                    {{#each skills}}
                    <div class="skill-badge">{{name}}{{#if level}} ({{level}}){{/if}}</div>
                    {{/each}}
                </div>
            </section>
            {{/if}}

            {{#if languages}}
            <section class="side-section">
                <h3 class="side-head">Languages</h3>
                {{#each languages}}
                <div class="lang-row">
                    <span>{{name}}</span>
                    <span class="level-dot">{{level}}</span>
                </div>
                {{/each}}
            </section>
            {{/if}}

            {{#if personal.links.length}}
            <section class="side-section">
                <h3 class="side-head">Links</h3>
                {{#each personal.links}}
                <a href="{{url}}" class="link-btn" target="_blank">{{label}}</a>
                {{/each}}
            </section>
            {{/if}}
            
            {{#if certifications}}
            <section class="side-section">
                <h3 class="side-head">Certifications</h3>
                {{#each certifications}}
                <div class="cert-row">
                    <div class="cert-title">{{name}}</div>
                    <div class="cert-det">{{issuer}} {{#if date}}({{date}}){{/if}}</div>
                </div>
                {{/each}}
            </section>
            {{/if}}
        </div>
    </aside>

    <main class="main-body">
        <header class="main-header">
            <h1 class="name-text">{{personal.firstName}} {{personal.lastName}}</h1>
            <p class="title-text">{{personal.jobTitle}}</p>
        </header>

        {{#if summary}}
        <section class="body-section">
            <h2 class="body-head">Approach</h2>
            <div class="rich-text">{{{summary}}}</div>
        </section>
        {{/if}}

        {{#if experience}}
        <section class="body-section">
            <h2 class="body-head">Trajectory</h2>
            {{#each experience}}
            <div class="exp-block">
                <div class="exp-top">
                    <span class="exp-role">{{jobTitle}}</span>
                    <span class="exp-company">{{employer}}</span>
                </div>
                <div class="exp-date">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
                <div class="rich-text exp-desc">{{{description}}}</div>
            </div>
            {{/each}}
        </section>
        {{/if}}

        {{#if projects}}
        <section class="body-section">
            <h2 class="body-head">Projects</h2>
            <div class="proj-grid">
                {{#each projects}}
                <div class="proj-card">
                    <h4 class="proj-title">{{name}}</h4>
                    <p class="proj-meta">{{role}} {{#if link}}| <a href="{{link}}" target="_blank">Link</a>{{/if}}</p>
                    <div class="rich-text proj-desc">{{{description}}}</div>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if education}}
        <section class="body-section">
            <h2 class="body-head">Foundation</h2>
            {{#each education}}
            <div class="edu-block">
                <strong>{{degree}}</strong> at {{school}}
                <div class="edu-date">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
            </div>
            {{/each}}
        </section>
        {{/if}}

        {{#if interests}}
        <section class="body-section">
            <h2 class="body-head">Interests</h2>
            <div class="rich-text">{{{interests}}}</div>
        </section>
        {{/if}}

        {{#if gdpr}}
        <div class="meta-footer">
            {{gdpr}}
        </div>
        {{/if}}
    </main>
</article>`,
    css: `
.creative-slate {
    display: grid;
    grid-template-columns: 260px 1fr;
    min-height: 297mm;
    background: #f8fafc;
    font-family: 'Outfit', sans-serif;
    color: #1f293b; /* Base text color */
}
.side-bar {
    background: #1e293b;
    color: white; /* Sidebar text white */
    padding: 40px 25px;
}
.user-photo {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 20px;
    overflow: hidden;
    margin-bottom: 30px;
    border: 4px solid #334155;
    background: #fff;
}
.user-photo img { width: 100%; height: 100%; object-fit: cover; }
.side-section { margin-bottom: 30px; }
.side-head {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    color: #94a3b8;
    margin-bottom: 15px;
}
.info-line { font-size: 12px; margin-bottom: 8px; color: #cbd5e1; }
.badge-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.skill-badge {
    background: #334155;
    color: #e2e8f0;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
}
.lang-row { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #e2e8f0; }
.level-dot { color: #38bdf8; font-weight: 700; }
.link-btn {
    display: block;
    background: #38bdf8;
    color: #0f172a;
    text-align: center;
    padding: 8px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    text-decoration: none;
    margin-bottom: 8px;
}
.main-body { padding: 50px 40px; background: white; border-radius: 30px 0 0 0; }
.name-text { font-size: 36px; font-weight: 900; color: #0f172a; margin: 0; }
.title-text { font-size: 18px; color: #38bdf8; font-weight: 600; margin: 5px 0 40px; }
.body-section { margin-bottom: 40px; }
.body-head {
    font-size: 14px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #cbd5e1;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 15px;
}
.body-head::after { content: ""; flex: 1; height: 1px; background: #f1f5f9; }
.exp-block { margin-bottom: 25px; }
.exp-top { display: flex; gap: 10px; align-items: baseline; }
.exp-role { font-weight: 800; font-size: 15px; color: #1e293b; }
.exp-company { font-weight: 500; font-size: 13px; color: #64748b; }
.exp-date { font-size: 11px; color: #94a3b8; margin: 2px 0 8px; font-weight: 600; }
.rich-text { color: #334155; font-size: 12px; }
.edu-block { margin-bottom: 15px; font-size: 12px; color: #334155; }
.edu-date { font-size: 11px; color: #94a3b8; }
.proj-grid { display: grid; gap: 20px; }
.proj-card { background: #f8fafc; padding: 20px; border-radius: 12px; }
.proj-title { margin: 0; font-size: 15px; color: #0f172a; }
.proj-meta { font-size: 11px; color: #38bdf8; margin: 5px 0 10px; font-weight: 600; }
.proj-desc { color: #475569; font-size: 12px; }
.meta-footer { margin-top: 50px; font-size: 10px; color: #94a3b8; font-style: italic; }
.cert-row { margin-bottom: 8px; font-size: 12px; color: #e2e8f0; }
.cert-title { font-weight: 600; }
.cert-det { font-size: 10px; color: #94a3b8; }
`
};
