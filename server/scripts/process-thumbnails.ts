
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Template name mapping (file pattern -> template name in DB)
const TEMPLATE_MAPPINGS: Record<string, string> = {
    'minimalist': 'Minimalist',
    'modern_azure': 'Modern Azure',
    'creative_slate': 'Creative Slate',
    'classic_serif': 'Classic Serif',
    'creative_ux': 'Creative UX',
    'professional': 'Professional'
};

async function findThumbnailFiles(): Promise<Record<string, string>> {
    const brainDir = '/Users/revo/.gemini/antigravity/brain';
    const foundFiles: Record<string, string> = {};

    try {
        // Search for thumbnail files in brain directory
        const conversations = fs.readdirSync(brainDir);

        for (const conv of conversations) {
            const convPath = path.join(brainDir, conv);
            if (!fs.statSync(convPath).isDirectory()) continue;

            const files = fs.readdirSync(convPath);
            for (const file of files) {
                if (file.startsWith('thumb_') && file.endsWith('.png')) {
                    // Extract template name from filename (e.g., thumb_minimalist_123.png -> minimalist)
                    const match = file.match(/thumb_([a-z_]+)_\d+\.png/);
                    if (match) {
                        const key = match[1];
                        const templateName = TEMPLATE_MAPPINGS[key];
                        if (templateName && !foundFiles[templateName]) {
                            foundFiles[templateName] = path.join(convPath, file);
                            console.log(`Found: ${templateName} -> ${file}`);
                        }
                    }
                }
            }
        }
    } catch (e) {
        console.error('Error searching for thumbnails:', e);
    }

    return foundFiles;
}

async function main() {
    console.log('🔍 Searching for thumbnail files...\n');

    const files = await findThumbnailFiles();

    if (Object.keys(files).length === 0) {
        console.error('❌ No thumbnail files found!');
        process.exit(1);
    }

    const result: Record<string, { mimeType: string; base64: string }> = {};

    for (const [name, filePath] of Object.entries(files)) {
        try {
            if (fs.existsSync(filePath)) {
                const buffer = fs.readFileSync(filePath);
                const base64 = buffer.toString('base64');

                // Store as proper Thumbnail object structure
                result[name] = {
                    mimeType: 'image/png',
                    base64: base64
                };

                console.log(`✅ Processed ${name} (${(buffer.length / 1024).toFixed(1)} KB)`);
            } else {
                console.error(`❌ File not found: ${filePath}`);
            }
        } catch (e) {
            console.error(`❌ Error processing ${name}:`, e);
        }
    }

    // Write to server directory
    const outputPath = path.join(__dirname, '..', 'thumbnails_base64.json');
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
    console.log(`\n💾 Saved to ${outputPath}`);
    console.log(`📊 Total templates processed: ${Object.keys(result).length}`);
}

main();
