
export const PROFESSIONAL_TEMPLATE = {
    name: 'Professional',
    html: `
<article class="cv-document professional-theme">
    <aside class="sidebar">
        <div class="profile-section">
             {{#if personal.photo}}
            <img src="{{personal.photo.base64}}" alt="Profile Photo" class="profile-photo" />
            {{/if}}
            <h1>{{personal.firstName}} <br> {{personal.lastName}}</h1>
            <h2>{{personal.jobTitle}}</h2>
        </div>

        <div class="contact-section">
            <h3>Kontakt</h3>
            <ul>
                {{#if personal.email}}<li>{{personal.email}}</li>{{/if}}
                {{#if personal.phone}}<li>{{personal.phone}}</li>{{/if}}
                {{#if personal.location}}<li>{{personal.location}}</li>{{/if}}
                {{#each personal.links}}
                <li><a href="{{url}}" target="_blank">{{label}}</a></li>
                {{/each}}
            </ul>
        </div>

         {{#if skills}}
         <div class="skills-section">
            <h3>Umiejętności</h3>
            <ul>
                {{#each skills}}
                <li>{{name}} {{#if level}}<span class="level">({{level}})</span>{{/if}}</li>
                {{/each}}
            </ul>
        </div>
        {{/if}}
        
         {{#if languages}}
         <div class="languages-section">
            <h3>Języki</h3>
            <ul>
                {{#each languages}}
                <li>{{name}} - {{level}}</li>
                {{/each}}
            </ul>
        </div>
        {{/if}}

        {{#if certifications}}
        <div class="section-sidebar">
            <h3>Certyfikaty</h3>
            <ul>
                {{#each certifications}}
                <li class="cert-item">
                    <strong>{{name}}</strong>
                    <div class="cert-det">{{issuer}} {{#if date}}({{date}}){{/if}}</div>
                </li>
                {{/each}}
            </ul>
        </div>
        {{/if}}
    </aside>
    
    <main class="main-content">
        {{#if summary}}
        <section class="cv-section">
            <h3 class="section-title">Podsumowanie</h3>
            <div class="cv-content">{{{summary}}}</div>
        </section>
        {{/if}}

        {{#if experience}}
        <section class="cv-section">
            <h3 class="section-title">Doświadczenie</h3>
            {{#each experience}}
            <div class="experience-item">
                <div class="job-header">
                    <span class="job-role">{{jobTitle}}</span>
                    <span class="job-company">{{employer}}</span>
                </div>
                <div class="job-dates">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
                <div class="job-description">{{{description}}}</div>
            </div>
            {{/each}}
        </section>
        {{/if}}

        {{#if projects}}
        <section class="cv-section">
             <h3 class="section-title">Projekty</h3>
             {{#each projects}}
             <div class="project-item">
                <div class="project-header">
                    <strong>{{name}}</strong> ({{role}})
                    {{#if link}}<a href="{{link}}" target="_blank">Link</a>{{/if}}
                </div>
                <div class="job-description">{{{description}}}</div>
             </div>
             {{/each}}
        </section>
        {{/if}}

        {{#if education}}
        <section class="cv-section">
            <h3 class="section-title">Wykształcenie</h3>
            {{#each education}}
            <div class="experience-item">
                 <div class="job-header">
                    <span class="job-role">{{degree}} / {{school}}</span>
                </div>
                <div class="job-dates">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</div>
            </div>
            {{/each}}
        </section>
        {{/if}}
        
        {{#if interests}}
        <section class="cv-section">
            <h3 class="section-title">Zainteresowania</h3>
            <div class="cv-content">{{{interests}}}</div>
        </section>
        {{/if}}

        {{#if gdpr}}
        <footer class="gdpr-footer">
            {{gdpr}}
        </footer>
        {{/if}}
    </main>
</article>
`,
    css: `
.cv-document.professional-theme {
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    color: #333;
    display: flex;
    min-height: 297mm;
    background: white;
}

.sidebar {
    width: 35%;
    background-color: #2c3e50;
    color: #ecf0f1;
    padding: 2rem;
    display: flex;
    flex-direction: column;
}

.main-content {
    width: 65%;
    padding: 2.5rem;
    background-color: #fff;
    color: #333; /* Explicit Text Color */
}

.profile-photo {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 4px solid #34495e;
    margin-bottom: 1.5rem;
    object-fit: cover;
    background: #fff;
}

.sidebar h1 {
    font-size: 36px;
    line-height: 1.1;
    margin: 0 0 0.5rem 0;
    text-transform: uppercase;
    font-weight: 700;
    color: #fff; /* Ensure white */
}

.sidebar h2 {
    font-size: 18px;
    font-weight: 400;
    margin: 0 0 2rem 0;
    color: #bdc3c7;
}

.sidebar h3 {
    text-transform: uppercase;
    font-size: 0.9rem;
    border-bottom: 1px solid #7f8c8d;
    padding-bottom: 0.5rem;
    margin-top: 2rem;
    margin-bottom: 1rem;
    color: #95a5a6;
}

.sidebar ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.sidebar li {
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
    color: #ecf0f1;
}

.sidebar a {
    color: #ecf0f1;
    text-decoration: none;
    border-bottom: 1px dotted #95a5a6;
}

/* Main Content Styles */
.section-title {
    text-transform: uppercase;
    color: #2c3e50;
    font-size: 14px;
    border-bottom: 2px solid #2c3e50;
    padding-bottom: 0.5rem;
    margin-bottom: 1.5rem;
    margin-top: 2rem;
}
.section-title:first-of-type {
    margin-top: 0;
}

.experience-item, .project-item {
    margin-bottom: 1.5rem;
}

.job-header {
    display: flex;
    flex-direction: column;
    margin-bottom: 0.25rem;
}

.job-role {
    font-weight: 700;
    font-size: 15px;
    color: #2c3e50;
}

.job-company {
    font-weight: 600;
    color: #7f8c8d;
    font-size: 13px;
}

.job-dates {
    font-size: 11px;
    color: #95a5a6;
    margin-bottom: 0.5rem;
    font-style: italic;
}

.job-description p, .cv-content p, .cv-content {
    margin: 0.25rem 0;
    line-height: 1.4;
    font-size: 12px;
    color: #333;
}

.job-description ul, .cv-content ul {
    padding-left: 1.25rem;
    margin: 0.25rem 0;
    line-height: 1.4;
    font-size: 12px;
    list-style-type: disc;
    color: #333;
}

.job-description li, .cv-content li {
    margin-bottom: 0.25rem;
}

.gdpr-footer {
    font-size: 0.75rem;
    color: #7f8c8d;
    margin-top: 3rem;
    border-top: 1px solid #eee;
    padding-top: 1rem;
}

.level {
    font-size: 0.8em;
    color: #bdc3c7;
}

.cert-det {
    font-size: 0.8em;
    color: #bdc3c7;
}
`
};
