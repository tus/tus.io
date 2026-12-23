import { getBlogPostSlug } from '@/lib/getBlogPostSlug'
import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'

const site = 'https://tus.io'

function toPlainText(html: string) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** A plain-text index of this site for AI agents, see https://llmstxt.org */
export const GET: APIRoute = async () => {
  const official = (await getCollection('implementations'))
    .filter(({ data }) => data.type === 'official')
    .sort((a, b) => a.data.name.localeCompare(b.data.name))
  const posts = (await getCollection('blog'))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .slice(0, 5)

  const protocol = (await getCollection('protocols')).find(
    ({ data }) => !data.version_outdated,
  )
  if (!protocol) throw new Error('Missing current protocol version')

  const list = (subtypes: string[]) =>
    official
      .filter(({ data }) => data.subtype && subtypes.includes(data.subtype))
      .map(
        ({ data }) =>
          `- [${data.name}](${data.href}): ${toPlainText(data.description)}`,
      )
      .join('\n')

  const body = `# tus

> tus is an open protocol for resumable file uploads over HTTP. An interrupted upload continues where it stopped, without sending the already uploaded data again.

The current version of the protocol is ${protocol.data.version}. The protocol and the official implementations are open source under the MIT license.

## Documentation

- [Protocol specification](${site}/protocols/resumable-upload): How tus clients and servers must behave, including the core protocol and its extensions
- [FAQ](${site}/faq): Common questions about using and integrating tus
- [All implementations](${site}/implementations): Official and community clients and servers
- [Demo](${site}/demo): Upload a file from the browser, then pause and resume it
- [Support](${site}/support): Where to get help

## Official clients

${list(['client', 'both'])}

## Official servers

${list(['server', 'both'])}

## Browser uploader with a user interface

- [Uppy](https://uppy.io/docs/tus/): File uploader for web browsers that uploads with tus through its @uppy/tus plugin

## Standardization

- [Resumable Uploads for HTTP](https://datatracker.ietf.org/doc/draft-ietf-httpbis-resumable-upload/): The IETF draft that grew out of the work on tus

## Optional

${posts
  .map(
    ({ id, data }) =>
      `- [${data.title}](${site}/blog/${getBlogPostSlug(id)})${data.meta_description ? `: ${data.meta_description.trim()}` : ''}`,
  )
  .join('\n')}
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
