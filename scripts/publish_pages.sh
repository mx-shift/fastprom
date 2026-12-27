#!/usr/bin/env bash
# Build the update page for GitHub Pages: the page from this tree, its
# bundle (firmware, DFU stage, recovery loader, fabrics) from a firmware
# release. Run by .github/workflows/pages.yml; runs the same here.
#
#   scripts/publish_pages.sh [TAG] [--push]
#
# TAG defaults to the latest fw-v* release that has its fabric
# (scripts/release_fabric.sh --upload adds it after CI publishes the
# release). The bundle is the release's own, checked against its SHA256SUMS,
# never rebuilt. The browser tests run against it (make web-test), the
# published-bundle ones included. With --push, build/web becomes a new
# commit on the gh-pages branch, pushed to origin; without, nothing is
# published. Needs gh, python3 with PyYAML, and the firmware's container
# (make fw-image).
set -euo pipefail
cd "$(dirname "$0")/.."

TAG= PUSH=
for a in "$@"; do
    case $a in
        --push) PUSH=1 ;;
        *) TAG=$a ;;
    esac
done

die() { echo "publish_pages: $*" >&2; exit 1; }

if [ -z "$TAG" ]; then
    for t in $(gh release list --exclude-drafts --exclude-pre-releases --limit 50 \
                   --json tagName -q '.[].tagName' | grep '^fw-v'); do
        if gh release view "$t" --json assets -q '.assets[].name' \
               | grep -q "^fastprom-fabric-${t#fw-v}\.zip$"; then
            TAG=$t
            break
        fi
    done
    [ -n "$TAG" ] || die "no fw-v* release has its fabric yet"
fi
VERSION=${TAG#fw-v}

DL=build/pages/$TAG
rm -rf "$DL" && mkdir -p "$DL"
gh release download "$TAG" --dir "$DL" -p "fastprom-web-$VERSION.zip" -p SHA256SUMS
(cd "$DL" && sha256sum --check --ignore-missing --quiet SHA256SUMS) \
    || die "fastprom-web-$VERSION.zip does not match $TAG's SHA256SUMS"
python3 -m zipfile -e "$DL/fastprom-web-$VERSION.zip" "$DL"
BUNDLE=$DL/fastprom-web/bundle
[ -f "$BUNDLE/manifest.json" ] || die "$TAG's page has no bundle"

HEAD_SHA=$(git rev-parse --short HEAD)
make -s web-test WEB_BUNDLE="$BUNDLE"
touch build/web/.nojekyll
echo "publish_pages: the page from $HEAD_SHA, the bundle from $TAG"

[ -n "$PUSH" ] || { echo "publish_pages: not pushed; rerun with --push to publish"; exit 0; }

SITE=build/pages/gh-pages
git worktree remove --force "$SITE" 2>/dev/null || rm -rf "$SITE"
git fetch -q origin gh-pages
git worktree add -q --detach "$SITE" origin/gh-pages
rsync -a --delete --exclude .git build/web/ "$SITE"/
cd "$SITE"
git add -A
if git diff --cached --quiet; then
    echo "publish_pages: gh-pages already has this page"
else
    git commit -q -m "The update page from $HEAD_SHA, firmware $VERSION"
    git push -q origin HEAD:gh-pages
    echo "publish_pages: pushed to gh-pages"
fi
