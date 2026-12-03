#!/usr/bin/env bash
set -euo pipefail
base="${1:?supply site URL}"
base="${base%/}"
for spec in '/|个人博客' '/posts/|文章' '/posts/hello/|第一次构建' '/about/|关于' '/health.json|"service":"personal-blog"'; do
  route="${spec%%|*}"
  pattern="${spec#*|}"
  body="$(curl --fail --silent --show-error --location --retry 2 --max-time 20 "${base}${route}")"
  grep -Fq "$pattern" <<< "$body"
  printf 'PASS %s\n' "$route"
done
code=$(curl --silent --show-error --max-time 20 --output /dev/null --write-out '%{http_code}' "$base/__not_a_real_blog_page__")
test "$code" = 404
printf 'PASS unknown route -> 404\n'
