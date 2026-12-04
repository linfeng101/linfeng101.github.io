#!/usr/bin/env bash
set -euo pipefail

usage() {
  printf 'Usage: %s SITE_URL | --migration SITE_URL | --dist DIST_DIR\n' "$0" >&2
  exit 2
}

mode=public
case "${1:-}" in
  --dist) mode=dist; shift ;;
  --migration) mode=migration; shift ;;
  -*) usage ;;
esac
[[ $# -eq 1 && -n "$1" ]] || usage
base="${1%/}"

fail() {
  printf 'FAIL %s\n' "$*" >&2
  exit 1
}

# Keep the default public check compatible with the previously deployed site
# so a rollback does not generate a false daily health alert.
legacy=(
  '/|个人博客' '/posts/|文章' '/posts/hello/|第一次构建' '/about/|关于'
  '/health.json|"service":"personal-blog"'
)
migration=(
  '/blog/|<!DOCTYPE html>' '/blog/hello/|第一次构建' '/gallery/|<!DOCTYPE html>'
  '/gallery/2025/exhibition-preview/|<!DOCTYPE html>'
  '/projects/|<!DOCTYPE html>' '/traces/|<!DOCTYPE html>'
  '/traces/2026/san-francisco-05/|雾线与岸线'
  '/search/|<!DOCTYPE html>' '/elsewhere/|<!DOCTYPE html>'
  '/rss.xml|<item>' '/sitemap.xml|<sitemapindex'
  '/sitemap-blog-0.xml|<urlset' '/sitemap-pages-0.xml|<urlset'
  '/pagefind/pagefind-entry.json|"hash":' '/pagefind/pagefind.js|'
)

check_route() {
  local spec="$1" route pattern target body
  route="${spec%%|*}"
  pattern="${spec#*|}"
  if [[ "$mode" == dist ]]; then
    case "$route" in
      */) target="${base}${route}index.html" ;;
      *) target="${base}${route}" ;;
    esac
    [[ -s "$target" ]] || fail "$route: missing or empty file $target"
    if [[ -n "$pattern" ]]; then
      grep -Fiq -- "$pattern" "$target" || fail "$route: missing marker $pattern"
    fi
  else
    body=$(curl --fail --silent --show-error --location --retry 2 --max-time 20 "${base}${route}") || fail "$route: request failed"
    [[ -n "$body" ]] || fail "$route: empty response"
    if [[ -n "$pattern" ]]; then
      grep -Fiq -- "$pattern" <<< "$body" || fail "$route: missing marker $pattern"
    fi
  fi
  printf 'PASS %s\n' "$route"
}

for spec in "${legacy[@]}"; do check_route "$spec"; done
if [[ "$mode" != public ]]; then
  for spec in "${migration[@]}"; do check_route "$spec"; done
  check_route '/404.html|<title>404'
fi

if [[ "$mode" != dist ]]; then
  if [[ "$mode" == migration ]]; then
    response=$(curl --silent --show-error --max-time 20 --write-out '\n%{http_code}' \
      "$base/__not_a_real_blog_page__") || fail 'unknown route: request failed'
    code="${response##*$'\n'}"
  else
    code=$(curl --silent --show-error --max-time 20 --output /dev/null \
      --write-out '%{http_code}' "$base/__not_a_real_blog_page__") || fail 'unknown route: request failed'
  fi
  [[ "$code" == 404 ]] || fail "unknown route: expected 404; got $code"
  if [[ "$mode" == migration ]]; then
    grep -Fiq '<title>404' <<< "${response%$'\n'*}" || fail 'unknown route: custom 404 HTML missing'
  fi
  printf 'PASS unknown route -> 404\n'
fi
