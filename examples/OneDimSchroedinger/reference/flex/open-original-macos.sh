#!/bin/bash
set -euo pipefail

site=/Volumes/Untitled/akuklev/old_sites/akuklev-home/sites/anna-alekseeva.com/simulations
movie=${1:-"$site/OneDimSchroedinger.swf"}
if [[ $(uname -s) != Darwin || $# -gt 1 || ! -f "$movie" ]]; then
    echo "Usage on macOS: bash $0 [path/to/OneDimSchroedinger.swf]" >&2
    exit 1
fi

work=$(mktemp -d "${TMPDIR:-/tmp}/schroedinger-flex.XXXXXXXX")
cp "$movie" "$work/OneDimSchroedinger.swf"
cd "$work"
echo '5e10e6ff1ff544c2fa23a2c86126a97c351e216f7a64a020740599574ea8f204  OneDimSchroedinger.swf' | shasum -a 256 -c

fetch() {
    /usr/bin/curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --remote-name "$1"
}
base=https://fpdownload.adobe.com/pub/swz
for lib in framework_4.1.0.16076 spark_4.1.0.16076 sparkskins_4.1.0.16076 rpc_4.1.0.16076 osmf_flex.4.0.0.13495; do
    fetch "$base/flex/4.1.0.16076/$lib.swz"
done
fetch "$base/tlf/1.1.0.604/textLayout_1.1.0.604.swz"
fetch 'https://fpdownload.macromedia.com/pub/flashplayer/updaters/32/flashplayer_32_sa.dmg'

shasum -a 256 -c <<'HASHES'
95096d5cae030901d41a6ba82c98ae9a365646c35b8dfa6121ad401276f93328  framework_4.1.0.16076.swz
a783475e49c7c972c89b125d524838c5ebb7b5bb5efc185d8a91fb80e6f0cea0  spark_4.1.0.16076.swz
425cd58490e546a585b4443c4d38d2a40c60a8b2da106b780dfc10412200415f  sparkskins_4.1.0.16076.swz
d965742dc2f0eda3b9d9aa4f5806c48a5fc2ce00c51bc516c6bb2a4520774c5a  rpc_4.1.0.16076.swz
46ec97518e9df0c2cb773cded5625c2bc5ccf6618f0a4bd944e1537819403ca1  osmf_flex.4.0.0.13495.swz
44d3d9339ec8001719525dc72fbaf9fed3c4335a48fa2a8acecd1bd9188dc2dc  textLayout_1.1.0.604.swz
236ecef54a7d6c3eed739c74b7e14946b07b6156cbcedda3bbbf444f1d17023a  flashplayer_32_sa.dmg
HASHES

mkdir "$work/volume"
hdiutil attach -readonly -nobrowse -mountpoint "$work/volume" flashplayer_32_sa.dmg >/dev/null
trap 'hdiutil detach "$work/volume" >/dev/null' EXIT
ditto "$work/volume/Flash Player.app" "$work/Flash Player.app"
codesign --verify "$work/Flash Player.app"
open -n -a "$work/Flash Player.app" "$work/OneDimSchroedinger.swf"
printf 'Opened the original movie from %s\n' "$work"
