set -e
D=out/spider_bed
mkdir -p "$D/$1"
node_modules/.bin/esbuild shorts/spider_bed/offline.ts --bundle --outfile=$D/app.js
echo '<body style="display:none"><script src="app.js"></script></body>' > $D/offline.html
node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell --use-angle=metal --enable-unsafe-swiftshader --dump-dom "file://$PWD/$D/offline.html#$1" > $D/$1/data.txt
.venv/bin/python shorts/spider_bed/export.py "$D/$1"
