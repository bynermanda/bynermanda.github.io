// ==========================================================
//  DATA PROJECT — edit file ini untuk menampilkan project Anda
//  Setiap item otomatis menjadi kartu 3D di galeri.
//  colors: [warna awal gradient, warna akhir gradient]
//
//  CATATAN COPYWRITING
//  - summary   = Versi Singkat (1–2 kalimat, Action + Result)
//  - caseStudy = Versi Detail (metode STAR)
//  - Teks dalam [KURUNG SIKU] = angka/hasil nyata yang WAJIB Anda isi
//    (contoh: [X]% → 40%). Hapus poinnya jika tidak ada datanya —
//    jangan pakai angka yang tidak bisa Anda buktikan.
// ==========================================================
export const profile = {
  name: 'BYAN WIDYA ERMANDA',
  role: 'Full-Stack Web Developer · Electrical Engineer',
  tagline: 'Merancang dan membangun aplikasi web yang menyederhanakan proses bisnis — end to end.',
  email: 'byanermanda888@gmail.com',
  github: 'https://github.com/',
  linkedin: 'https://linkedin.com/in/byan-ermanda',
  about: {
    headline: 'Solusi web yang dipakai, bukan sekadar dibuat.',
    summary:
      'Full-Stack Web Developer yang berfokus pada aplikasi bisnis: sistem manajemen aset, dashboard operasional, dan otomasi alur kerja. Saya menangani proyek end-to-end — analisis kebutuhan, desain database, backend, antarmuka, hingga deployment.',
    highlights: [
      'Membangun 5+ aplikasi web yang digunakan langsung oleh tim operasional',
      'Mendigitalkan proses manual berbasis kertas & Excel menjadi sistem terpusat',
      'Menulis kode yang terstruktur dan terdokumentasi agar mudah dikembangkan tim',
    ],
  },
  skills: ['PHP', 'Laravel', 'Python', 'Streamlit', 'JavaScript', 'TypeScript', 'React', 'Vue', 'Node.js', 'MySQL', 'PostgreSQL', 'Supabase', 'Tailwind CSS', 'Three.js', 'REST API', 'Git', 'Docker'],
};

export const projects = [
  {
    // Project pertama
    title: 'Digital Report PRESS DEPARTMENT',
    category: 'Web App',
    year: 2026,
    role: 'Full-Stack Developer',
    summary:
      'Membangun aplikasi laporan produksi press berbasis scan QR — operator mencatat proses, hasil, dan abnormal langsung dari HP, sementara admin menarik rekap lengkap ke Excel dalam satu klik.',
    caseStudy: {
      situation:
        'Laporan produksi press dicatat lewat Google Sheets, sehingga data rawan dobel, jam kerja sulit dihitung, dan rekap harian harus disusun manual.',
      task:
        'Merancang aplikasi web yang bisa dipakai operator di lantai produksi lewat HP, dengan database yang rapi dan laporan siap pakai untuk admin.',
      action: [
        'Membangun alur kerja operator berbasis layar: Scan ID → Scan KANBAN → pilih kondisi, line & urutan proses → Running → Finishing (kirim SPH)',
        'Menerapkan verifikasi QR ID operator dan pemulihan proses otomatis bila browser tertutup di tengah produksi',
        'Mencatat abnormal per proses dengan kode dari master data, serta menghitung % produksi, rasio NG, dan total jam — termasuk shift malam yang melewati tengah malam',
        'Memigrasikan data dari Google Sheets ke Supabase (PostgreSQL) dengan relasi tabel, index anti-dobel, view laporan, dan Row Level Security',
        'Menyediakan menu admin: filter tanggal, operator & part, rekap per operator/part/abnormal, grafik, dan ekspor Excel 6 sheet',
      ],
      result: [
        'Rekap produksi untuk rentang tanggal apa pun bisa diunduh sebagai satu file Excel dalam [X] detik',
        'Data dobel dicegah langsung oleh database, bukan dicek manual',
        'Waktu penyusunan laporan harian berkurang dari 3 Jam menjadi 10 menit',
      ],
    },
    tech: ['Python', 'Streamlit', 'Supabase', 'PostgreSQL', 'Pandas'],
    colors: ['#1ed760', '#0b6b2f'],
    url: '-',
    repo: 'https://github.com/bynermanda/Trial_Laporan',
  },
  {
    title: 'Supplier Arrival Tracking',
    category: 'Dashboard',
    year: 2026,
    role: 'Full-Stack Developer',
    summary:
      'Membangun sistem monitoring kedatangan supplier berbasis scan ID card — setiap kedatangan langsung dinilai ketepatan waktunya, dan OTD Rate serta grade 40 supplier tersaji otomatis dalam laporan harian, mingguan, dan bulanan.',
    caseStudy: {
      situation:
        'Kedatangan supplier dicocokkan manual dengan jadwal cycle delivery, sehingga keterlambatan dan supplier yang tidak datang sulit dibuktikan, dan penilaian kinerja supplier memakan waktu.',
      task:
        'Merancang aplikasi yang mencatat kedatangan secara instan di pos penerimaan, menilai ketepatan waktu dengan aturan yang konsisten, dan menyajikan rekap OTD per supplier.',
      action: [
        'Membangun halaman scan ID card yang mendukung scanner USB/Bluetooth maupun kamera HP, plus cetak Kartu ID ber-QR untuk tiap supplier',
        'Merancang aturan penilaian otomatis: tepat waktu 100%, lebih awal 75%, terlambat 50%, dan 0% untuk telat ≥ 24 jam atau tidak datang — dengan jadwal utama (R1) dan alternatif (R2)',
        'Mencegah data ganda: scan berulang dalam rentang waktu tertentu dan kedatangan kedua di hari yang sama ditolak sistem',
        'Menyusun laporan harian, mingguan, dan bulanan dengan grafik tren, grade A–D per supplier, peringkat 5 terbaik & terbawah, serta ekspor Excel dan PDF',
        'Mengimpor master 40 supplier dari CSV cycle delivery, mengunci menu admin dengan password, dan menulis test otomatis untuk aturan scan dan penilaian',
      ],
      result: [
        'Ketepatan waktu setiap supplier tercatat dan dinilai otomatis saat scan, tanpa rekap manual',
        'Supplier yang tidak datang terdeteksi otomatis dan ikut dihitung dalam OTD Rate',
        'Waktu penyusunan laporan kinerja supplier berkurang dari [X jam] menjadi [Y menit]',
      ],
    },
    tech: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS', 'Alpine.js', 'Chart.js'],
    colors: ['#1ed760', '#0b6b2f'],
    url: 'https://docs.google.com/videos/d/1rQ54CAWVgraVM9keaI00b6SUVHQQ9uhPT6BQenbAtec/play?usp=sharing',
    repo: '#',
  },
  {
    title: 'SMART SCAN for SERVICE PART DELIVERY (TOYOTA, ADM, SUZUKI HINO)',
    category: 'Web App',
    year: 2026,
    role: 'Full-Stack Developer',
    summary:
      'Membangun sistem scan barcode untuk gudang dan pengiriman — binning stok FIFO, picking per DN, preparation label, hingga verifikasi DN — sehingga salah kirim part ditolak sistem sebelum barang keluar.',
    caseStudy: {
      situation:
        'Proses binning, picking, dan pengecekan label customer dilakukan manual dengan checksheet kertas, sehingga part tertukar, stok tidak sinkron, dan progres Delivery Note sulit dipantau.',
      task:
        'Merancang satu aplikasi offline di jaringan lokal yang memvalidasi setiap scan barcode, mengelola stok per part dengan FIFO, dan memantau status setiap DN.',
      action: [
        'Membangun alur scan bertahap: Binning → Picking → Preparation → Verifikasi DN, dengan validasi format barcode dan pencocokan part ke master data',
        'Mengembangkan stok per box dengan FIFO otomatis, stok opname, dan riwayat keluar-masuk yang bisa ditelusuri',
        'Mengunci meja scan ke satu DN aktif dan menampilkan SPIS & SPPS saat picking, plus cetak label picking otomatis',
        'Menyediakan import DN dari Excel, dashboard status (Selesai / Sedang berjalan / Belum), serta export rekap bulanan ke PDF dan Excel',
        'Menerapkan hak akses operator & leader, proteksi login, backup database, dan test otomatis (134 test)',
      ],
      result: [
        'Part yang tidak sesuai DN atau label customer langsung ditolak dengan peringatan suara',
        'Progres setiap DN dan PO terpantau real-time tanpa rekap manual',
        'Waktu picking per DN berkurang dari 20 Menit/PO Number menjadi 5 Menit/PO Number',
      ],
    },
    tech: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'mPDF', 'PhpSpreadsheet'],
    colors: ['#1ed760', '#0b6b2f'],
    url: '#',
    repo: '#',
  },
  {
    title: 'Penialaian Karyawan (Employee Assesment)',
    category: 'Web App',
    year: 2026,
    role: 'Full-Stack Developer',
    summary:
      'Mengembangkan sistem penilaian karyawan berbasis WEB, dengan memindahkan metode paper menjadi digitalzation (paperless transfomation) untuk pemberian BONUS dan TUNJANGAN',
    caseStudy: {
      situation:
        'Penilaian karyawan menggunakan kertas cukup banyak, setiap karyawan mempunyai form penilaian (total karyawan 600+), dan dilakuakan secara manual menggunakan excel, lalu prinout hasilnya untuk rekap secara manual oleh HRD, bahkan bisa memakan waktu 1 minggu lebih untuk menyelesaikan task tersebut',
      task:
        'Merancang sebuah web yang berjalan di lokal dan diakses oleh LAN perusahaan dengan mengunakan database postgreSQL',
      action: [
        'Merancang skema database dengan memberikan akses user ke semua department',
        'Membangun web penialian yang mudah dipantau, di-control, dan diawasi oleh HRD sebagai admin atau penanggung jawab web',
        'Mengembangkan alur penilaian mudah dengan skema 1 penilai dan 1 apporover, dimulai dari Kepala regu hingga general manager',
      ],
      result: [
        'Membuat sistem web dapat di recap hingga 5 tahun dalam waktu 5 second',
        'Pengisian penialian cukup 10 menit',
        'History penilaian tetap tersimpan dalam waktu yang cukup lama',
      ],
    },
    tech: ['PHP', 'MySQL', 'JavaScript', 'Bootstrap'],
    colors: ['#ff7a18', '#af002d'],
    url: 'https://docs.google.com/videos/d/14pqhxHUR_Tk_IacG9mpH2-e1GVcVWcG1DQrOP8uXjiU/play?usp=sharing',
    repo: 'https://github.com/bynermanda/Assement_ISI',
  },
];
