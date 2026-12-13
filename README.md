# LCS Social Sequence Analyzer

Aplikasi web akademik untuk memenuhi Tugas Besar mata kuliah **Analisis Kompleksitas Algoritma (AKA) 2026/2027**. Aplikasi ini mengimplementasikan algoritma **Longest Common Subsequence (LCS)** secara **Iteratif (Bottom-Up Dynamic Programming)** dan **Rekursif (Top-Down Dynamic Programming dengan Memoization)** pada studi kasus urutan aktivitas media sosial, dilengkapi mesin benchmark aktual, visualisasi step-by-step, analisis kompleksitas, serta generator laporan.

---

## 1. Deskripsi Proyek

Dalam aktivitas media sosial, setiap pengguna menghasilkan rangkaian interaksi seperti `POST`, `LIKE`, `COMMENT`, `SHARE`, `FOLLOW`, dan `REACT`. **LCS Social Sequence Analyzer** membandingkan dua urutan aktivitas (`User A` dan `User B`) untuk menemukan pola subsequence terpanjang yang muncul dengan urutan relatif sama tanpa harus bersebelahan secara langsung.

Contoh:
- **User A:** `POST → LIKE → COMMENT → SHARE → LIKE → FOLLOW`
- **User B:** `LIKE → COMMENT → SHARE → POST → FOLLOW`
- **Hasil LCS:** `LIKE → COMMENT → SHARE → FOLLOW` (Panjang = **4**)

---

## 2. Teknologi yang Digunakan

- **Frontend Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS 3 (Dark Analytics Theme)
- **Visualisasi Grafik:** Recharts
- **Ikon:** Lucide React
- **Pengolahan CSV:** PapaParse
- **Automated Testing:** Vitest

---

## 3. Cara Instalasi

Pastikan Node.js (versi 18+) dan npm telah terpasang, lalu jalankan:

```bash
npm install
```

---

## 4. Cara Menjalankan Aplikasi

Mode pengembangan (*development server*):

```bash
npm run dev
```

Menjalankan pengujian unit dan validasi algoritma:

```bash
npm test
```

Membuat *production build* dan memeriksa tipe TypeScript:

```bash
npm run build
```

---

## 5. Penjelasan Algoritma & Kompleksitas

### A. Iterative LCS (Bottom-Up Dynamic Programming)
Membangun tabel 2D `dp[0..n][0..m]` secara iteratif dari subproblem terkecil hingga `(n, m)`:
- Jika `A[i - 1] === B[j - 1]`, maka `dp[i][j] = dp[i - 1][j - 1] + 1`.
- Jika berbeda, maka `dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])`.
- Melakukan *backtracking* dari `(n, m)` ke `(0, 0)` untuk merekonstruksi subsequence.
- **Time Complexity:** $O(n \times m)$
- **Space Complexity:** $O(n \times m)$

### B. Recursive LCS (Top-Down Dynamic Programming + Memoization)
Menggunakan fungsi rekursif `solve(i, j)` yang benar-benar memanggil dirinya sendiri dengan cache `memo[i][j]` (diinisialisasi `-1`) agar setiap subproblem hanya dihitung satu kali:
- **Time Complexity:** $O(n \times m)$ dengan memoization (dibandingkan $O(2^{n + m})$ pada rekursi naif tanpa cache).
- **Space Complexity:** $O(n \times m)$ tabel memoization + $O(n + m)$ *call stack* rekursi.
- Aplikasi juga menyediakan mode **Naive Recursive (tanpa memoization)** dengan batas aman `n, m ≤ 14` sebagai demonstrasi ledakan panggilan eksponensial.

---

## 6. Cara Melakukan Benchmark

1. Buka halaman **Benchmark & Grafik**.
2. Pilih ukuran input yang ingin diuji (misal: `10, 20, 50, 100, 200, 500, 1000, 2000` atau tambahkan ukuran kustom).
3. Pilih skenario uji (`Random`, `Identical / Best Case`, `Disjoint / Worst Case`, atau `SNAP-Derived Simulation`), jumlah *trials*, dan *warm-up runs*.
4. Klik **Jalankan Benchmark**.
   - Kedua algoritma menerima **input sequence yang persis sama** per ukuran.
   - Pengukuran menggunakan `performance.now()`, *warm-up*, *adaptive batching* untuk input sangat kecil agar tidak menghasilkan `0 ms` palsu, pergantian urutan eksekusi antar-trial, dan validasi kesetaraan hasil otomatis.
5. Hasil dapat diekspor ke CSV dan otomatis muncul pada halaman **Performance Analysis** serta **Generator Laporan**.

---

## 7. Struktur Direktori

```text
├── public/samples/                  # Contoh file CSV sequence & SNAP sample edges
├── src/
│   ├── algorithms/
│   │   ├── lcsIterative.ts          # Implementasi Bottom-Up DP Iteratif
│   │   ├── lcsRecursive.ts          # Implementasi Top-Down DP Rekursif + Memoization
│   │   ├── lcsNaiveRecursive.ts     # Demo Rekursif Naif tanpa cache (dibatasi n <= 14)
│   │   ├── validation.ts            # Validasi subsequence & suite pengujian otomatis
│   │   ├── visualizerSteps.ts       # Generator langkah DP & call stack rekursif
│   │   └── __tests__/lcs.test.ts    # Automated unit & stress tests (Vitest)
│   ├── benchmark/
│   │   ├── benchmarkEngine.ts       # Mesin benchmark high-resolution (performance.now)
│   │   └── generator.ts             # Generator sequence deterministik (seeded PRNG)
│   ├── components/
│   │   ├── analyzer/                # Input sequence & tampilan hasil LCS
│   │   ├── benchmark/               # Grafik Recharts & tabel hasil benchmark
│   │   ├── common/                  # Badge, StatCard, EmptyState
│   │   ├── layout/                  # Sidebar & Header
│   │   └── visualizer/              # Komponen visualisasi Tabel DP & Call Stack/Memo
│   ├── context/AppContext.tsx       # State global & persistensi lokal
│   ├── data/
│   │   ├── csvParser.ts             # Impor/Ekspor CSV via PapaParse
│   │   ├── presets.ts               # Contoh preset berlabel simulasi/SNAP
│   │   └── snapReference.ts         # Referensi Stanford SNAP & transformer graf
│   ├── pages/                       # 6 halaman utama aplikasi
│   ├── types/lcs.ts                 # Definisi tipe TypeScript
│   └── utils/                       # Formatter & generator laporan Markdown
└── package.json
```

---

## 8. Referensi Dataset & Transparansi

- **Dataset Referensi:** Stanford SNAP — *Social circles: Facebook (`ego-Facebook`)*  
  URL: https://snap.stanford.edu/data/ego-Facebook.html  
  Sitasi: J. McAuley and J. Leskovec. *Learning to Discover Social Circles in Ego Networks*. NIPS, 2012. (4.039 nodes, 88.234 edges, 10 ego-networks).
- **Catatan Transparansi Akademik:** Dataset Stanford SNAP `ego-Facebook` berisi topologi jaringan pertemanan (`nodes`, `edges`, `circles`), **bukan** riwayat log aktivitas pengguna (`POST`, `LIKE`, `COMMENT`, dll.). Aplikasi ini memisahkan secara jelas antara data manual pengguna, data impor CSV, data simulasi, dan data hasil transformasi graf (`BFS(seed) -> token[degree mod 6]`).

---

## 9. Deploy ke Vercel

Proyek ini sudah dikonfigurasi melalui `vercel.json` dan `.gitignore` untuk deployment di Vercel (`vite` framework preset, output direktori `dist`).

### Opsi A — Deploy via GitHub + Vercel Dashboard (Direkomendasikan)
1. Commit dan push perubahan ke repositori GitHub (`origin/main`):
   ```bash
   git add .
   git commit -m "Prepare project for Vercel deployment"
   git push
   ```
2. Buka [Vercel Dashboard](https://vercel.com/new) dan pilih **Add New... → Project**.
3. Import repositori GitHub `CheeseKEJU-ID/aka-tubes`.
4. Pastikan pengaturan build sesuai `vercel.json`:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Klik **Deploy**.

### Opsi B — Deploy via Vercel CLI
Pastikan Anda sudah login ke akun Vercel, lalu jalankan dari root proyek:
```bash
npx vercel
```
Untuk langsung deploy ke production:
```bash
npx vercel --prod
```
