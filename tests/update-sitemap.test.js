// @vitest-environment node
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { updateSitemap } from '../scripts/update-sitemap.js'

const inputs = { '': ['home.html'], 'profile.html': ['css'] }
const url = (page) => `<url><loc>https://nareshnavinash.github.io/${page}</loc><lastmod>2000-01-01</lastmod></url>\n`

describe('update-sitemap', () => {
    let root
    const read = (path) => readFileSync(join(root, path), 'utf-8')
    const dates = () => [...read('static/sitemap.xml').matchAll(/<lastmod>([^<]+)</g)].map((m) => m[1])

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'sitemap-'))
        for (const dir of ['static', 'scripts', 'css']) mkdirSync(join(root, dir))
        writeFileSync(join(root, 'static/sitemap.xml'), url('') + url('profile.html'))
        writeFileSync(join(root, 'home.html'), 'home')
        writeFileSync(join(root, 'css/a.css'), 'a')
    })
    afterEach(() => rmSync(root, { recursive: true, force: true }))

    it('changes nothing on a second run', () => {
        expect(updateSitemap(root, '2001-01-01', inputs)).toEqual(['/', '/profile.html'])
        const before = read('static/sitemap.xml') + read('scripts/sitemap-hashes.json')
        expect(updateSitemap(root, '2002-02-02', inputs)).toEqual([])
        expect(read('static/sitemap.xml') + read('scripts/sitemap-hashes.json')).toBe(before)
    })

    it('dates only the page whose inputs changed', () => {
        updateSitemap(root, '2001-01-01', inputs)
        writeFileSync(join(root, 'css/a.css'), 'b')
        expect(updateSitemap(root, '2002-02-02', inputs)).toEqual(['/profile.html'])
        expect(dates()).toEqual(['2001-01-01', '2002-02-02'])
    })
})
