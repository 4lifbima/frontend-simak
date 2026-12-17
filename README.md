# SIM-Akademik — Frontend Web (`frontend-simak`)

Antarmuka web modern untuk **Sistem Informasi Akademik & Manajemen Pengguna (SIM-Akademik)** yang dibangun dengan **Vue 3 (`<script setup>`)**, **Vite**, **Vue Router 4**, dan **Tailwind CSS v4**.

> **Repository Backend:** [4lifbima/backend-simak-go](https://github.com/4lifbima/backend-simak-go)

---

## Fitur Utama

- **Autentikasi & Route Guard:** Halaman Login & Register dengan validasi form, tampilan error inline, penyimpanan token JWT, serta proteksi route otomatis melalui `router.beforeEach()`.
- **Dashboard Analitik:**
  - Greeting header dinamis, notifikasi badge, dan **pencarian global** lintas entitas.
  - **4 Kartu KPI (Highlights)** dilengkapi badge pertumbuhan/persentase dan mini-visualisasi oranye (bar, line, wave, dots).
  - **Area Chart (Statistik Data)** interaktif dengan filter kategori & periode.
  - **Donut Chart (Distribusi Data)** 4 segmen (Mahasiswa, Dosen, Staf Admin, Pengguna) dengan total di tengah dan legenda 2×2.
  - **Tabel Data Terbaru** dengan pencarian, sort, dan filter status, serta panel **Aksi Cepat**.
- **Manajemen Data Master (CRUD):** Halaman **Data Mahasiswa**, **Data Dosen**, dan **Staf Administrasi** lengkap dengan pencarian, filter status, sort, pagination, modal tambah/edit, modal detail, toast feedback, dan modal konfirmasi sebelum hapus.
- **Notifikasi & Pengaturan:** Halaman log aktivitas terbaru (`/notifikasi`) serta pengaturan profil, ubah password, dan preferensi tema (`/pengaturan`).
- **Responsif & Dark Mode:** Sidebar collapsible untuk desktop, drawer untuk mobile/tablet, serta toggle **Dark Mode** yang tersimpan di `localStorage`.

## Tech Stack

- **Framework:** Vue 3 (Composition API + `<script setup>`)
- **Build Tool:** Vite 6
- **Routing:** Vue Router 4
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` dengan `@theme` token di `src/assets/main.css`)
- **HTTP Client:** Fetch API native (`src/services/api.js`)
- **Ikon:** `lucide-vue-next`
- **Grafik:** Chart.js (`vue-chartjs`)

## Struktur Folder

```text
.
├── index.html
├── vite.config.js
├── package.json
├── .gitignore
└── src/
    ├── main.js
    ├── App.vue
    ├── assets/
    │   └── main.css                # @import "tailwindcss"; + @theme tokens & dark mode
    ├── components/
    │   ├── BrandLogo.vue
    │   ├── ConfirmModal.vue        # Modal konfirmasi hapus
    │   ├── DataTable.vue           # Tabel reusable + pagination + skeleton loading
    │   ├── DetailModal.vue         # Modal detail entitas
    │   ├── DistributionChart.vue   # Donut chart distribusi data
    │   ├── ModalForm.vue           # Modal dialog form reusable
    │   ├── ProgressChart.vue       # Area chart statistik data
    │   ├── Sidebar.vue
    │   ├── StatCard.vue            # Kartu KPI + mini-chart oranye
    │   ├── StatusBadge.vue
    │   ├── ToastContainer.vue
    │   └── Topbar.vue              # Greeting, notifikasi & global search
    ├── composables/
    │   ├── useAuth.js              # State user/token & helper auth
    │   ├── useTheme.js             # Toggle Light/Dark mode
    │   └── useToast.js             # Notifikasi toast global
    ├── layouts/
    │   ├── AuthLayout.vue
    │   └── DashboardLayout.vue
    ├── router/
    │   └── index.js                # Definisi route & navigation guard
    ├── services/
    │   └── api.js                  # Wrapper fetch + Bearer token + 401 handler
    ├── utils/
    │   └── format.js               # Helper format tanggal
    └── views/
        ├── LoginView.vue
        ├── RegisterView.vue
        ├── DashboardView.vue
        ├── MahasiswaView.vue
        ├── DosenView.vue
        ├── StafView.vue
        ├── NotifikasiView.vue
        └── PengaturanView.vue
```

## Prasyarat

- **Node.js** versi `18+` (disarankan `20+` / `22+`) dan `npm`
- Server backend **SIM-Akademik** ([backend-simak-go](https://github.com/4lifbima/backend-simak-go)) sudah berjalan (default `http://localhost:8080`)

## Instalasi & Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/4lifbima/frontend-simak.git
cd frontend-simak
```

### 2. Install Dependensi

```bash
npm install
```

### 3. Buat File `.env`

Buat file `.env` di root folder proyek (file `.env` diabaikan oleh `.gitignore`):

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

| Variabel | Deskripsi | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL endpoint REST API backend | `http://localhost:8080/api` |

> **Catatan CORS:** Pastikan origin frontend (misalnya `http://localhost:5173`, atau `http://localhost:5174` jika port `5173` sedang dipakai) sudah didaftarkan pada variabel `CORS_ORIGIN` di `.env` backend.

### 4. Jalankan Mode Development

```bash
npm run dev
```

Aplikasi berjalan secara default di `http://localhost:5173`.

### 5. Build & Preview Produksi

```bash
npm run build
npm run preview
```

Hasil build produksi akan tersimpan di folder `dist/`.

## Daftar Halaman (Route)

| Path | Akses | Deskripsi |
|---|---|---|
| `/login` | Guest only | Halaman masuk |
| `/register` | Guest only | Halaman pendaftaran akun baru |
| `/dashboard` | Protected | Dashboard analitik & ringkasan data |
| `/mahasiswa` | Protected | CRUD Data Mahasiswa |
| `/dosen` | Protected | CRUD Data Dosen |
| `/staf` | Protected | CRUD Staf Administrasi |
| `/notifikasi` | Protected | Log 20 aktivitas/data terbaru |
| `/pengaturan` | Protected | Edit profil, ubah password & mode gelap |

## Akun Demo

Jika backend dijalankan dengan `AUTO_SEED=true`, Anda dapat login menggunakan:

- **Email:** `admin@simakademik.ac.id`
- **Password:** `admin123`

Atau buat akun baru langsung melalui halaman `/register`.

