
import puppeteer from 'puppeteer';

(async () => {
    console.log('🚀 Starting E2E Debug Test...');
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();

    try {
        // 1. Go to Dashboard and Create New CV
        console.log('📄 Navigating to Dashboard...');
        await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });

        // Check if "Utwórz CV" button exists
        const [createBtn] = await page.$x("//button[contains(., 'Utwórz CV')]");
        if (createBtn) {
            console.log('✅ Found Create Button, clicking...');
            await (createBtn as any).click();
        } else {
            // Maybe empty state button?
            const [emptyBtn] = await page.$x("//button[contains(., 'Utwórz nowy dokument')]");
            if (emptyBtn) {
                console.log('✅ Found Empty State Create Button, clicking...');
                await (emptyBtn as any).click();
            } else {
                throw new Error('Could not find create button');
            }
        }

        await page.waitForNavigation({ waitUntil: 'networkidle0' });
        console.log('✅ Entered Editor. URL:', page.url());

        // 2. Edit Summary
        console.log('✏️ Editing Summary...');
        await page.waitForSelector('.ProseMirror');

        await page.focus('.ProseMirror');
        await page.keyboard.type('TEST SUMMARY CONTENT');

        // 3. Click Save
        console.log('💾 Clicking Save...');
        const [saveBtn] = await page.$x("//button[contains(., 'Zapisz')]");
        if (!saveBtn) throw new Error('Save button not found');
        await (saveBtn as any).click();

        // Wait for Toast or network idle
        await new Promise(r => setTimeout(r, 2000));
        console.log('✅ Save clicked. Waiting...');

        // 4. Verify Content Persists (Reload page)
        console.log('🔄 Reloading page...');
        await page.reload({ waitUntil: 'networkidle0' });

        const summaryContent = await page.evaluate(() => {
            return document.querySelector('.ProseMirror')?.textContent;
        });

        console.log(`📝 Content after reload: "${summaryContent}"`);

        if (summaryContent?.includes('TEST SUMMARY CONTENT')) {
            console.log('✅ SAVE WORKS: Content persisted.');
        } else {
            console.error('❌ SAVE FAILED: Content lost.');
        }

        // 5. Test Template Switch
        console.log('🎨 Testing Template Switch...');
        // Click template selector
        const [tmplBtn] = await page.$x("//button[contains(., 'Wybór szablonu')]");
        if (tmplBtn) {
            await (tmplBtn as any).click();
            await new Promise(r => setTimeout(r, 1000));
            // Click "Professional"
            const elements = await page.$$('h4');
            for (const el of elements) {
                const text = await page.evaluate(el => el.textContent, el);
                if (text === 'Professional') {
                    await el.click();
                    break;
                }
            }
            await new Promise(r => setTimeout(r, 2000));

            // Verify if data is still there (it might not be visible in professional template sidebar?)
            // Professional template also uses {{summary}} in preview.
            // We check the form editor again.
            const contentAfterSwitch = await page.evaluate(() => {
                return document.querySelector('.ProseMirror')?.textContent;
            });
            if (contentAfterSwitch?.includes('TEST SUMMARY CONTENT')) {
                console.log('✅ TEMPLATE SWITCH WORKS: Content persisted.');
            } else {
                console.error('❌ TEMPLATE SWITCH FAILED: Content lost.');
            }
        }

        await browser.close();

    } catch (e) {
        console.error('❌ Test failed:', e);
        await browser.close();
        process.exit(1);
    }
})();
