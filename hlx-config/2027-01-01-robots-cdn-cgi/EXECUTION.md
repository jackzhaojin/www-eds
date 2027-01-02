# EXECUTION: robots.txt keeps crawlers off /cdn-cgi/ (2027-01-01)

Org `jackzhaojin`, site `www-eds`, base `https://admin.hlx.page`. Auth: the da-auth IMS token as `Authorization: Bearer` (never printed or saved). Every response is in `execution-files/`. Jack's yes: "yes, add it ... do your best and be the SEO expert".

Search Console's check of the 404 group failed on 2026-12-18 on one URL, `/cdn-cgi/l/email-protection`: the link Cloudflare's email obfuscation writes in place of an email address, here on the adaptTo() demo site's pages. Opened directly it is a 404, and Cloudflare answers it before the Worker runs, so a noindex header can't reach it. `/cdn-cgi/` is Cloudflare's own folder; none of the site's pages are in it.

## Step 1: GET before - COMPLETED

`GET /config/jackzhaojin/sites/www-eds/robots.txt`: 200, identical to `../robots.txt`.

## Step 2: SET - COMPLETED

`POST /config/.../robots.txt`, `Content-Type: text/plain`: `Disallow: /cdn-cgi/` after `Allow: /`. Nothing else changed. 200.

## Step 3: GET after - COMPLETED

200, identical to the file sent. `https://www.jackzhaojin.com/robots.txt` served it within seconds. Google's copy was from 2026-12-26, so a recrawl of robots.txt was requested in Search Console (Settings > robots.txt).

Don't add the `NOT_FOR_SEARCH` paths (`edge/src/routes.mjs`) here: a crawler that can't fetch them never sees their noindex.

Rollback: POST `step-1.1-get-robots-txt-response.txt` the same way.
