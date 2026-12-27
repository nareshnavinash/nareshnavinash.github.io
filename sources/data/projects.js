import { displayRole } from './currentTitle.js'

const res = await fetch('/data/resume.json')
const resume = await res.json()

// Display-only metadata per company (3D world visual config)
const companyDisplay = {
    TestGorilla: { titleSmall: ['Test', 'Gorilla'] },
    Freshworks: { titleSmall: ['Fresh', 'works'] },
    Cognizant: { titleSmall: ['Cogni', 'zant'] }
}

// Build company entries from career positions
const companyEntries = resume.career.positions.map((company) => {
    const display = companyDisplay[company.company] || { titleSmall: [company.company] }
    const roles = company.roles

    // Build pages from all roles and their sections
    const pages = roles.flatMap((role) =>
        role.sections.map((section) => ({
            header: displayRole(company.company, role),
            role: displayRole(company.company, role, true),
            subheader: `${company.company}  |  ${role.date}  |  ${role.location}`,
            section: section.title,
            points: section.points
        }))
    )

    // Default role shown before page-level role swapping (latest role first)
    const roleAttrs = roles[0] ? displayRole(company.company, roles[0], true) : ''

    return {
        title: company.company,
        titleSmall: display.titleSmall,
        url: company.url,
        attributes: { role: roleAttrs },
        distinctions: [],
        // One board page per resume section (keys are only used to index pages)
        images: pages.map((_, index) => `${company.company}-${index}`),
        pages
    }
})

// Open Source entry
const openSourceEntry = {
    title: 'Open Source',
    titleSmall: ['Open', 'Source'],
    url: resume.openSource.url,
    attributes: { role: resume.openSource.platforms.filter((p) => p !== 'GitHub') },
    distinctions: [],
    images: ['oss-1'],
    pages: [
        {
            header: 'Open Source Contributor',
            role: 'Open Source Contributor',
            subheader: resume.openSource.platforms.join('  |  '),
            section: resume.openSource.section,
            points: resume.openSource.points
        }
    ]
}

// Blog entry
const blogEntry = {
    title: 'Medium Blog',
    titleSmall: ['Medium', 'Blog'],
    url: resume.blog.url,
    attributes: { role: ['Writer', 'Author'] },
    distinctions: [],
    images: ['blog-1'],
    pages: [
        {
            header: 'Writer & Author',
            role: 'Writer & Author',
            subheader: `${resume.publications.book.publisher}  |  Medium`,
            section: resume.blog.section,
            points: resume.blog.points
        }
    ]
}

export default [...companyEntries, openSourceEntry, blogEntry]
