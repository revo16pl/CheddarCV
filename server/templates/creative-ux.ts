
export const CREATIVE_UX_TEMPLATE = {
    name: 'Creative UX',
    html: `
<article class="cv-creative-ux">
    <aside class="sidebar">
        <div class="photo-container">
            <div class="photo-section">
                <div class="shield-shape">
                    {{#if personal.photo}}
                    <img src="{{personal.photo.base64}}" alt="Profile" />
                    {{/if}}
                </div>
                <div class="accent-badge">
                     <!-- User Plus Icon SVG -->
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
            </div>
        </div>

        <section class="sidebar-section">
            <div class="contact-list">
                 {{#if personal.email}}
                 <div class="contact-item">
                    <span class="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    </span> 
                    <span class="text">{{personal.email}}</span>
                 </div>
                 {{/if}}
                 {{#if personal.phone}}
                 <div class="contact-item">
                    <span class="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    </span>
                    <span class="text">{{personal.phone}}</span>
                 </div>
                 {{/if}}
                 {{#if personal.location}}
                 <div class="contact-item">
                    <span class="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    </span>
                    <span class="text">{{personal.location}}</span>
                 </div>
                 {{/if}}
                 {{#each personal.links}}
                 <div class="contact-item">
                    <span class="icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    </span>
                    <a href="{{url}}" class="text">{{label}}</a>
                 </div>
                 {{/each}}
            </div>
        </section>

        {{#if skills}}
        <section class="sidebar-section">
            <h3>UMIEJĘTNOŚCI</h3>
            <div class="skills-wrapper">
                {{#each skills}}
                <div class="skill-item">
                    <span class="skill-name">{{name}}</span>
                    {{#if level}}
                    <span class="skill-level-text">{{level}}</span>
                    {{/if}}
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if languages}}
        <section class="sidebar-section">
            <h3>JĘZYKI</h3>
            <div class="skills-wrapper">
                {{#each languages}}
                <div class="skill-item">
                    <span class="skill-name">{{name}}</span>
                    <span class="skill-level-text">{{level}}</span>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if education}}
        <section class="sidebar-section">
            <h3>WYKSZTAŁCENIE</h3>
            <div class="education-list">
                {{#each education}}
                <div class="edu-item">
                    <div class="edu-degree">{{degree}}</div>
                    <div class="edu-school">{{school}}</div>
                    <div class="edu-date">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if certifications}}
        <section class="sidebar-section">
            <h3>CERTYFIKATY</h3>
            <div class="cert-list">
                {{#each certifications}}
                <div class="cert-item">
                    <div class="cert-name">{{name}}</div>
                    <div class="cert-details">{{issuer}} {{#if date}}({{date}}){{/if}}</div>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if interests}}
        <section class="sidebar-section">
            <h3>ZAINTERESOWANIA</h3>
            <div class="interests-text">
                {{{interests}}}
            </div>
        </section>
        {{/if}}
    </aside>

    <main class="main-content">
        <header class="main-header">
            <h1 class="name">
                <span class="first-name">{{personal.firstName}}</span>
                <span class="last-name">{{personal.lastName}}</span>
            </h1>
            <h2 class="job-title">{{personal.jobTitle}}</h2>
        </header>

        {{#if summary}}
        <section class="main-section">
            <h3 class="section-title">PROFIL ZAWODOWY</h3>
            <div class="profile-text">
                {{{summary}}}
            </div>
        </section>
        {{/if}}

        {{#if experience}}
        <section class="main-section">
            <h3 class="section-title">DOŚWIADCZENIE</h3>
            <div class="timeline">
                {{#each experience}}
                <div class="experience-item">
                    <div class="timeline-dot"></div>
                    <div class="exp-header">
                        <div class="exp-role-company">
                            <span class="exp-role">{{jobTitle}}</span>
                            <span class="exp-at">|</span>
                            <span class="exp-company">{{employer}}</span>
                        </div>
                    </div>
                    <span class="exp-date">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
                    <div class="exp-desc">
                        {{{description}}}
                    </div>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}
        
        {{#if projects}}
        <section class="main-section">
            <h3 class="section-title">PROJEKTY</h3>
            <div class="projects-list">
                {{#each projects}}
                <div class="project-item">
                    <div class="project-header">
                        <span class="project-name">{{name}}</span>
                        {{#if link}}
                        <a href="{{link}}" class="project-link" target="_blank">Link ↗</a>
                        {{/if}}
                    </div>
                    <div class="project-role">{{role}}</div>
                    <div class="project-description">{{{description}}}</div>
                </div>
                {{/each}}
            </div>
        </section>
        {{/if}}

        {{#if gdpr}}
        <footer class="gdpr-clause">
            {{gdpr}}
        </footer>
        {{/if}}

    </main>
</article>`,
    css: `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&display=swap');

.cv-creative-ux {
    display: grid;
    grid-template-columns: 280px 1fr;
    min-height: 297mm;
    background: #fff;
    color: #1F2937; /* Grey 800 - Explicit Dark Color */
    font-family: 'Inter', sans-serif;
    line-height: 1.45;
}

/* Sidebar */
.sidebar {
    background: #F8FAFC; /* Slate 50 */
    padding: 30px 25px;
    border-right: 1px solid #E2E8F0;
    display: flex;
    flex-direction: column;
    gap: 25px;
    color: #374151; /* Explicit Sidebar text color */
}

/* Photo Shield */
.photo-container {
    width: 100%;
    margin-bottom: 5px;
    display: flex;
    justify-content: center;
}

.photo-section {
    position: relative;
    width: 160px;
    height: 190px;
}

.shield-shape {
    position: relative;
    width: 100%;
    height: 100%;
    background: #3B82F6; /* Blue 500 */
    clip-path: path("M 0 0 L 160 0 L 160 140 Q 80 220 0 140 Z");
    border-radius: 10px 10px 0 0; /* Fallback */
    overflow: hidden;
    z-index: 1;
}

.shield-shape img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.accent-badge {
    position: absolute;
    bottom: 25px;
    left: -10px;
    width: 44px;
    height: 44px;
    background: #1E40AF; /* Blue 800 */
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    z-index: 2;
    border: 3px solid #F8FAFC; /* Match sidebar bg */
}

/* Sidebar Headings */
.sidebar h3 {
    font-family: 'Montserrat', sans-serif;
    font-weight: 700;
    font-size: 0.8rem;
    letter-spacing: 0.15em;
    color: #111827; /* Darker heading */
    margin-bottom: 12px;
    text-transform: uppercase;
    border-bottom: 1px solid #E5E7EB;
    padding-bottom: 4px;
}

/* Contact */
.contact-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.contact-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 0.8rem;
    color: #4B5563; /* Grey 600 */
    line-height: 1.3;
}

.contact-item .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #3B82F6;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    margin-top: 2px;
}

.contact-item .text {
    word-break: break-word;
}

.contact-item a {
    color: inherit;
    text-decoration: none;
}

/* Skills & Languages */
.skills-wrapper {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.skill-item {
    font-size: 0.85rem;
    color: #374151;
    font-weight: 500;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.skill-level-text {
    font-size: 0.75rem;
    color: #6B7280;
    font-weight: 400;
}

/* Education */
.education-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.edu-item {
    display: flex;
    flex-direction: column;
    gap: 1px;
}

.edu-degree {
    font-weight: 700;
    font-size: 0.85rem;
    color: #111827;
    line-height: 1.2;
}

.edu-school {
    font-size: 0.8rem;
    color: #4B5563;
}

.edu-date {
    font-size: 0.75rem;
    color: #6B7280;
    margin-top: 2px;
    font-variant-numeric: tabular-nums;
}

/* Certifications */
.cert-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.cert-item {
    font-size: 0.85rem;
}

.cert-name {
    font-weight: 600;
    color: #374151;
}

.cert-details {
    font-size: 0.75rem;
    color: #6B7280;
}

/* Interests */
.interests-text {
    font-size: 0.85rem;
    color: #4B5563;
    line-height: 1.4;
}

/* Main Content */
.main-content {
    padding: 50px 40px;
    display: flex;
    flex-direction: column;
    gap: 30px; /* Tighter gap */
}

.main-header {
    display: flex;
    flex-direction: column;
    gap: 8px;
    border-bottom: 2px solid #F3F4F6;
    padding-bottom: 25px;
}

.name {
    display: flex;
    flex-direction: column;
    font-family: 'Montserrat', sans-serif;
    color: #111827;
    line-height: 1;
    margin: 0;
    gap: 5px;
}

.first-name, .last-name {
    font-weight: 800; /* Bold for both */
    font-size: 36px;
    letter-spacing: -0.02em;
}

.job-title {
    font-family: 'Montserrat', sans-serif;
    font-weight: 600;
    font-size: 18px;
    letter-spacing: 0.3em;
    color: #4B5563;
    text-transform: uppercase;
    margin: 5px 0 0 0;
}

/* Main Sections */
.main-section .section-title {
    font-family: 'Montserrat', sans-serif;
    font-weight: 700;
    font-size: 14px;
    letter-spacing: 0.15em;
    color: #3B82F6; /* Accent Color */
    margin-bottom: 12px;
    text-transform: uppercase;
    border-bottom: 1px solid #F3F4F6;
    padding-bottom: 5px;
    display: inline-block;
}

.profile-text {
    font-size: 12px;
    color: #374151;
    max-width: 95%;
}

/* Experience Timeline */
.timeline {
    position: relative;
    border-left: 1px solid #E5E7EB; /* Thinner line */
    margin-left: 6px;
    padding-left: 35px;
    display: flex;
    flex-direction: column;
    gap: 20px; /* Tighter spacing between jobs */
}

.experience-item {
    position: relative;
}

.timeline-dot {
    position: absolute;
    left: -41px; /* Center perfectly on line (35px padding + 6px to center of 1px border) */
    top: 5px;
    width: 11px;
    height: 11px;
    background: #fff;
    border: 2px solid #111827; /* Hollow circle style */
    border-radius: 50%;
    box-sizing: border-box;
}

.exp-header {
    margin-bottom: 2px;
}

.exp-role-company {
    font-family: 'Montserrat', sans-serif;
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px;
}

.exp-role {
    font-weight: 700;
    font-size: 15px;
    color: #111827;
    text-transform: uppercase;
}

.exp-at {
    color: #D1D5DB;
    font-size: 0.8rem;
}

.exp-company {
    font-weight: 600;
    font-size: 13px;
    color: #4B5563;
}

.exp-date {
    display: block;
    font-size: 11px;
    color: #6B7280;
    font-weight: 600;
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

.exp-desc {
    font-size: 12px;
    color: #374151;
}

.exp-desc ul {
   margin: 5px 0;
   padding-left: 20px;
}

/* Projects */
.projects-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.project-item {
    border-left: 2px solid #3B82F6;
    padding-left: 15px;
}

.project-header {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 2px;
}

.project-name {
    font-weight: 700;
    font-size: 15px;
    color: #111827;
}

.project-link {
    font-size: 11px;
    color: #3B82F6;
    text-decoration: none;
}

.project-role {
    font-size: 13px;
    color: #6B7280;
    font-weight: 500;
    margin-bottom: 4px;
}

.project-description {
    font-size: 12px;
    color: #374151;
}

/* GDPR */
.gdpr-clause {
    margin-top: auto;
    padding-top: 20px;
    font-size: 0.65rem;
    color: #9CA3AF;
    border-top: 1px solid #F3F4F6;
    text-align: justify;
    line-height: 1.3;
}
`
};
