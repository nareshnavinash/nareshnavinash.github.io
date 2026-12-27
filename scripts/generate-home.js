/**
 * Regenerates the data-driven regions of the homepage (sources/index.html) from resume.json.
 *
 * Regions are delimited in the page by markers and everything outside them is left byte-for-byte alone:
 *   markup:  <!-- gen:NAME -->...<!-- /gen:NAME -->
 *   script:  /* gen:NAME *\/.../* /gen:NAME *\/
 *
 * Curated copy (role headline, bullets, strand labels, detail diagrams) is hand-written and not touched.
 * Reads only the non-seo parts of resume.json.
 *
 * Usage: node scripts/generate-home.js [--check]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const HOME_PATH = resolve(ROOT, 'sources/index.html')
export const RESUME_PATH = resolve(ROOT, 'resume.json')

const SITE = 'https://nareshnavinash.github.io/'
const PERSON_ID = SITE + '#naresh-sekar'
const SHARE_IMAGE = SITE + 'social/share-image.jpg'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const EXT = ' target="_blank" rel="noopener"'

/** Typography used on the page: spaced hyphens become en dashes, straight apostrophes become curly. */
export function typo(s) {
    return String(s)
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/ - /g, ' – ')
        .replace(/(\w)'(\w)/g, '$1’$2')
}

export function esc(s) {
    return String(s).replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[c]
    )
}

const text = (s) => esc(typo(s))
const z2 = (n) => String(n).padStart(2, '0')

/** Every role of every position, newest first, in the order the stops appear on the page. */
export function flattenRoles(resume) {
    const out = []
    for (const position of resume.career.positions) {
        for (const role of position.roles) {
            out.push({
                company: position.company,
                url: position.url,
                title: role.role,
                shortTitle: role.shortRole || role.role,
                location: String(role.location || '').split(',')[0],
                startYear: role.startYear,
                startMonth: role.startMonth,
                endYear: role.endYear,
                endMonth: role.endMonth,
                current: role.endYear == null,
                manages: /manager/i.test(role.role)
            })
        }
    }
    const years = out.map((r) => r.startYear)
    if (new Set(years).size !== years.length) {
        throw new Error('generate-home: two roles start in the same year; stop ids (stop-YYYY) would collide')
    }
    return out
}

/** Short description for a repository card: whole sentences up to ~120 characters. */
export function shortDescription(description) {
    const full = typo(description || '')
    const LIMIT = 120
    if (full.length <= LIMIT) return full
    let out = ''
    for (const sentence of full.split(/(?<=[.!?])\s+/)) {
        const next = out ? `${out} ${sentence}` : sentence
        if (next.length > LIMIT) break
        out = next
    }
    if (out) return out
    const cut = full.slice(0, LIMIT)
    const comma = cut.lastIndexOf(', ')
    if (comma >= LIMIT * 0.6) return cut.slice(0, comma) + '.'
    return cut.slice(0, cut.lastIndexOf(' ')) + '…'
}

function roleDates(r) {
    const time = (y, m) => `<time datetime="${y}-${z2(m)}">${MONTHS[m - 1]} ${y}</time>`
    const end = r.current ? 'present' : time(r.endYear, r.endMonth)
    return `${time(r.startYear, r.startMonth)} – ${end}${r.location ? ' · ' + esc(r.location) : ''}`
}

function timeline(roles) {
    const yy = (y) => String(y).slice(2)
    const items = roles
        .slice()
        .reverse()
        .map((r) => {
            const months = r.current ? 5 : (r.endYear - r.startYear) * 12 + (r.endMonth - r.startMonth)
            const cls = [r.manages ? 'mg' : '', r.current ? 'now' : ''].filter(Boolean).join(' ')
            const span = `${r.startYear}–${r.current ? 'now' : yy(r.endYear)}`
            const label = `${r.company}, ${r.shortTitle}, ${r.manages ? 'leading teams, ' : ''}${r.startYear} to ${r.current ? 'now' : yy(r.endYear)}`
            return `        <li${cls ? ` class="${cls}"` : ''} style="--m:${Math.max(1, months)}"><a href="#stop-${r.startYear}" aria-label="${esc(label)}"><b>${esc(r.company)}</b><span>${span}</span></a></li>`
        })
    const companies = []
    for (const r of roles.slice().reverse())
        if (companies[companies.length - 1] !== r.company) companies.push(r.company)
    const seq = companies
        .map((c, i) => (i === companies.length - 1 ? `<span class="accent">${esc(c)}</span>` : esc(c)))
        .join(' → ')
    return `\n      <ol>\n${items.join('\n')}\n      </ol>\n      <p class="mono seq">${seq}</p>\n      `
}

function articleList(items) {
    const rows = items.map((a) => `      <li><a href="${esc(a.url)}"${EXT}>${text(a.title)}</a></li>`)
    return `    <ul class="arts">\n${rows.join('\n')}\n    </ul>`
}

function writingSheet(resume, posts) {
    const book = resume.publications.book
    const os = resume.openSource
    const byline = (book.bylineTemplate || 'by {author} · Published on {publisher}')
        .replace('{author}', book.author)
        .replace('{publisher}', book.publisher)
    return `
    <div class="card book">
      <h3>${text(book.title)}</h3>
      <p class="when">${text(byline)}</p>
      <p>${text(book.description)}</p>
      <p class="more"><a href="${esc(book.amazonUrl)}"${EXT}>View the book on Amazon ↗</a> · <a href="${esc(book.mediumUrl)}"${EXT}>All ${posts} posts on Medium ↗</a></p>
    </div>
    <h3 class="sheet-sub">Pinned articles</h3>
${articleList(os.pinnedArticles || [])}
    <h3 class="sheet-sub">Latest articles</h3>
${articleList(os.recentArticles || [])}
  `
}

function listWords(words) {
    return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words.join('')
}

function openSourceSheet(resume, repos, registries) {
    const s = resume.social
    const cards = repos.map((r) => {
        const name = esc(r.name)
        const links = [`<a href="${esc(r.url)}"${EXT} aria-label="${name} on GitHub">GitHub ↗</a>`]
        if (r.homepage)
            links.push(`<a href="${esc(r.homepage)}"${EXT} aria-label="${name} project page">Project page ↗</a>`)
        return `      <li><h3><a href="${esc(r.url)}"${EXT}>${name}</a></h3>${r.language ? `<i>${esc(r.language)}</i>` : ''}<p>${esc(shortDescription(r.description))}</p><p class="more">${links.join(' · ')}</p></li>`
    })
    const profiles = [
        [s.github, 'GitHub profile'],
        [s.npm, 'npm packages'],
        [s.pypi, 'PyPI packages'],
        [s.rubygems, 'RubyGems']
    ]
        .filter(([link]) => link && link.url)
        .map(([link, label]) => `      <li><a href="${esc(link.url)}"${EXT}>${label} ↗</a></li>`)
    return `
    <p class="sheet-lede">${resume.openSource.publicRepoCount} public repositories on GitHub; packages published on ${esc(listWords(registries))}.</p>
    <ul class="repos">
${cards.join('\n')}
    </ul>
    <ul class="links small">
${profiles.join('\n')}
    </ul>
  `
}

function certificationsSheet(resume) {
    const edu = resume.education
    const certs = resume.certifications.items.map(
        (c) => `      <li><b>${text(c.name)}</b><span>${text(c.issuer)}</span></li>`
    )
    const period = String(edu.period).replace(/\s*-\s*/, '–')
    return `
    <ul class="certs">
${certs.join('\n')}
    </ul>
    <h3 class="sheet-sub">Education</h3>
    <ul class="certs">
      <li><b>${text(edu.degree)}</b><span>${text(edu.school)} · ${esc(period)} · ${text(edu.location)}</span></li>
    </ul>
  `
}

function jsonLd(resume, roles) {
    const p = resume.personal
    const now = roles[0]
    const first = roles[roles.length - 1]
    const previous = roles.find((r) => r.company !== now.company)
    const years = Math.floor((now.startYear * 12 + now.startMonth - (first.startYear * 12 + first.startMonth)) / 12)
    const graph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Person',
                '@id': PERSON_ID,
                name: p.name,
                url: SITE,
                image: SHARE_IMAGE,
                jobTitle: p.title,
                description:
                    `${p.title} at ${now.company}. ${years}+ years in software` +
                    (previous ? `, previously ${previous.title} at ${previous.company}.` : '.'),
                worksFor: { '@type': 'Organization', name: now.company, url: now.url },
                alumniOf: { '@type': 'CollegeOrUniversity', name: resume.education.school },
                sameAs: Object.values(resume.social)
                    .map((link) => link.url)
                    .filter(Boolean)
            },
            {
                '@type': 'WebSite',
                '@id': SITE + '#website',
                url: SITE,
                name: p.name,
                inLanguage: 'en',
                about: { '@id': PERSON_ID },
                author: { '@id': PERSON_ID }
            }
        ]
    }
    // "<" is escaped so no value can close the script element.
    const json = JSON.stringify(graph, null, 1).replace(/</g, '\\u003c')
    return `\n<script type="application/ld+json">\n${json}\n</script>\n`
}

/** All generated regions, keyed by marker name. */
export function buildRegions(resume) {
    const roles = flattenRoles(resume)
    const os = resume.openSource
    const repos = [...(os.repos.starred || []), ...(os.repos.recent || [])]
    const registries = (os.platforms || []).filter((name) => name !== 'GitHub')
    const posts = `${os.totalMediumPosts}+`
    const certs = resume.certifications.items.length

    const regions = {
        jsonld: jsonLd(resume, roles),
        'home-role': esc(resume.personal.title).replace(' / ', ' <i>/</i> '),
        'home-tagline': text(resume.personal.tagline),
        'stat-posts': posts,
        'stat-repos': String(os.publicRepoCount),
        timeline: timeline(roles),
        // strand labels on the home screen: one per role, newest first (the current role is the accented one)
        'home-tag-now': JSON.stringify(
            `<span class="w">${roles[0].startYear}–now</span><span class="n">Today</span><b>${esc(roles[0].company)}</b>`
        ),
        'home-tags': JSON.stringify(
            roles.slice(1).map((r) => [`${r.startYear}–${String(r.endYear).slice(2)}`, esc(r.company)])
        ),
        'tile-writing': `1 book · ${posts} posts`,
        'tile-oss': `${repos.length} repos · ${registries.length} registries`,
        'tile-certs': `${certs} certification${certs === 1 ? '' : 's'}`,
        'sheet-writing': writingSheet(resume, posts),
        'sheet-oss': openSourceSheet(resume, repos, registries),
        'sheet-certs': certificationsSheet(resume)
    }
    roles.forEach((r, i) => {
        const id = `stop-${r.startYear}`
        regions[`${id}-kicker`] = `<span>Stop ${z2(i + 1)} / ${z2(roles.length)}</span><span>${roleDates(r)}</span>`
        regions[`${id}-who`] =
            `<a class="co" href="${esc(r.url)}"${EXT}>${esc(r.company)}</a><span class="title">${esc(r.title)}</span>`
        // The detail view splits its kicker on " / ", so a slash inside a title becomes a middle dot.
        regions[`kicker-${r.startYear}`] = JSON.stringify(
            `${r.company} / ${r.startYear} / ${r.title.replace(/ \/ /g, ' · ')}`
        )
    })
    return regions
}

const MARKER = /(<!-- gen:([\w-]+) -->|\/\* gen:([\w-]+) \*\/)([\s\S]*?)(<!-- \/gen:\2 -->|\/\* \/gen:\3 \*\/)/g

/** Names of the marked regions present in the page, in document order. */
export function regionNames(html) {
    return Array.from(html.matchAll(MARKER), (m) => m[2] || m[3])
}

/** Returns the page with every marked region replaced; throws on unknown, missing or repeated regions. */
export function applyRegions(html, regions) {
    const seen = new Set()
    const out = html.replace(MARKER, (all, open, htmlName, jsName, body, close) => {
        const name = htmlName || jsName
        if (!(name in regions)) throw new Error(`generate-home: no generator for region "${name}"`)
        if (seen.has(name)) throw new Error(`generate-home: region "${name}" is marked twice`)
        seen.add(name)
        return open + regions[name] + close
    })
    const missing = Object.keys(regions).filter((name) => !seen.has(name))
    if (missing.length) throw new Error(`generate-home: markers missing from the page: ${missing.join(', ')}`)
    return out
}

export function generateHome(html, resume) {
    const regions = buildRegions(resume)
    // A missing resume.json field must fail the build, not publish "undefined".
    for (const [name, value] of Object.entries(regions)) {
        if (/\b(undefined|null|NaN)\b/.test(String(value))) {
            throw new Error(`generate-home: region "${name}" has a missing value; check resume.json`)
        }
    }
    return applyRegions(html, regions)
}

/* v8 ignore start */
function main() {
    const check = process.argv.includes('--check')
    const before = readFileSync(HOME_PATH, 'utf8')
    const after = generateHome(before, JSON.parse(readFileSync(RESUME_PATH, 'utf8')))
    if (before === after) {
        console.log('generate-home: sources/index.html is up to date')
        return
    }
    if (check) {
        console.error('generate-home: sources/index.html is out of date; run `npm run generate-home`')
        process.exit(1)
    }
    writeFileSync(HOME_PATH, after)
    console.log('generate-home: sources/index.html regenerated from resume.json')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
/* v8 ignore stop */
