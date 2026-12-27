# Order Processing Engine (OPE)

**Order Processing Engine (OPE)** adalah aplikasi pemrosesan pesanan berbasis Node.js yang dikembangkan sebagai proyek praktikum DevOps. Proyek ini menerapkan otomatisasi CI/CD, DevSecOps Security Scanning, containerization, monitoring, dan observability untuk meningkatkan kualitas serta kesiapan operasional aplikasi dalam menghadapi lonjakan trafik.

## 1. Tujuan Praktikum

Praktikum ini berfokus pada integrasi pipeline end-to-end, audit arsitektur, dan penyusunan operational runbook dengan skenario operasional sebagai berikut:

- Menjalankan aplikasi menggunakan Docker Compose.
- Menerapkan CI/CD melalui GitHub Actions.
- Melakukan security scanning menggunakan Gitleaks, Trivy, dan Semgrep.
- Memastikan backend dan frontend memiliki code coverage minimal 70%.
- Melakukan simulasi Flash Sale dengan 50 pesanan.
- Memantau performa aplikasi menggunakan Prometheus dan Grafana.
- Menguji mekanisme alert ketika API mengalami gangguan.
- Menyiapkan prosedur rollback tanpa menghapus data PostgreSQL.

## 2. Arsitektur Sistem

Aplikasi menggunakan arsitektur multi-tier dan multi-process dengan komponen berikut:

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Frontend | JavaScript, Vite, Nginx | Antarmuka pengguna dan dashboard |
| Backend API | Node.js, Express | Menangani permintaan dan pemrosesan pesanan |
| Background Worker | BullMQ | Memproses pekerjaan dari antrean |
| Database | PostgreSQL | Menyimpan data pesanan |
| Message Broker | Redis | Mengelola antrean pekerjaan |
| Monitoring | Prometheus | Mengumpulkan metrik aplikasi |
| Visualization | Grafana | Menampilkan dashboard dan alert |
| Containerization | Docker, Docker Compose | Menjalankan layanan dalam container |
| CI/CD | GitHub Actions | Otomatisasi pengujian dan pipeline |

Alur pemrosesan pesanan:

1. Pengguna membuat pesanan melalui frontend.
2. Frontend mengirim permintaan ke Backend API.
3. Backend memvalidasi dan menyimpan data pesanan.
4. Pekerjaan pemrosesan dikirim ke Redis menggunakan BullMQ.
5. Background Worker mengambil dan memproses pekerjaan.
6. Status dan riwayat pesanan diperbarui di PostgreSQL.

## 3. Struktur Direktori

```text
order-processing-engine/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── src/
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   │       └── flash-sale.js
│   ├── tests/
│   └── package.json
├── deployments/
│   ├── docker-compose.yml
│   └── .env.example
├── monitoring/
│   ├── prometheus/
│   │   └── prometheus.yml
│   └── grafana/
│       ├── dashboards/
│       │   └── ope-dashboard.json
│       └── provisioning/
│           ├── dashboards/
│           └── datasources/
├── docs/
│   └── screenshots/
├── .env
└── README.md
```

File `.env` digunakan untuk konfigurasi environment lokal dan tidak boleh diunggah ke repository. Gunakan `.env.example` sebagai template konfigurasi.

## 4. Prasyarat

Pastikan perangkat telah memiliki:

- Git
- Docker Desktop atau Docker Engine
- Docker Compose
- Node.js dan NPM (untuk pengembangan serta pengujian lokal)
- Akun GitHub untuk mengakses repository dan GitHub Actions

## 5. Menjalankan Aplikasi

### 5.1 Konfigurasi Environment

Dari direktori utama repository, salin template environment:

```bash
cp deployments/.env.example .env
```

Sesuaikan nilai environment berdasarkan kebutuhan aplikasi. Jangan membagikan password, token, atau credentials dari file `.env`.

### 5.2 Menjalankan Docker Compose

Jalankan seluruh layanan dengan perintah:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml up -d --build
```

Periksa status container:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml ps
```

Melihat log layanan:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml logs -f
```

Menghentikan layanan:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml stop
```

Untuk menghentikan dan menghapus container tanpa menghapus volume database:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml down
```

**Penting:** Jangan menggunakan `docker compose down -v` pada lingkungan praktikum karena perintah tersebut dapat menghapus volume PostgreSQL.

## 6. Pengujian dan Code Coverage

Pengujian otomatis menggunakan Vitest untuk memeriksa fungsi backend dan frontend.

### 6.1 Backend

Masuk ke direktori backend:

```bash
cd backend
```

Jalankan pengujian:

```bash
npm test
```

Jalankan pengujian dengan coverage:

```bash
npm run test:coverage
```

### 6.2 Frontend

Masuk ke direktori frontend:

```bash
cd frontend
```

Jalankan pengujian:

```bash
npm test
```

Jalankan pengujian dengan coverage:

```bash
npm run test:coverage
```

Jalankan production build:

```bash
npm run build
```

### 6.3 Hasil Validasi Pengujian

Berdasarkan pengujian lokal terakhir, diperoleh hasil sebagai berikut:

| Komponen | Test Files | Tests Passed | Statement | Branch | Functions | Lines |
|---|---:|---:|---:|---:|---:|---:|
| Backend | 8 | 65 | 96.81% | 86.86% | 83.33% | 96.81% |
| Frontend | 8 | 50 | 98.84% | 78.48% | 90.90% | 98.84% |

Seluruh pengujian ESLint berhasil dijalankan. Frontend juga berhasil melalui proses production build menggunakan Vite.

Dengan demikian, backend dan frontend telah memenuhi target code coverage praktikum, yaitu minimal 70%.

Hasil pengujian dan coverage digunakan sebagai salah satu quality gate dalam pipeline CI.

## 7. DevSecOps Security Scanning

Pipeline CI/CD mengintegrasikan tiga alat keamanan:

### Gitleaks

Digunakan untuk mendeteksi kemungkinan kebocoran secret, API key, password, dan credentials di dalam repository.

### Trivy

Digunakan untuk memindai kerentanan keamanan dan kesalahan konfigurasi pada artefak container serta konfigurasi yang diperiksa.

### Semgrep

Digunakan untuk melakukan Static Application Security Testing (SAST) guna menemukan potensi masalah keamanan pada kode dan konfigurasi.

Pipeline menerapkan pemeriksaan keamanan dengan prioritas pada temuan HIGH dan CRITICAL sesuai konfigurasi masing-masing scanner.

## 8. CI/CD Pipeline

GitHub Actions digunakan untuk mengotomatisasi proses pemeriksaan kualitas dan keamanan aplikasi.

Tahapan pipeline meliputi:

1. Checkout source code.
2. Instalasi dependensi.
3. Backend linting dan testing.
4. Backend code coverage.
5. Frontend linting dan testing.
6. Frontend code coverage.
7. Frontend production build.
8. Gitleaks security scanning.
9. Trivy security scanning.
10. Semgrep security scanning.
11. Build dan push Docker image ke GitHub Container Registry (GHCR) setelah pemeriksaan prasyarat berhasil.

Pipeline membantu memastikan perubahan kode telah melewati pemeriksaan kualitas dan keamanan sebelum dipublikasikan sebagai Docker image.

## 9. Flash Sale Simulation

Fitur Flash Sale ditambahkan untuk menguji alur pembuatan pesanan dalam skenario peningkatan aktivitas pengguna.

Karakteristik simulasi:

- Jumlah pesanan: 50 order.
- Maksimal worker bersamaan: 5.
- Pembuatan pesanan melalui frontend.
- Pemrosesan pesanan dilakukan oleh backend dan background worker.
- Hasil simulasi dapat digunakan untuk mengamati aktivitas aplikasi melalui dashboard monitoring.

Simulasi ini digunakan untuk menguji alur pemrosesan pesanan dan aktivitas sistem. Hasil 50 pesanan tidak dengan sendirinya menjadi bukti bahwa aplikasi telah mencapai benchmark throughput 5 kali lipat.

## 10. Monitoring dan Observability

### 10.1 Prometheus

Prometheus digunakan untuk mengumpulkan metrik dari backend melalui endpoint:

```text
/metrics
```

Alamat akses lokal:

```text
http://localhost:9090
```

Target monitoring aplikasi dapat diperiksa melalui:

```text
http://localhost:9090/targets
```

Target API diharapkan memiliki status **UP**.

### 10.2 Grafana

Grafana digunakan untuk visualisasi metrik aplikasi dan pemantauan kondisi operasional.

Alamat akses lokal:

```text
http://localhost:3001
```

Dashboard OPE menyediakan visualisasi untuk:

- API CPU Usage.
- API Memory Usage.
- HTTP Requests per Second.
- HTTP Latency P95.
- Node.js Event Loop Lag P99.

Dashboard dikonfigurasi melalui file provisioning dan dashboard JSON di direktori `monitoring/grafana/`.

### 10.3 Alerting

Alert digunakan untuk memberikan notifikasi ketika API mengalami gangguan.

Pengujian dilakukan dengan menghentikan layanan API:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml stop api
```

Setelah alert terpicu, layanan API dipulihkan:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml start api
```

Status alert kemudian diperiksa hingga kembali normal. Notifikasi Discord digunakan untuk menunjukkan proses alert dan pemulihan.

## 11. Rollback dan Pemulihan Layanan

Rollback dilakukan untuk mengembalikan aplikasi ke versi stabil sebelumnya ketika deployment baru mengalami masalah.

Prinsip rollback:

1. Identifikasi versi aplikasi yang mengalami gangguan.
2. Tentukan image tag versi stabil sebelumnya.
3. Sesuaikan konfigurasi deployment agar menggunakan versi stabil.
4. Jalankan kembali layanan yang terdampak.
5. Periksa status container dan health endpoint.
6. Pastikan koneksi PostgreSQL dan Redis kembali normal.

Contoh pemeriksaan layanan:

```bash
docker compose --env-file .env -f deployments/docker-compose.yml ps
```

Pemeriksaan API:

```bash
curl http://localhost:3000/healthz/live
```

**Catatan:** Proses rollback tidak boleh menghapus volume PostgreSQL. Gunakan image versi stabil yang telah tersedia dan ikuti prosedur pada operational runbook.

## 12. Evidence Praktikum

Bukti pelaksanaan praktikum disimpan di:

```text
docs/screenshots/
```

Daftar screenshot:

| File | Keterangan |
|---|---|
| `sc01-pipeline-green.png` | GitHub Actions dengan pipeline berhasil |
| `sc02-prometheus-up.png` | Prometheus target berstatus UP |
| `sc03-grafana-spike.png` | Grafik monitoring ketika simulasi berlangsung |
| `sc04-alert-firing.png` | Alert Grafana dalam status FIRING |

Evidence digunakan sebagai dokumentasi hasil implementasi dan validasi sistem.

## 13. Git Workflow

Pengembangan dilakukan menggunakan branch terpisah agar perubahan dapat diperiksa sebelum digabungkan ke branch utama.

Branch utama:

```text
main
```

Branch pengembangan DevSecOps:

```text
feat/devsecops-security-gate
```

Perubahan diajukan melalui Pull Request dan harus melewati pemeriksaan yang diwajibkan sebelum proses merge.

## 14. Versi Proyek

Versi rilis yang ditargetkan untuk praktikum ini:

```text
v1.1.0
```

Versi tersebut mengikuti Semantic Versioning (SemVer) dan ditetapkan setelah perubahan selesai diverifikasi dan diintegrasikan ke branch utama.

---

**Order Processing Engine — DevOps Practicum**

Implementasi CI/CD, DevSecOps, containerization, monitoring, observability, dan operational readiness.

## 15. Operational Runbook

Dokumentasi operasional sistem tersedia pada file [`RUNBOOK.md`](RUNBOOK.md).

Runbook mencakup:
- Prosedur menjalankan dan memeriksa layanan.
- Monitoring Prometheus dan Grafana.
- Penanganan gangguan (troubleshooting).
- Pengujian alert dan pemulihan API.
- Informasi image aplikasi pada GHCR.
- Prosedur rollback dan perlindungan data PostgreSQL.