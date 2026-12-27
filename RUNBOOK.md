# Operational Runbook — Order Processing Engine

## 1. Tujuan

Dokumen ini menjadi panduan operasional Order Processing Engine (OPE)
untuk menjalankan layanan, memantau kondisi aplikasi, menangani gangguan,
dan melakukan pemulihan ketika terjadi kegagalan.

Runbook ini disusun untuk mendukung kesiapan sistem dalam menghadapi
lonjakan trafik Flash Sale hingga 5 kali lipat.

## 2. Arsitektur Layanan

| Layanan | Fungsi | Port |
|---|---|---|
| Frontend | Antarmuka pengguna | 8080 |
| API | Memproses permintaan order | 3000 |
| PostgreSQL | Menyimpan data transaksi | 5432 (internal) |
| Redis | Message broker dan antrean | 6379 (internal) |
| Worker | Memproses antrean order | Internal |
| Prometheus | Mengumpulkan metrik | 9090 |
| Grafana | Visualisasi monitoring | 3001 |
## 3. Menjalankan Aplikasi

Pastikan file .env tersedia di direktori utama repository.

Jalankan seluruh layanan menggunakan Docker Compose:

docker compose --env-file .env -f deployments/docker-compose.yml up -d --build

Periksa status seluruh container:

docker compose --env-file .env -f deployments/docker-compose.yml ps

Periksa log API:

docker compose --env-file .env -f deployments/docker-compose.yml logs --tail=100 api

Periksa log Worker:

docker compose --env-file .env -f deployments/docker-compose.yml logs --tail=100 worker

Pastikan seluruh layanan berjalan dan tidak menunjukkan error berulang.
## 4. Monitoring Sistem

### 4.1 Prometheus

Prometheus digunakan untuk mengumpulkan metrik aplikasi.

Buka alamat berikut melalui browser:

http://localhost:9090

Periksa status target pada menu Status > Targets.

Pastikan target API menunjukkan status UP.

### 4.2 Grafana

Grafana digunakan untuk memvisualisasikan kondisi sistem.

Buka:

http://localhost:3001

Login menggunakan akun Grafana yang telah dikonfigurasi.

Pantau dashboard OPE, terutama metrik berikut:

- API CPU Usage: penggunaan CPU API.
- API Memory Usage: penggunaan memori API.
- HTTP Requests per Second: jumlah permintaan per detik.
- HTTP Latency P95: waktu respons 95 persen permintaan.
- Node.js Event Loop Lag P99: keterlambatan event loop.

Jika CPU atau memori meningkat tajam, periksa log API dan kondisi container.

Jika HTTP Latency P95 meningkat, periksa API, PostgreSQL, Redis, dan Worker.

Jika permintaan meningkat tetapi Worker tertinggal, periksa antrean Redis dan log Worker.

## 5. Penanganan Gangguan (Troubleshooting)

Jika aplikasi tidak dapat diakses, periksa status container:

docker compose --env-file .env -f deployments/docker-compose.yml ps

Periksa log API, Worker, dan PostgreSQL untuk menemukan penyebab gangguan.

Jika API berhenti atau tidak merespons, jalankan:

docker compose --env-file .env -f deployments/docker-compose.yml restart api

Periksa endpoint kesehatan:

curl -i http://localhost:3000/healthz/live

Pastikan API memberikan respons HTTP 200.

## 6. Pengujian Alert dan Pemulihan

Pengujian alert dilakukan untuk memastikan sistem monitoring dapat mendeteksi gangguan layanan.

### 6.1 Simulasi Gangguan API

Hentikan sementara layanan API:

docker compose --env-file .env -f deployments/docker-compose.yml stop api

Amati status alert pada Grafana dan notifikasi Discord.

Alert diharapkan berubah menjadi FIRING ketika API tidak tersedia.

### 6.2 Pemulihan API

Jalankan kembali layanan API:

docker compose --env-file .env -f deployments/docker-compose.yml start api

Periksa endpoint kesehatan:

curl -i http://localhost:3000/healthz/live

Pastikan API kembali memberikan respons HTTP 200.

Periksa Grafana dan Discord. Alert diharapkan berubah menjadi Normal atau Resolved.

## 7. Container Registry (GHCR)

Aplikasi memiliki image yang dipublikasikan melalui GitHub Container Registry (GHCR).

Image backend:

ghcr.io/salsa-rgb/order-processing-engine/ope-backend:sha-849ffc9

Image frontend:

ghcr.io/salsa-rgb/order-processing-engine/ope-frontend:sha-849ffc9

Kedua image tersebut telah berhasil diunduh menggunakan Docker.

Image menggunakan tag SHA commit agar versi image dapat ditelusuri berdasarkan commit sumbernya.

## 8. Prosedur Rollback

Rollback dilakukan untuk mengembalikan aplikasi ke versi sebelumnya apabila versi terbaru mengalami gangguan.

### 8.1 Identifikasi Versi Stabil

Identifikasi tag image yang akan digunakan sebagai versi pemulihan.

Versi kandidat yang telah diverifikasi keberadaan imagenya:

sha-849ffc9

### 8.2 Ketentuan Rollback

Konfigurasi Docker Compose saat ini masih menggunakan build lokal untuk layanan API, Worker, dan Frontend.

Oleh karena itu, penggunaan image GHCR sebagai sumber rollback memerlukan penyesuaian konfigurasi Compose terlebih dahulu.

Jangan menjalankan rollback menggunakan image GHCR sebelum konfigurasi tersebut disesuaikan dan diuji.

### 8.3 Validasi Setelah Rollback

Setelah rollback dilakukan melalui konfigurasi deployment yang sesuai:

- Periksa status seluruh container.
- Pastikan API dan Worker berjalan.
- Periksa endpoint kesehatan API.
- Pastikan Frontend dapat diakses.
- Pastikan koneksi PostgreSQL dan Redis normal.
- Pastikan data transaksi tetap tersedia.

Target pemulihan praktikum adalah kurang dari 3 menit. Waktu rollback harus diukur melalui pengujian aktual.

## 9. Keamanan dan Perlindungan Data

Beberapa hal yang wajib diperhatikan selama operasional:

- Jangan membagikan isi file .env.
- Jangan memasukkan file .env ke Git.
- Jangan menghapus volume PostgreSQL ketika melakukan pemulihan aplikasi.
- Jangan menjalankan docker compose down -v karena dapat menghapus volume data.
- Pastikan konfigurasi dan kredensial layanan tersimpan dengan aman.
- Periksa log aplikasi setelah melakukan perubahan konfigurasi.

Perintah untuk menghentikan layanan tanpa menghapus volume:

docker compose --env-file .env -f deployments/docker-compose.yml down

## 10. Bukti Praktikum

Bukti pelaksanaan praktikum disimpan pada direktori docs/screenshots/.

Daftar bukti:

- sc01-pipeline-green.png: bukti pipeline CI/CD berhasil.
- sc02-prometheus-up.png: bukti target Prometheus berstatus UP.
- sc03-grafana-spike.png: bukti visualisasi monitoring Grafana.
- sc04-alert-firing.png: bukti pengujian alert ketika terjadi gangguan.

Dokumentasi ini digunakan sebagai panduan operasional Order Processing Engine selama pengujian dan pemantauan sistem.