
export const MINIMALIST_TEMPLATE = {
    name: 'Minimalist',
    html: `
<article class="cv-document">
    <header class="cv-header">
        {{#if personal.photo}}
        <img src="{{personal.photo.base64}}" alt="Profile Photo" class="profile-photo" />
        {{/if}}
        <h1 style="display: flex; gap: 0.5rem;">{{personal.firstName}} {{personal.lastName}}</h1>
        <h2>{{personal.jobTitle}}</h2>
        <div class="contact-info">
            {{#if personal.email}}<span>{{personal.email}}</span>{{/if}}
            {{#if personal.phone}}<span>{{personal.phone}}</span>{{/if}}
            {{#if personal.location}}<span>{{personal.location}}</span>{{/if}}
            {{#each personal.links}}
            <span><a href="{{url}}">{{label}}</a></span>
            {{/each}}
        </div>
    </header>

    {{#if summary}}
    <section class="cv-section">
        <h3>Summary</h3>
        <div class="cv-content">{{{summary}}}</div>
    </section>
    {{/if}}

    {{#if experience}}
    <section class="cv-section">
        <h3>Experience</h3>
        {{#each experience}}
        <div class="experience-item">
            <div class="job-header">
                <strong>{{jobTitle}}</strong> at <strong>{{employer}}</strong>
                <span class="date">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
            </div>
            <div class="job-description">{{{description}}}</div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    {{#if education}}
    <section class="cv-section">
        <h3>Education</h3>
        {{#each education}}
        <div class="education-item">
            <div class="edu-header">
                <strong>{{degree}}</strong>, {{school}}
                <span class="date">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
            </div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    {{#if skills}}
    <section class="cv-section">
        <h3>Skills</h3>
        <div class="skills-list">
            {{#each skills}}
            <span class="skill-tag">{{name}}{{#if level}} <span class="skill-level">({{level}})</span>{{/if}}</span>
            {{/each}}
        </div>
    </section>
    {{/if}}

    {{#if languages}}
    <section class="cv-section">
        <h3>Languages</h3>
        <div class="skills-list">
            {{#each languages}}
            <span class="skill-tag">{{name}}{{#if level}} <span class="skill-level">({{level}})</span>{{/if}}</span>
            {{/each}}
        </div>
    </section>
    {{/if}}

    {{#if projects}}
    <section class="cv-section">
        <h3>Projects</h3>
        {{#each projects}}
        <div class="project-item">
            <div class="project-header">
                <strong>{{name}}</strong>
                {{#if link}}<a href="{{link}}" target="_blank">[Link]</a>{{/if}}
            </div>
            <div class="project-role">{{role}}</div>
            <div class="project-description">{{{description}}}</div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    {{#if certifications}}
    <section class="cv-section">
        <h3>Certifications</h3>
        <ul class="cert-list">
            {{#each certifications}}
            <li><strong>{{name}}</strong> - {{issuer}} {{#if date}}({{date}}){{/if}}</li>
            {{/each}}
        </ul>
    </section>
    {{/if}}

    {{#if interests}}
    <section class="cv-section">
        <h3>Interests</h3>
        <div class="cv-content">{{{interests}}}</div>
    </section>
    {{/if}}

    {{#if gdpr}}
    <footer class="gdpr-footer">
        {{gdpr}}
    </footer>
    {{/if}}
</article>`,
    css: `.cv-document { font-family: sans-serif; padding: 2rem; color: #1f2937; line-height: 1.5; background: white; font-size: 12px; }
.cv-header { border-bottom: 2px solid #333; padding-bottom: 1rem; margin-bottom: 1.5rem; display: flex; flex-direction: column; align-items: flex-start; }
.profile-photo { width: 100px; height: 100px; object-fit: cover; border-radius: 50%; margin-bottom: 1rem; }
.cv-header h1 { margin: 0; font-size: 36px; text-transform: uppercase; color: #111; }
.cv-header h2 { margin: 0.5rem 0; font-weight: normal; font-size: 18px; color: #4b5563; }
.contact-info { display: flex; flex-wrap: wrap; gap: 1rem; font-size: 11px; color: #374151; margin-top: 0.5rem; }
.contact-info a { color: inherit; text-decoration: none; border-bottom: 1px dotted #555; }

.cv-section { margin-bottom: 1.5rem; }
.cv-section h3 { text-transform: uppercase; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.25rem; margin-bottom: 0.75rem; font-size: 14px; letter-spacing: 0.05em; color: #111; }

.experience-item, .project-item, .education-item { margin-bottom: 1rem; page-break-inside: avoid; }
.job-header, .edu-header, .project-header { display: flex; justify-content: space-between; margin-bottom: 0.25rem; flex-wrap: wrap; color: #1f2937; }
.job-header strong, .edu-header strong, .project-header strong { font-size: 15px; }
.date { font-size: 11px; color: #4b5563; white-space: nowrap; }
.project-role { font-size: 13px; font-style: italic; color: #4b5563; margin-bottom: 0.25rem; }
.job-description, .project-description, .cv-content { color: #374151; font-size: 12px; }

.skills-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.skill-tag { background: #f3f4f6; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 12px; color: #1f2937; border: 1px solid #e5e7eb; }
.skill-level { color: #6b7280; font-size: 11px; }

.cert-list { margin: 0; padding-left: 1.2rem; color: #374151; font-size: 12px; }
.cert-list strong { font-size: 13px; }
.gdpr-footer { font-size: 10px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 1rem; margin-top: 2rem; text-align: justify; }`
};
