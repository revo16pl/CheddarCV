import Handlebars from 'handlebars';

// Register custom helper for RichText rendering
Handlebars.registerHelper('richText', function (value) {
    if (typeof value === 'string') {
        return new Handlebars.SafeString(value);
    }
    if (value && typeof value === 'object' && 'value' in value) {
        return new Handlebars.SafeString(value.value || '');
    }
    return '';
});

/**
 * Compiles a template string with data using Handlebars.
 * This provides support for:
 * - {{#if}} / {{else}}
 * - {{#each}} / {{#section}}
 * - {{{ triple brackets }}} for unescaped HTML (Rich Text)
 * - Nested objects
 * - Custom helpers (richText)
 */
export function compile(template: string, data: any): string {
    try {
        const compiled = Handlebars.compile(template);
        return compiled(data);
    } catch (e) {
        console.error('Handlebars compilation error:', e);
        // Fallback to raw template if it fails
        return template;
    }
}
