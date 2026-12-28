/**
 * Updates <lastmod> in static/sitemap.xml, per page, only when that page's
 * source inputs change. Input hashes are committed in sitemap-hashes.json,
 * so running it again without changes rewrites nothing.
 */

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = 'https://nareshnavinash.github.io/'

// Keys are sitemap paths; values are files or folders relative to the repo root.
export const PAGE_INPUTS = {
    '': ['sources/index.html', 'js/talk-engine.js'],
    'profile.html': ['profile.html', 'resume.json', 'css', 'js'],
    'talk.html': ['sources/talk.html', 'js/talk-engine.js', 'js/naresh-ai.mjs', 'js/profile-render.js', 'resume.json'],
    'world.html': [
        'sources/world.html',
        'sources/index.js',
        'sources/threejs-override.js',
        'sources/Game',
        'sources/data',
        'sources/style',
        'resume.json'
    ]
}

function listFiles(root, rel) {
    const path = join(root, rel)
    if (!existsSync(path)) return []
    if (!statSync(path).isDirectory()) return [rel]
    return readdirSync(path)
        .filter((name) => !name.startsWith('.'))
        .flatMap((name) => listFiles(root, `${rel}/${name}`))
}

export function hashInputs(root, inputs) {
    const hash = createHash('sha256')
    for (const file of inputs.flatMap((rel) => listFiles(root, rel)).sort()) {
        hash.update(file)
            .update('\0')
            .update(readFileSync(join(root, file)))
            .update('\0')
    }
    return hash.digest('hex')
}

export function updateSitemap(root, today, pageInputs = PAGE_INPUTS) {
    const sitemapPath = join(root, 'static', 'sitemap.xml')
    const hashPath = join(root, 'scripts', 'sitemap-hashes.json')
    const hashes = existsSync(hashPath) ? JSON.parse(readFileSync(hashPath, 'utf-8')) : {}
    let xml = readFileSync(sitemapPath, 'utf-8')
    const changed = []

    for (const [page, inputs] of Object.entries(pageInputs)) {
        const hash = hashInputs(root, inputs)
        const key = `/${page}`
        if (hashes[key] === hash) continue
        const loc = `<loc>${SITE}${page}</loc>`
        const at = xml.indexOf(loc)
        if (at === -1) continue
        const head = xml.slice(0, at)
        const tail = xml.slice(at).replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${today}</lastmod>`)
        xml = head + tail
        hashes[key] = hash
        changed.push(key)
    }

    if (changed.length) {
        writeFileSync(sitemapPath, xml)
        writeFileSync(hashPath, `${JSON.stringify(hashes, null, 4)}\n`)
    }
    return changed
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
    const changed = updateSitemap(root, new Date().toISOString().split('T')[0])
    console.log(changed.length ? `sitemap.xml: updated lastmod for ${changed.join(', ')}` : 'sitemap.xml: unchanged')
}
