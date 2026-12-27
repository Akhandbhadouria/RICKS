#!/bin/sh
# ONE-COMMAND SETUP of a working copy of the cartoon-shorts-kit on macOS or Linux (an agent can run it as is).
#   sh scripts/setup.sh            run from the working copy's root (the folder with package.json)
# Needs: Node 20+, ffmpeg (with ffprobe), and uv (https://docs.astral.sh/uv/: it also fetches Python 3.12). It installs the
# Node packages, the free CC0 skies/textures, two Python environments, Remotion's headless browser, then runs the checks.
# Keys are NOT part of the kit: see INSTALL.md (Gemini voice key; YouTube OAuth client, only to upload).
set -e
cd "$(dirname "$0")/.."
ok() { printf "  \033[32mok\033[0m  %s\n" "$1"; }
need() { command -v "$1" >/dev/null 2>&1 || { echo "MISSING: $1 — $2"; exit 1; }; }
echo "== prerequisites"
need node "install Node 20+ (https://nodejs.org or: brew install node)"; need npm "comes with Node"
need ffmpeg "install ffmpeg (brew install ffmpeg / apt install ffmpeg)"; need ffprobe "comes with ffmpeg"
need uv "install uv: curl -LsSf https://astral.sh/uv/install.sh | sh"
node -e 'process.exit(parseInt(process.versions.node) >= 20 ? 0 : 1)' || { echo "Node 20+ needed (found $(node -v))"; exit 1; }
ok "node $(node -v), ffmpeg, uv"
echo "== node packages";   npm install --no-audit --no-fund >/dev/null && ok "npm install"
echo "== free assets";     node scripts/fetch_assets.mjs | tail -1
echo "== python: .venv312 (sound, whisper, fear mix)"
[ -d .venv312 ] || uv venv --python 3.12 .venv312 >/dev/null
uv pip install --python .venv312 -r requirements-audio.txt >/dev/null && ok ".venv312"
echo "== python: .venv (timing, gemini voice, youtube)"
[ -d .venv ] || uv venv --python 3.12 .venv >/dev/null
uv pip install --python .venv -r requirements-tools.txt >/dev/null && ok ".venv"
echo "== remotion headless browser"; npx remotion browser ensure >/dev/null 2>&1 && ok "browser"
echo "== checks"
if npm run typecheck >/dev/null 2>&1; then ok "typecheck"; else echo "FAIL: typecheck (npm run typecheck shows why)"; exit 1; fi
npm run check 2>&1 | tail -1 | tee /dev/stderr | grep -q "RESULT: PASS" || { echo "FAIL: npm run check"; exit 1; }
for s in _template nine_reindeer; do
  r=$(npx tsx "shorts/$s/checks.ts" 2>&1) || true
  if echo "$r" | grep -q "CHECKS FAIL" || ! echo "$r" | grep -q "ALL FILM CHECKS PASS"; then echo "FAIL: npx tsx shorts/$s/checks.ts"; echo "$r" | tail -8; exit 1; fi
  ok "checks of $s"
done
npx tsx scripts/pose_scan.ts _template | tail -1
mkdir -p ~/.config/cartoon-shorts-kit
[ -f ~/.config/cartoon-shorts-kit/gemini_api_key ] && ok "gemini key found" || echo "  NOTE: put your Gemini API key in ~/.config/cartoon-shorts-kit/gemini_api_key (the narration voice; INSTALL.md)"
echo "== done. Next: open this folder in your AI agent and ask for a video (AGENTS.md tells it what to read)."
