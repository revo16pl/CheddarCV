
import { db } from '../db/index.js';
import { cvDocuments, templates } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generatePdf } from '../services/pdf.js';

async function debug() {
    console.log('Searching for "Główne CV"...');

    const docs = await db.select().from(cvDocuments);
    console.log(`Found ${docs.length} documents in DB.`);

    const targetDoc = docs.find(d => d.fileName === 'Główne CV');

    let docToDebug = targetDoc;

    if (!docToDebug) {
        console.error('Document "Główne CV" not found!');
        if (docs.length > 0) {
            console.log('Available documents:', docs.map(d => d.fileName).join(', '));
            console.log('Using first document for debug:', docs[0].fileName);
            docToDebug = docs[0];
        } else {
            console.log("No documents to debug.");
            return;
        }
    }

    console.log(`Debugging document: ${docToDebug.fileName} (${docToDebug.id})`);
    console.log(`Template ID: ${docToDebug.templateId}`);

    // Check if data is parsed correctly (drizzle mode:json handles it, but verify)
    console.log('Data type:', typeof docToDebug.data);
    if (typeof docToDebug.data !== 'object') {
        console.warn("Data is not an object - check DB parsing");
    }

    const template = await db.select().from(templates).where(eq(templates.id, docToDebug.templateId)).get();

    if (!template) {
        console.error('Template not found!');
        return;
    }
    console.log(`Template found: ${template.name}`);

    console.log('Starting PDF generation...');

    try {
        const start = Date.now();
        const buffer = await generatePdf({ html: template.html, css: template.css }, docToDebug.data);
        const duration = Date.now() - start;
        console.log(`PDF generated successfully in ${duration}ms!`);
        console.log('Size:', buffer.length, 'bytes');
    } catch (e: any) {
        console.error('PDF GENERATION FAILED!');
        console.error('Error message:', e.message);
        if (e.message.includes('page limit')) {
            console.log(">>> DIAGNOSIS: The CV is too long (exceeds 3 pages).");
        }
        // console.error('Stack:', e.stack);
    }
}

debug().catch(console.error);
