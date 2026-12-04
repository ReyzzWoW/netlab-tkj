# NETLAB TKJ — Learn. Simulate. Connect.

Website belajar jaringan komputer interaktif untuk siswa SMK TKJ. Tanpa backend dan database; progres disimpan di LocalStorage.

## Menjalankan

Butuh Node.js 18.18 atau lebih baru (disarankan 20/22 LTS) dan internet saat instalasi pertama.

```bash
npm install
npm run dev        # buka http://localhost:3000
```

Produksi:

```bash
npm run build
npm start
```

Pemeriksaan:

```bash
npm run typecheck
npm test
```

## Fitur

| Halaman | Isi |
|---|---|
| `/` | Dashboard: progres, statistik, aktivitas terakhir |
| `/materi` | 6 modul dengan ilustrasi, contoh, dan cek pemahaman |
| `/osi` | OSI Explorer dan tebak layer |
| `/playground` | PC, server, switch, router, kabel, static route, ping, DNS |
| `/subnetting` | Kalkulator, tampilan biner, pecah subnet, latihan soal |
| `/kabel` | Straight/crossover (T568A/B) dan LAN tester |
| `/cli` | Latihan perintah Cisco dan MikroTik beserta tugas |
| `/paket` | Perjalanan paket HTTPS, DNS, dan ping |
| `/firewall` | Aturan allow/block berurutan dan 3 misi |
| `/troubleshooting` | 6 kasus gangguan |
| `/kuis` | 34 soal, skor dan pembahasan |
| `/flashcards` | 36 kartu istilah |
| `/achievement` | XP, level, 12 badge, reset progres |

## Struktur

```
src/
  app/          halaman (Next.js App Router)
  components/   ui, layout, materi, network
  data/         materi, kuis, kartu, kasus, misi firewall
  lib/          logika murni (IP, ping, CLI, firewall, kabel, progres)
tests/          tes logika
```

## Mengembangkan konten

- Materi: `src/data/materials.ts`
- Soal: `src/data/quiz.ts` (`answer` adalah indeks mulai dari 0)
- Flashcard: `src/data/cards.ts`
- Kasus troubleshooting: `src/data/challenges.ts` (tambahkan juga solusinya di `tests/logic.test.ts`)

## Batasan simulator

Simulator ini untuk belajar konsep, bukan emulator perangkat asli. CLI hanya mendukung perintah yang muncul lewat `?`, dan konfigurasinya tidak terhubung ke Playground. Playground belum mensimulasikan VLAN, DHCP, STP, atau routing dinamis. Konfigurasi CLI hilang saat halaman ditinggalkan; Playground tersimpan jika tombol **Simpan** ditekan.
