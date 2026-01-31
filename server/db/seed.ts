import { db } from './index.js';
import { templates } from './schema.js';
import { randomUUID } from 'crypto';

async function seed() {
    console.log('🌱 Seeding database...');

    const existing = await db.select().from(templates).limit(1);
    if (existing.length > 0) {
        console.log('Database already seeded.');
        return;
    }

    // Basic Minimalist Template
    await db.insert(templates).values({
        id: randomUUID(),
        name: 'Minimalist',
        html: `
<article class="cv-document">
    <header class="cv-header">
        <h1>{{personal.firstName}} {{personal.lastName}}</h1>
        <h2>{{personal.jobTitle}}</h2>
        <div class="contact-info">
            <span>{{personal.email}}</span>
            <span>{{personal.phone}}</span>
            <span>{{personal.location}}</span>
        </div>
    </header>
    <section class="cv-section">
        <h3>Summary</h3>
        <div class="cv-content">{{richText summary}}</div>
    </section>
    <section class="cv-section">
        <h3>Experience</h3>
        {{#experience}}
        <div class="experience-item">
            <div class="job-header">
                <strong>{{jobTitle}}</strong> at <strong>{{employer}}</strong>
                <span class="date">{{startDate}} - {{#if isCurrent}}Present{{else}}{{endDate}}{{/if}}</span>
            </div>
            <div class="job-description">{{richText description}}</div>
        </div>
        {{/experience}}
    </section>
</article>
        `,
        css: `
.cv-document { font-family: sans-serif; padding: 2rem; color: #333; }
.cv-header { border-bottom: 2px solid #333; padding-bottom: 1rem; margin-bottom: 1.5rem; }
.cv-header h1 { margin: 0; font-size: 2rem; text-transform: uppercase; }
.cv-header h2 { margin: 0.5rem 0; font-weight: normal; color: #666; }
.contact-info { display: flex; gap: 1rem; font-size: 0.9rem; color: #555; }
.cv-section h3 { text-transform: uppercase; border-bottom: 1px solid #ccc; padding-bottom: 0.5rem; }
.experience-item { margin-bottom: 1rem; }
.job-header { display: flex; justify-content: space-between; margin-bottom: 0.25rem; }
        `,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    });

    console.log('✅ Default template inserted.');
}

seed().catch(console.error);
