#!/bin/zsh -l
# Klik dua kali untuk menjalankan portfolio di localhost. Tutup jendela ini untuk berhenti.
cd "$(dirname "$0")" || exit 1
if ! command -v npm >/dev/null; then
  echo "Node.js belum terpasang. Pasang dari https://nodejs.org, lalu klik file ini lagi."
  exit 1
fi
[ -x node_modules/.bin/vite ] || npm install || exit 1
npm run dev
