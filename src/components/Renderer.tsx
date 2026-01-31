import React, { useRef, useLayoutEffect, forwardRef } from 'react';
import { compile } from '../lib/template-engine';

interface RendererProps {
    html: string;
    css: string;
    data: any;
    scale?: number;
}

export const Renderer = forwardRef<HTMLDivElement, RendererProps>(({ html, css, data, scale = 1 }, forwardedRef) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const shadowRootRef = useRef<ShadowRoot | null>(null);

    useLayoutEffect(() => {
        const container = forwardedRef && 'current' in forwardedRef ? forwardedRef.current : containerRef.current;
        if (!container) return;

        // Initialize Shadow DOM once
        // Shadow DOM creates a "quarantine" for styles. 
        // Styles defined inside here won't leak out, and global styles (like Tailwind) won't get in.
        // This is crucial for ensuring the CV looks the same regardless of the editor's UI.
        if (!shadowRootRef.current) {
            shadowRootRef.current = container.attachShadow({ mode: 'open' });
        }

        const shadow = shadowRootRef.current;

        // Note: We no longer normalize data here because the richText Handlebars helper
        // handles both string and RichText object formats directly
        const compiledHtml = compile(html, data);

        // Inject content
        // formatting css to ensure A4 page sizing works in the scaled container
        // @page rule helps when actually printing via browser, though we mainly use Puppeteer for that.
        const fullCss = `
            ${css}
            /* Force A4 rendering constraints if not present */
            @page { size: A4; margin: 0; }
        `;

        shadow.innerHTML = `
            <style>${fullCss}</style>
            <div id="cv-root">${compiledHtml}</div>
        `;

    }, [html, css, data, forwardedRef]);

    return (
        <div
            ref={forwardedRef || containerRef}
            className="origin-top bg-white shadow-xl"
            style={{
                width: '210mm',
                minHeight: '297mm',
                // We use CSS transform to scale the preview down to fit the screen.
                // This keeps the internal layout "thinking" it has full A4 size.
                transform: `scale(${scale})`
            }}
        />
    );
});

Renderer.displayName = 'Renderer';
