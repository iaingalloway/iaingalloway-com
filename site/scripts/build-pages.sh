#!/bin/sh
set -eu

case "${CF_PAGES_BRANCH:?CF_PAGES_BRANCH is required}" in
    main) base_url=https://iaingalloway.com/ ;;
    *) base_url=${CF_PAGES_URL:?CF_PAGES_URL is required for preview builds} ;;
esac

HUGO_ENV=production HUGO_CLOUDFLARE_PAGES=1 \
    hugo --source site --destination public-cloudflare-pages --gc --minify --baseURL "$base_url"
cp site/pages/* site/public-cloudflare-pages/
