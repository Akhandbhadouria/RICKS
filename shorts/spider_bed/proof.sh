set -eu
D=out/spider_bed/approval
node shorts/spider_bed/proof.mjs
ffmpeg -v error -y -i "$D/Spider.png" -vf scale=864:-1 -q:v 2 "$D/preview.jpg"
