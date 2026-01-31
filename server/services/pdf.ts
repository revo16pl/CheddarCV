import puppeteer from 'puppeteer';
import { compile } from '../lib/template-engine.js';

export async function generatePdf(template: { html: string, css: string }, data: any): Promise<Buffer> {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'] // Required for some environments
    });
    const page = await browser.newPage();

    const compiledHtml = compile(template.html, data);

    // We combine CSS and HTML into a full page
    // We explicitly set @page size to A4 to match the print output
    const fullContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                @page { size: A4; margin: 0; }
                body { margin: 0; padding: 0; }
                ${template.css}
            </style>
        </head>
        <body>
            ${compiledHtml}
        </body>
        </html>
    `;

    await page.setContent(fullContent, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 } // Let CSS handle margins if needed, or template CSS
    });

    await browser.close();

    // Check page count using pdf-lib
    const { PDFDocument } = await import('pdf-lib');
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();

    if (pageCount > 3) {
        throw new Error(`PDF exceeds page limit (3 pages). Current pages: ${pageCount}`);
    }

    return Buffer.from(pdfBuffer);
}
