// Facts about the site, shared by the pages and the agent files.
export const SITE = 'https://lietuva.dev'
export const DESCRIPTION =
  "We're connecting Lithuania's portals and registries into one modern registry, so the state, businesses and people can modernize faster."
export const MISSION = 'Modernizing Lithuania. Every portal and registry, open to AI.'
export const ORGS = {
  mcp: 'https://github.com/lietuva-mcp',
  dev: 'https://github.com/lietuva-dev',
}
export const REPO = 'https://github.com/lietuva-dev/lietuva.dev'
export const CONTRIBUTING = `${REPO}/blob/main/CONTRIBUTING.md`
export const SUGGEST = `${REPO}/issues/new?template=suggest-a-system.yml`
export const SELAN = 'https://selan.ai'
export const EMAIL = 'labas@lietuva.dev'

/** Whether this build is served by worker/, which answers the search and /mcp; GitHub Pages cannot. */
export const ON_WORKERS = process.env.ON_WORKERS === '1'

/** Cloudflare Web Analytics: counts visits without cookies. The token is public, it is in every page. */
export const ANALYTICS_TOKEN = '3f9d0113a22442bbb1a9e9cad0e6a2dc'
