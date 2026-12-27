// Display title for the current role in the 3D world (owner's wording).
// Applies only to the open-ended Picari role; every other title comes from resume.json as is.
const CURRENT_COMPANY = 'Picari'
export const CURRENT_TITLE = 'Founding Engineer / Engineering Manager'

export const displayRole = (company, role, short = false) => {
    if (company === CURRENT_COMPANY && role.endYear === null) return CURRENT_TITLE

    return short ? role.shortRole || role.role : role.role
}
