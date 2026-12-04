import { SITE_CONFIG } from '@/config';

export async function GET() {
    const site = SITE_CONFIG.site;
    const title = SITE_CONFIG.title;
    const description = SITE_CONFIG.description;

    const content = `\uFEFF# ${title}

> ${description}

## Core Resources

- [Homepage](${site}/)
- [Blog](${site}/blog)
- [Gallery](${site}/gallery)
- [Traces](${site}/traces)
- [About](${site}/about)

## Content Index

- [LLMs Full Index](${site}/llms-full.txt) - Complete index of public content with raw Markdown links where available.

`;

    return new Response(content, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8'
        }
    });
}
