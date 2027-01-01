# Dhafin Rakha portfolio

Halaman portfolio dengan intro scroll: logo biru berputar, membesar sampai layar penuh, lalu terbuka sebagai jendela ke halaman Home.

## Menjalankan di localhost

Perlu Node.js 20.19.0 atau 22.12.0 ke atas (https://nodejs.org).

```bash
npm install
npm run dev
```

Browser terbuka otomatis di http://localhost:5173. Perubahan pada file langsung terlihat tanpa refresh manual.

## Melanjutkan dengan Claude Code

Buka terminal di folder ini, lalu jalankan:

```bash
claude
```

Claude Code membaca `CLAUDE.md` untuk memahami struktur proyek.

## Membuat versi siap upload

```bash
npm run build
```

Hasilnya ada di folder `dist`.

## Online di dhafinrakha.com

Website dihosting di GitHub Pages. Setiap `git push` ke `main` otomatis di-build dan diterbitkan oleh GitHub Actions (`.github/workflows/deploy.yml`). Progresnya bisa dilihat di tab Actions pada repo.

## Yang belum diisi

Link Fun dan About belum punya alamat. Di `index.html`, cari `data-todo`, isi `href`, lalu hapus atribut `data-todo`.
