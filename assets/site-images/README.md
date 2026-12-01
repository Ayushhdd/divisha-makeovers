# Website photography

Keep full-resolution originals here. `manifest.json` lists the photos used by
the public website. The build copies these files byte for byte to their existing
public URLs for direct links and sharing metadata.

`npm run prepare:images` also generates a set of responsive WebP sizes directly
from the originals. It runs automatically before `npm run build:site` and
`npm run dev:site`. The browser picks a size for its screen and pixel density.
The gallery retains higher-quality copies for zoom, and the home hero keeps
its existing portrait crop and panorama. Each WebP filename includes a hash of
its contents, so browsers can cache it for a year and changes get a new URL.
The generated files in `public/` and `src/app/generated/image-versions.json`
are ignored by Git.

To add a photo, save the original here, add its relative path to `published` in
`manifest.json`, and render it with `SiteImage`. For replacements, keep the same
path if the original URL should stay available. Run `npm run prepare:images`
or build the site, then run `npm run test:images -- <base-url>` against the
running site to verify image delivery and caching.

The public site serves the WebPs as static files. To track new Image Optimization
usage after a deployment, filter Vercel's Usage dashboard to `divisha-makeovers`
and check cache reads and writes for that project.
