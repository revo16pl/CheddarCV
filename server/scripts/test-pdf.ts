import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

async function testPdf() {
    console.log('🚀 Testing Puppeteer...');
    try {
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        console.log('✅ Browser launched');

        const page = await browser.newPage();
        await page.setContent('<h1>Hello PDF</h1><p>This is a test.</p>');
        console.log('✅ Page content set');

        const pdf = await page.pdf({ format: 'A4' });
        console.log(`✅ PDF generated, size: ${pdf.length} bytes`);

        await browser.close();
        console.log('✅ Browser closed');

        fs.writeFileSync('test_output.pdf', pdf);
        console.log('✅ Saved to test_output.pdf');
        process.exit(0);
    } catch (e) {
        console.error('❌ Puppeteer failed:', e);
        process.exit(1);
    }
}

testPdf();
