import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, it, expect } from 'vitest'
import {
    HOME_PATH,
    RESUME_PATH,
    applyRegions,
    buildRegions,
    esc,
    flattenRoles,
    generateHome,
    regionNames,
    shortDescription,
    typo
} from '../scripts/generate-home.js'

const html = readFileSync(HOME_PATH, 'utf8')
const resume = JSON.parse(readFileSync(RESUME_PATH, 'utf8'))
const page = new DOMParser().parseFromString(html, 'text/html')
const roles = flattenRoles(resume)
const z2 = (n) => String(n).padStart(2, '0')

describe('homepage matches resume.json', () => {
    it('has one stop per role, in résumé order', () => {
        const ids = Array.from(page.querySelectorAll('article.stop'), (a) => a.id)
        expect(ids).toEqual(roles.map((r) => `stop-${r.startYear}`))
    })

    it.each(roles.map((r) => [`${r.company} ${r.startYear}`, r]))('%s: company, title, dates and link', (_, r) => {
        const stop = page.getElementById(`stop-${r.startYear}`)
        expect(stop.querySelector('.who .co').textContent).toBe(r.company)
        expect(stop.querySelector('.who .co').getAttribute('href')).toBe(r.url)
        expect(stop.querySelector('.who .title').textContent).toBe(r.title)
        expect(stop.querySelector('.year').textContent).toBe(String(r.startYear))

        const times = Array.from(stop.querySelectorAll('.kicker time'), (t) => t.getAttribute('datetime'))
        const expected = [`${r.startYear}-${z2(r.startMonth)}`]
        if (!r.current) expected.push(`${r.endYear}-${z2(r.endMonth)}`)
        expect(times).toEqual(expected)
        expect(stop.querySelector('.kicker').textContent.includes('present')).toBe(r.current)

        const chip = page.querySelector(`.tl a[href="#stop-${r.startYear}"]`)
        expect(chip.querySelector('b').textContent).toBe(r.company)
        expect(chip.getAttribute('aria-label')).toContain(r.shortTitle)
    })

    it('uses the résumé title for every role in the detail-view data', () => {
        const kickers = Array.from(html.matchAll(/"kicker": \/\* gen:kicker-(\d+) \*\/("[^\n]*?")\/\* \/gen/g), (m) => [
            Number(m[1]),
            JSON.parse(m[2])
        ])
        expect(kickers).toEqual(
            roles.map((r) => [r.startYear, `${r.company} / ${r.startYear} / ${r.title.replace(/ \/ /g, ' · ')}`])
        )
    })

    it('labels the home-screen strands with the résumé companies and years', () => {
        const now = JSON.parse(html.match(/\/\* gen:home-tag-now \*\/(".*?")\/\* \/gen/)[1])
        expect(now).toContain(`<b>${roles[0].company}</b>`)
        const past = JSON.parse(html.match(/\/\* gen:home-tags \*\/(\[.*?\])\/\* \/gen/)[1])
        expect(past).toEqual(roles.slice(1).map((r) => [`${r.startYear}–${String(r.endYear).slice(2)}`, r.company]))
    })

    it('names the Picari role "Founding Engineer / Engineering Manager"', () => {
        const title = 'Founding Engineer / Engineering Manager'
        expect(roles[0].company).toBe('Picari')
        expect(roles[0].title).toBe(title)
        expect(page.querySelector('#stop-2026 .who .title').textContent).toBe(title)
        expect(page.querySelector('#home .role').textContent).toBe(title)
        expect(page.querySelector('title').textContent).toContain(title)
    })

    it('shows the résumé counts', () => {
        const os = resume.openSource
        const stats = page.querySelector('#home .stats').textContent
        expect(stats).toContain(`${os.totalMediumPosts}+`)
        expect(stats).toContain(String(os.publicRepoCount))
        expect(page.querySelectorAll('#sheet-open-source .repos > li')).toHaveLength(
            os.repos.starred.length + os.repos.recent.length
        )
        expect(page.querySelectorAll('#sheet-writing .arts a')).toHaveLength(
            os.pinnedArticles.length + os.recentArticles.length
        )
        expect(page.querySelectorAll('#sheet-certifications .certs')[0].children).toHaveLength(
            resume.certifications.items.length
        )
    })

    it('carries one Person in JSON-LD with the shared @id', () => {
        const blocks = page.querySelectorAll('script[type="application/ld+json"]')
        expect(blocks).toHaveLength(1)
        const person = JSON.parse(blocks[0].textContent)['@graph'].find((n) => n['@type'] === 'Person')
        expect(person['@id']).toBe('https://nareshnavinash.github.io/#naresh-sekar')
        expect(person.jobTitle).toBe(resume.personal.title)
        expect(person.worksFor.name).toBe(roles[0].company)
        expect(person.sameAs).toContain(resume.social.linkedin.url)
    })

    it('does not publish an email address or phone number', () => {
        expect(html).not.toContain(resume.personal.email)
        expect(html).not.toMatch(/mailto:|tel:/)
    })

    it('loads nothing from a third party', () => {
        expect(/fonts\.(googleapis|gstatic)\.com/.test(html)).toBe(false)
        const faces = Array.from(html.matchAll(/@font-face\{[^}]*\}/g), (m) => m[0])
        expect(faces).toHaveLength(9)
        for (const face of faces) {
            expect(face).toContain('font-display:swap')
            const file = face.match(/url\(\/fonts\/home\/([\w-]+\.woff2)\)/)[1]
            expect(existsSync(resolve(dirname(HOME_PATH), '../static/fonts/home', file))).toBe(true)
        }
        const preloads = Array.from(page.querySelectorAll('link[rel="preload"][as="font"]'), (l) =>
            l.getAttribute('href')
        )
        expect(preloads).toHaveLength(2)
        for (const href of preloads) expect(html).toContain(`url(${href})`)
        const external = Array.from(page.querySelectorAll('link[href], script[src], img[src]'))
            .map((el) => el.getAttribute('href') || el.getAttribute('src'))
            .filter((u) => /^(https?:)?\/\//.test(u) && !u.startsWith('https://nareshnavinash.github.io/'))
        expect(external).toEqual([])
    })
})

describe('generate-home', () => {
    it('leaves the committed page unchanged (page is up to date with resume.json)', () => {
        expect(generateHome(html, resume)).toBe(html)
    })

    it('is idempotent and only rewrites marked regions', () => {
        const changed = JSON.parse(JSON.stringify(resume))
        changed.openSource.totalMediumPosts += 7
        changed.career.positions[0].roles[0].role = 'A <b>new</b> / title'
        const once = generateHome(html, changed)
        expect(once).not.toBe(html)
        expect(generateHome(once, changed)).toBe(once)
        expect(once).toContain(`${changed.openSource.totalMediumPosts}+ posts`)
        expect(once).toContain('<span class="title">A &lt;b&gt;new&lt;/b&gt; / title</span>')

        const strip = (s) =>
            s.replace(
                /(<!-- gen:([\w-]+) -->|\/\* gen:([\w-]+) \*\/)[\s\S]*?(<!-- \/gen:\2 -->|\/\* \/gen:\3 \*\/)/g,
                '$1$4'
            )
        expect(strip(once)).toBe(strip(html))
        expect(generateHome(once, resume)).toBe(html)
    })

    it('marks every region it generates exactly once', () => {
        expect(regionNames(html).sort()).toEqual(Object.keys(buildRegions(resume)).sort())
    })

    it('rejects unknown, repeated and missing regions', () => {
        expect(() => applyRegions('<!-- gen:x -->a<!-- /gen:x -->', {})).toThrow(/no generator/)
        expect(() => applyRegions('<!-- gen:x -->a<!-- /gen:x --><!-- gen:x -->b<!-- /gen:x -->', { x: '1' })).toThrow(
            /marked twice/
        )
        expect(() => applyRegions('<p></p>', { x: '1' })).toThrow(/markers missing/)
        expect(applyRegions('/* gen:x */0/* /gen:x */ <!-- gen:y -->0<!-- /gen:y -->', { x: '1', y: '2' })).toBe(
            '/* gen:x */1/* /gen:x */ <!-- gen:y -->2<!-- /gen:y -->'
        )
    })

    it('rejects two roles starting in the same year', () => {
        const clash = JSON.parse(JSON.stringify(resume))
        clash.career.positions[1].roles[0].startYear = clash.career.positions[0].roles[0].startYear
        expect(() => flattenRoles(clash)).toThrow(/same year/)
    })

    it('escapes and typesets text', () => {
        expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#x27;&amp;&#x27;&lt;/a&gt;')
        expect(typo("  You're   here - now ")).toBe('You’re here – now')
    })

    it('shortens repository descriptions on sentence boundaries', () => {
        expect(shortDescription('')).toBe('')
        expect(shortDescription('Short one.')).toBe('Short one.')
        const long = 'First sentence here. ' + 'word '.repeat(40)
        expect(shortDescription(long)).toBe('First sentence here.')
        const commas = 'alpha beta gamma delta, '.repeat(8) + 'end'
        expect(shortDescription(commas)).toMatch(/delta\.$/)
        expect(shortDescription(commas).length).toBeLessThanOrEqual(120)
        expect(shortDescription('word '.repeat(60))).toMatch(/word…$/)
    })
})

describe('talk to me', () => {
    it('is offered at the home fan, in the top bar and as a plain link that works without JavaScript', () => {
        expect(page.querySelector('#home #talk #tk-btn').textContent).toContain('Talk to me')
        expect(page.querySelector('#home #tk-q').textContent).toContain('What are you building at Picari?')
        expect(page.querySelector('.bar #talkpill').textContent).toBe('Talk')
        expect(page.querySelector('#home .acts a[href="/talk.html"]').textContent).toBe('Talk to my résumé →')
    })

    it('says in the pane that answers come from an AI model, and shows no email or phone number', () => {
        const pane = page.getElementById('pane')
        expect(pane.getAttribute('role')).toBe('dialog')
        expect(page.getElementById('p-ainote').textContent).toContain(
            'Answers are generated by an AI model from Naresh’s résumé and can be wrong.'
        )
        expect(page.getElementById('p-privacy').textContent).toMatch(/Chrome.*Google/)
        expect(page.getElementById('p-full').getAttribute('href')).toBe('/talk.html')
        expect(html).not.toMatch(/prototype/i)
        expect(pane.textContent).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)
        expect(pane.textContent).not.toMatch(/\+\d[\d\s-]{9,}\d/)
    })

    it('suggests prepared questions and loads the conversation code only on demand', () => {
        const prepared = JSON.parse(readFileSync(resolve(dirname(HOME_PATH), '../static/data/ai-cache.json'), 'utf8'))
        const asked = Array.from(page.querySelectorAll('#p-chips .chip, #tk-q'), (b) => b.dataset.q)
        expect(asked).toHaveLength(7)
        expect(asked.filter((q) => !prepared.some((entry) => entry.q === q))).toEqual([])
        expect(html).toContain("s.src = '/js/talk-engine.js'")
        expect(html).not.toMatch(/<script[^>]+src=/)
        expect(existsSync(resolve(dirname(HOME_PATH), '../js/talk-engine.js'))).toBe(true)
    })
})
