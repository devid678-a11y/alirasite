#!/bin/sh
set -eu

if [ "$#" -ne 0 ]; then
  echo "This command does not accept arguments." >&2
  exit 2
fi

app_dir=/var/www/alira
cd "$app_dir"
app_dir="$(pwd -P)"
active_build="$(readlink -f -- .next 2>/dev/null || true)"

case "$active_build" in
  ""|"$app_dir"/.next-release-*|"$app_dir"/.next-legacy-*|"$app_dir"/.next ) ;;
  *) echo "Refusing unexpected active build path: $active_build" >&2; exit 1 ;;
esac

for candidate in .next-release-* .next-legacy-*; do
  [ -e "$candidate" ] || [ -L "$candidate" ] || continue
  resolved="$(readlink -f -- "$candidate" 2>/dev/null || true)"
  case "$resolved" in
    "$app_dir"/.next-release-*|"$app_dir"/.next-legacy-* ) ;;
    *) echo "Refusing unexpected cleanup path: $candidate -> $resolved" >&2; exit 1 ;;
  esac
  [ "$resolved" = "$active_build" ] && continue
  echo "Removing inactive generated build $candidate"
  rm -rf -- "$candidate"
done
