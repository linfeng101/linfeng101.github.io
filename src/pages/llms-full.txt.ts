import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '@/config';

export async function GET() {
    const site = SITE_CONFIG.site;
    const blogs = await getCollection('blog', ({ data }) => data.published);
    const pages = await getCollection('pages');
    const photos = await getCollection('photos');
    const traces = await getCollection('traces');

    const markdownExtension = (filePath?: string) => filePath?.endsWith('.mdx') ? '.mdx' : '.md';

    const content = `\uFEFF# ${SITE_CONFIG.title} Full Content Index

> This manifest provides a comprehensive index of all content on ${SITE_CONFIG.title}, with links to web versions and raw Markdown where available.

## Blog Posts

${blogs.map(entry => `- [${entry.data.title}](${site}/blog/${entry.id}) ([Raw Markdown](${site}/raw/blog/${entry.id}${markdownExtension(entry.filePath)}))`).join('\n')}

## Pages

${pages.map(entry => `- [${entry.data.title}](${site}/${entry.id}) ([Raw Markdown](${site}/raw/pages/${entry.id}${markdownExtension(entry.filePath)}))`).join('\n')}

## Gallery & Photos (Web Only)

${photos.map(entry => `- [${entry.data.name}](${site}/gallery/${entry.id.toLowerCase()})`).join('\n')}

## Traces

${traces.map(entry => `- [Trace: ${entry.data.title.replace(/^SYS_TRACE:\s*/i, '')}](${site}/traces/${entry.id})`).join('\n')}

## Elsewhere (External Channels)

${(SITE_CONFIG.elsewhere || []).map(entry => `- [${entry.name}${entry.handle ? ` (${entry.handle})` : ''}](${entry.url})`).join('\n')}
`;

    return new Response(content, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8'
        }
    });
}
