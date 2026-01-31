
export const CLASSIC_SERIF_TEMPLATE = {
    name: 'Classic Serif',
    html: `
<article class="cv-document classic-serif">
    <header class="classic-header">
        <h1 class="classic-name">{{personal.firstName}} {{personal.lastName}}</h1>
        <p class="classic-title">{{personal.jobTitle}}</p>
        <div class="classic-contact">
            {{#if personal.location}}<span>{{personal.location}}</span>{{/if}}
            {{#if personal.phone}}<span> | {{personal.phone}}</span>{{/if}}
            {{#if personal.email}}<span> | {{personal.email}}</span>{{/if}}
        </div>
        {{#if personal.links}}
        <div class="classic-links">
            {{#each personal.links}}
            <a href="{{url}}">{{label}}</a>{{#unless @last}} | {{/unless}}
            {{/each}}
        </div>
        {{/if}}
    </header>

    <div class="classic-divider"></div>

    {{#if summary}}
    <section class="classic-section">
        <h2 class="classic-head">Executive Summary</h2>
        <div class="rich-text">{{{summary}}}</div>
    </section>
    {{/if}}

    {{#if experience}}
    <section class="classic-section">
        <h2 class="classic-head">Professional Experience</h2>
        {{#each experience}}
        <div class="classic-item">
            <div class="classic-item-row">
                <strong class="classic-item-main">{{employer}}</strong>
                <span class="classic-item-loc">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
            </div>
            <div class="classic-item-row sub">
                <em class="classic-item-sub">{{jobTitle}}</em>
            </div>
            <div class="rich-text classic-desc">{{{description}}}</div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    {{#if education}}
    <section class="classic-section">
        <h2 class="classic-head">Education</h2>
        {{#each education}}
        <div class="classic-item">
            <div class="classic-item-row">
                <strong class="classic-item-main">{{school}}</strong>
                <span class="classic-item-loc">{{startDate}} — {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
            </div>
            <div class="classic-item-row sub">
                <em class="classic-item-sub">{{degree}}</em>
            </div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    {{#if projects}}
    <section class="classic-section">
        <h2 class="classic-head">Key Engagements</h2>
        {{#each projects}}
        <div class="classic-item">
            <strong>{{name}}</strong> | {{role}} {{#if link}}(<a href="{{link}}">Link</a>){{/if}}
            <div class="rich-text classic-desc">{{{description}}}</div>
        </div>
        {{/each}}
    </section>
    {{/if}}

    <div class="classic-bottom-grid">
        {{#if skills}}
        <section class="classic-section">
            <h2 class="classic-head">Competencies</h2>
            <p class="classic-flat-list">
                {{#each skills}}{{name}}{{#if level}} ({{level}}){{/if}}{{#unless @last}}, {{/unless}}{{/each}}
            </p>
        </section>
        {{/if}}

        {{#if languages}}
        <section class="classic-section">
            <h2 class="classic-head">Languages</h2>
            <p class="classic-flat-list">
                {{#each languages}}{{name}} - {{level}}{{#unless @last}}, {{/unless}}{{/each}}
            </p>
        </section>
        {{/if}}
    </div>

    {{#if certifications}}
    <section class="classic-section">
        <h2 class="classic-head">Certifications</h2>
        <ul class="classic-list">
            {{#each certifications}}
            <li>{{name}}{{#if issuer}} ({{issuer}}{{#if date}}, {{date}}{{/if}}){{/if}}</li>
            {{/each}}
        </ul>
    </section>
    {{/if}}

    {{#if interests}}
    <section class="classic-section">
        <h2 class="classic-head">Interests</h2>
        <div class="rich-text">{{{interests}}}</div>
    </section>
    {{/if}}

    {{#if gdpr}}
    <footer class="classic-footer">
        {{gdpr}}
    </footer>
    {{/if}}
</article>`,
    css: `
.classic-serif {
    padding: 60px 50px;
    font-family: 'Lora', 'Georgia', serif;
    color: #1a1a1a;
    line-height: 1.5;
    background: white;
    min-height: 297mm;
    position: relative;
}
.classic-header { text-align: center; margin-bottom: 20px; }
.classic-name { font-size: 36px; font-weight: 500; margin: 0; letter-spacing: 1px; }
.classic-title { font-size: 18px; font-style: italic; color: #4a4a4a; margin: 5px 0 15px; }
.classic-contact, .classic-links { font-size: 12px; color: #4a4a4a; font-family: sans-serif; }
.classic-links a { color: #1a1a1a; text-decoration: none; border-bottom: 1px solid #ccc; }
.classic-divider { height: 1px; background: #000; margin: 20px 0; }
.classic-section { margin-bottom: 25px; }
.classic-head {
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 2px;
    border-bottom: 1px solid #1a1a1a;
    padding-bottom: 3px;
    margin-bottom: 12px;
}
.classic-item { margin-bottom: 15px; }
.classic-item-row { display: flex; justify-content: space-between; align-items: baseline; }
.classic-item-main { font-size: 15px; }
.classic-item-loc { font-size: 11px; font-family: sans-serif; color: #4a4a4a; }
.classic-item-sub { font-size: 13px; color: #333; }
.classic-desc { font-size: 12px; margin-top: 5px; text-align: justify; }
.rich-text { font-size: 12px; color: #1a1a1a; }
.classic-flat-list { font-size: 12px; }
.classic-list { font-size: 12px; padding-left: 20px; }
.classic-footer { margin-top: 60px; font-size: 9px; color: #888; font-family: sans-serif; text-align: justify; line-height: 1.4; border-top: 1px solid #eee; padding-top: 15px; }
`
};
