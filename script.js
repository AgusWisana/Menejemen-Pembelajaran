/* ============================================================
   STUDYHUB — SCRIPT.JS
   Logika utama: Navigasi, Tugas, Jadwal, Materi, Dark Mode
   Semua data disimpan di localStorage agar tidak hilang
   ============================================================ */

/* ---- 0. INISIALISASI: Baca data dari localStorage ---- */

// Fungsi bantu: ambil data dari localStorage, kembalikan array jika tidak ada
function getStorage(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// Fungsi bantu: simpan data ke localStorage
function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Variabel global data (dimuat dari localStorage)
let listTugas  = getStorage('sh_tugas');   // Array tugas
let listJadwal = getStorage('sh_jadwal');  // Array jadwal
let listMateri = getStorage('sh_materi');  // Array materi

// Filter aktif untuk halaman tugas
let filterAktif = 'semua';

/* ==============================================================
   1. NAVIGASI ANTAR HALAMAN
   ============================================================== */

/**
 * Navigasikan ke halaman tertentu.
 * Sembunyikan semua .page-content, tampilkan yang dipilih.
 * @param {string} halaman - 'dashboard' | 'tugas' | 'jadwal' | 'materi'
 */
function navigateTo(halaman) {
  // Sembunyikan semua halaman
  document.querySelectorAll('.page-content').forEach(el => el.classList.add('hidden'));

  // Tampilkan halaman yang dipilih
  const target = document.getElementById('page-' + halaman);
  if (target) target.classList.remove('hidden');

  // Update active state di sidebar
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === halaman) link.classList.add('active');
  });

  // Update judul di header
  const judulMap = {
    dashboard: 'Dashboard',
    tugas:     'Tugas',
    jadwal:    'Jadwal Pelajaran',
    materi:    'Materi Pembelajaran',
  };
  document.getElementById('page-title').textContent = judulMap[halaman] || '';

  // Render ulang konten halaman yang dituju
  if (halaman === 'dashboard') renderDashboard();
  if (halaman === 'tugas')     renderTugas();
  if (halaman === 'jadwal')    renderJadwal();
  if (halaman === 'materi')    renderMateri();

  // Tutup sidebar di mobile setelah navigasi
  closeSidebar();

  // Cegah default link behaviour
  return false;
}

/* ==============================================================
   2. SIDEBAR MOBILE (buka / tutup)
   ============================================================== */

function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('overlay').classList.add('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

/* ==============================================================
   3. MODAL (buka / tutup)
   ============================================================== */

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('hidden');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('hidden');
    resetForm(id);
  }
}

// Tutup modal jika klik area backdrop (luar modal)
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-backdrop')) {
    e.target.classList.add('hidden');
    resetForm(e.target.id);
  }
});

// Reset semua input di dalam modal
function resetForm(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.querySelectorAll('input, select, textarea').forEach(el => (el.value = ''));
}

/* ==============================================================
   4. TOAST NOTIFIKASI
   ============================================================== */

let toastTimer = null;

/**
 * Tampilkan notifikasi sementara di pojok bawah.
 * @param {string} pesan  - Teks yang ditampilkan
 * @param {string} tipe   - 'success' | 'error' | '' (default biru)
 */
function showToast(pesan, tipe = '') {
  const toast = document.getElementById('toast');
  // Pilih ikon berdasarkan tipe
  const iconMap = { success: 'ri-checkbox-circle-fill', error: 'ri-error-warning-fill', '': 'ri-information-fill' };
  const icon = iconMap[tipe] || iconMap[''];

  toast.innerHTML = `<i class="${icon}"></i> ${pesan}`;
  toast.className = `toast ${tipe} show`;

  // Hapus timer lama supaya tidak tumpang tindih
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

/* ==============================================================
   5. JAM & TANGGAL REALTIME
   ============================================================== */

function updateClock() {
  const now   = new Date();
  const hh    = String(now.getHours()).padStart(2, '0');
  const mm    = String(now.getMinutes()).padStart(2, '0');
  const ss    = String(now.getSeconds()).padStart(2, '0');

  const hariList = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const bulanList = ['Januari','Februari','Maret','April','Mei','Juni',
                     'Juli','Agustus','September','Oktober','November','Desember'];

  const hari  = hariList[now.getDay()];
  const tgl   = now.getDate();
  const bln   = bulanList[now.getMonth()];
  const thn   = now.getFullYear();

  const elTime = document.getElementById('clock-time');
  const elDate = document.getElementById('clock-date');
  if (elTime) elTime.textContent = `${hh}:${mm}:${ss}`;
  if (elDate) elDate.textContent = `${hari}, ${tgl} ${bln} ${thn}`;
}

// Jalankan setiap detik
setInterval(updateClock, 1000);
updateClock(); // langsung tampilkan saat load

/* ==============================================================
   6. DARK MODE
   ============================================================== */

function toggleDarkMode() {
  const html    = document.documentElement;
  const isDark  = html.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';

  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('sh_theme', newTheme);

  // Update ikon & label di sidebar dan header
  const iconIds  = ['icon-darkmode', 'icon-darkmode-header'];
  const labelId  = 'label-darkmode';

  iconIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.className = isDark ? 'ri-moon-line' : 'ri-sun-line';
  });

  const lbl = document.getElementById(labelId);
  if (lbl) lbl.textContent = isDark ? 'Dark Mode' : 'Light Mode';
}

// Terapkan tema tersimpan saat halaman dibuka
(function applyTheme() {
  const savedTheme = localStorage.getItem('sh_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    // Update ikon
    ['icon-darkmode', 'icon-darkmode-header'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.className = 'ri-sun-line';
    });
    const lbl = document.getElementById('label-darkmode');
    if (lbl) lbl.textContent = 'Light Mode';
  }
})();

/* ==============================================================
   7. HELPER: FORMAT TANGGAL
   ============================================================== */

const HARI_LIST  = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BULAN_LIST = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

/**
 * Format string date (YYYY-MM-DD) menjadi "14 Jul 2025"
 */
function formatTanggal(str) {
  if (!str) return '-';
  const d = new Date(str + 'T00:00:00');
  return `${d.getDate()} ${BULAN_LIST[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Cek apakah tanggal sudah lewat (overdue)
 */
function isOverdue(str) {
  if (!str) return false;
  const d = new Date(str + 'T00:00:00');
  const now = new Date();
  now.setHours(0,0,0,0);
  return d < now;
}

/**
 * Dapatkan nama hari Indonesia dari Date
 */
function getHariIni() {
  return HARI_LIST[new Date().getDay()];
}

/* ==============================================================
   8. BADGE TUGAS AKTIF (di sidebar)
   ============================================================== */

function updateBadge() {
  const pending = listTugas.filter(t => !t.selesai).length;
  const badge   = document.getElementById('badge-tugas');
  if (!badge) return;
  badge.textContent = pending;
  badge.setAttribute('data-count', pending);
}

/* ==============================================================
   9. TUGAS — TAMBAH
   ============================================================== */

function tambahTugas() {
  // Baca nilai input
  const nama     = document.getElementById('input-tugas-nama').value.trim();
  const mapel    = document.getElementById('input-tugas-mapel').value.trim();
  const deadline = document.getElementById('input-tugas-deadline').value;
  const catatan  = document.getElementById('input-tugas-catatan').value.trim();

  // Validasi wajib isi
  if (!nama) {
    showToast('Nama tugas tidak boleh kosong!', 'error');
    return;
  }
  if (!deadline) {
    showToast('Deadline harus diisi!', 'error');
    return;
  }

  // Buat objek tugas baru
  const tugas = {
    id:       Date.now(),       // ID unik berbasis timestamp
    nama,
    mapel:    mapel || 'Umum',
    deadline,
    catatan,
    selesai:  false,
    createdAt: new Date().toISOString(),
  };

  // Tambahkan ke array dan simpan
  listTugas.push(tugas);
  setStorage('sh_tugas', listTugas);

  // Update UI
  closeModal('modal-tugas');
  renderTugas();
  updateBadge();
  updateStatsDashboard();
  showToast('Tugas berhasil ditambahkan! 🎉', 'success');
}

/* ==============================================================
   10. TUGAS — HAPUS
   ============================================================== */

function hapusTugas(id) {
  // Konfirmasi sebelum hapus
  if (!confirm('Hapus tugas ini?')) return;

  listTugas = listTugas.filter(t => t.id !== id);
  setStorage('sh_tugas', listTugas);

  renderTugas();
  updateBadge();
  updateStatsDashboard();
  showToast('Tugas dihapus.', '');
}

/* ==============================================================
   11. TUGAS — TOGGLE SELESAI
   ============================================================== */

function toggleSelesai(id) {
  listTugas = listTugas.map(t => {
    if (t.id === id) return { ...t, selesai: !t.selesai };
    return t;
  });
  setStorage('sh_tugas', listTugas);

  renderTugas();
  updateBadge();
  updateStatsDashboard();
}

/* ==============================================================
   12. TUGAS — FILTER
   ============================================================== */

function filterTugas(filter, btn) {
  filterAktif = filter;

  // Update tombol filter aktif
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  renderTugas();
}

/* ==============================================================
   13. TUGAS — RENDER
   ============================================================== */

function renderTugas() {
  const container = document.getElementById('tugas-list');
  if (!container) return;

  // Filter sesuai pilihan
  let data = [...listTugas];
  if (filterAktif === 'aktif')   data = data.filter(t => !t.selesai);
  if (filterAktif === 'selesai') data = data.filter(t =>  t.selesai);

  // Urutkan: belum selesai dulu, kemudian berdasarkan deadline
  data.sort((a, b) => {
    if (a.selesai !== b.selesai) return a.selesai ? 1 : -1;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  if (data.length === 0) {
    container.innerHTML = `
      <div class="empty-placeholder">
        <i class="ri-task-line"></i>
        <p>Belum ada tugas di kategori ini.</p>
      </div>`;
    return;
  }

  // Render setiap kartu tugas
  container.innerHTML = data.map(tugas => {
    const overdue = !tugas.selesai && isOverdue(tugas.deadline);
    const cardClass = tugas.selesai ? 'selesai' : (overdue ? 'overdue' : '');
    const checkClass = tugas.selesai ? 'checked' : '';
    const checkIcon  = tugas.selesai ? '<i class="ri-check-line"></i>' : '';
    const deadlineClass = overdue ? 'overdue' : '';

    return `
    <div class="tugas-card ${cardClass}">
      <!-- Checkbox kustom -->
      <div class="tugas-check ${checkClass}" onclick="toggleSelesai(${tugas.id})" title="${tugas.selesai ? 'Tandai belum selesai' : 'Tandai selesai'}">
        ${checkIcon}
      </div>

      <div class="tugas-info">
        <div class="tugas-nama">${escapeHtml(tugas.nama)}</div>
        <div class="tugas-meta">
          <span class="tugas-mapel">${escapeHtml(tugas.mapel)}</span>
          <span class="tugas-deadline ${deadlineClass}">
            <i class="ri-calendar-line"></i>
            ${formatTanggal(tugas.deadline)}
            ${overdue ? ' · Terlambat!' : ''}
          </span>
        </div>
        ${tugas.catatan ? `<div class="tugas-catatan">${escapeHtml(tugas.catatan)}</div>` : ''}
      </div>

      <div class="tugas-actions">
        <button class="btn-icon danger" onclick="hapusTugas(${tugas.id})" title="Hapus tugas">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
    </div>`;
  }).join('');
}

/* ==============================================================
   14. JADWAL — TAMBAH
   ============================================================== */

function tambahJadwal() {
  const hari      = document.getElementById('input-jadwal-hari').value;
  const jamMulai  = document.getElementById('input-jadwal-jam-mulai').value;
  const jamSelesai= document.getElementById('input-jadwal-jam-selesai').value;
  const mapel     = document.getElementById('input-jadwal-mapel').value.trim();
  const guru      = document.getElementById('input-jadwal-guru').value.trim();

  // Validasi
  if (!hari) { showToast('Pilih hari terlebih dahulu!', 'error'); return; }
  if (!jamMulai) { showToast('Jam mulai harus diisi!', 'error'); return; }
  if (!mapel)  { showToast('Nama mata pelajaran harus diisi!', 'error'); return; }

  const jadwal = {
    id:        Date.now(),
    hari,
    jamMulai,
    jamSelesai: jamSelesai || '',
    mapel,
    guru:      guru || '-',
    createdAt: new Date().toISOString(),
  };

  listJadwal.push(jadwal);
  setStorage('sh_jadwal', listJadwal);

  closeModal('modal-jadwal');
  renderJadwal();
  showToast('Jadwal berhasil ditambahkan! 📅', 'success');
}

/* ==============================================================
   15. JADWAL — HAPUS
   ============================================================== */

function hapusJadwal(id) {
  if (!confirm('Hapus jadwal ini?')) return;

  listJadwal = listJadwal.filter(j => j.id !== id);
  setStorage('sh_jadwal', listJadwal);

  renderJadwal();
  showToast('Jadwal dihapus.', '');
}

/* ==============================================================
   16. JADWAL — RENDER
   ============================================================== */

// Urutan hari untuk sorting
const URUTAN_HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];

function renderJadwal() {
  const tbody = document.getElementById('jadwal-tbody');
  if (!tbody) return;

  if (listJadwal.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-placeholder">
            <i class="ri-calendar-line"></i>
            <p>Belum ada jadwal pelajaran.</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  // Urutkan berdasarkan hari dan jam
  const sorted = [...listJadwal].sort((a, b) => {
    const dayDiff = URUTAN_HARI.indexOf(a.hari) - URUTAN_HARI.indexOf(b.hari);
    if (dayDiff !== 0) return dayDiff;
    return a.jamMulai.localeCompare(b.jamMulai);
  });

  tbody.innerHTML = sorted.map(j => {
    const jamText = j.jamSelesai ? `${j.jamMulai} – ${j.jamSelesai}` : j.jamMulai;
    const isHariIni = j.hari === getHariIni();

    return `
    <tr>
      <td>
        <span class="hari-badge" ${isHariIni ? 'style="background:var(--green-500);color:#fff"' : ''}>
          ${j.hari} ${isHariIni ? '✓' : ''}
        </span>
      </td>
      <td><span class="jam-text">${jamText}</span></td>
      <td>${escapeHtml(j.mapel)}</td>
      <td>${escapeHtml(j.guru)}</td>
      <td>
        <button class="btn-icon danger" onclick="hapusJadwal(${j.id})" title="Hapus jadwal">
          <i class="ri-delete-bin-line"></i>
        </button>
      </td>
    </tr>`;
  }).join('');
}

/* ==============================================================
   17. MATERI — TAMBAH
   ============================================================== */

function tambahMateri() {
  const judul    = document.getElementById('input-materi-judul').value.trim();
  const kategori = document.getElementById('input-materi-kategori').value.trim();
  const link     = document.getElementById('input-materi-link').value.trim();
  const catatan  = document.getElementById('input-materi-catatan').value.trim();

  // Validasi
  if (!judul)    { showToast('Judul materi tidak boleh kosong!', 'error'); return; }
  if (!kategori) { showToast('Kategori harus diisi!', 'error'); return; }

  const materi = {
    id:        Date.now(),
    judul,
    kategori,
    link:      link || '',
    catatan:   catatan || '',
    createdAt: new Date().toISOString(),
  };

  listMateri.push(materi);
  setStorage('sh_materi', listMateri);

  closeModal('modal-materi');
  renderMateri();
  updateStatsDashboard();
  showToast('Materi berhasil ditambahkan! 📚', 'success');
}

/* ==============================================================
   18. MATERI — HAPUS
   ============================================================== */

function hapusMateri(id) {
  if (!confirm('Hapus materi ini?')) return;

  listMateri = listMateri.filter(m => m.id !== id);
  setStorage('sh_materi', listMateri);

  renderMateri();
  updateStatsDashboard();
  showToast('Materi dihapus.', '');
}

/* ==============================================================
   19. MATERI — SEARCH
   ============================================================== */

function searchMateri() {
  renderMateri();
}

/* ==============================================================
   20. MATERI — RENDER
   ============================================================== */

// Warna kategori agar card lebih berwarna
const KATEGORI_WARNA = {
  'matematika':        '#2563eb',
  'fisika':            '#7c3aed',
  'kimia':             '#059669',
  'biologi':           '#16a34a',
  'bahasa indonesia':  '#dc2626',
  'bahasa inggris':    '#0891b2',
  'sejarah':           '#b45309',
  'geografi':          '#0d9488',
};

function getKategoriColor(kat) {
  return KATEGORI_WARNA[kat.toLowerCase()] || '#2563eb';
}

function renderMateri() {
  const container = document.getElementById('materi-grid');
  if (!container) return;

  const q = (document.getElementById('search-materi')?.value || '').toLowerCase();

  // Filter berdasarkan search query
  let data = listMateri.filter(m => {
    if (!q) return true;
    return (
      m.judul.toLowerCase().includes(q)    ||
      m.kategori.toLowerCase().includes(q) ||
      m.catatan.toLowerCase().includes(q)
    );
  });

  if (data.length === 0) {
    container.innerHTML = `
      <div class="empty-placeholder" style="grid-column:1/-1">
        <i class="ri-book-line"></i>
        <p>${q ? `Tidak ditemukan materi untuk "${q}".` : 'Belum ada materi yang ditambahkan.'}</p>
      </div>`;
    return;
  }

  // Urutkan terbaru dulu
  data = [...data].sort((a, b) => b.id - a.id);

  container.innerHTML = data.map(m => {
    const warna = getKategoriColor(m.kategori);
    const tgl   = formatTanggal(m.createdAt.split('T')[0]);

    return `
    <div class="materi-card">
      <div class="materi-card-top">
        <span class="materi-kategori" style="color:${warna};background:${warna}18">${escapeHtml(m.kategori)}</span>
        <button class="btn-icon danger" onclick="hapusMateri(${m.id})" title="Hapus materi">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
      <div class="materi-judul">${escapeHtml(m.judul)}</div>
      ${m.catatan ? `<div class="materi-catatan">${escapeHtml(m.catatan)}</div>` : ''}
      ${m.link ? `
        <div class="materi-link">
          <a href="${m.link}" target="_blank" rel="noopener noreferrer">
            <i class="ri-external-link-line"></i> Buka Link Materi
          </a>
        </div>` : ''}
      <div class="materi-footer">
        <span class="materi-tanggal"><i class="ri-calendar-line"></i> ${tgl}</span>
      </div>
    </div>`;
  }).join('');
}

/* ==============================================================
   21. DASHBOARD — UPDATE STATISTIK
   ============================================================== */

function updateStatsDashboard() {
  const total    = listTugas.length;
  const selesai  = listTugas.filter(t => t.selesai).length;
  const pending  = total - selesai;
  const mCount   = listMateri.length;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('stat-total-tugas',    total);
  set('stat-tugas-selesai',  selesai);
  set('stat-tugas-pending',  pending);
  set('stat-total-materi',   mCount);
}

/* ==============================================================
   22. DASHBOARD — RENDER PREVIEW
   ============================================================== */

function renderDashboard() {
  updateStatsDashboard();
  renderDashTugas();
  renderDashJadwal();
}

// Preview 4 tugas aktif di dashboard
function renderDashTugas() {
  const el = document.getElementById('dash-tugas-list');
  if (!el) return;

  const pending = listTugas
    .filter(t => !t.selesai)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4);

  if (pending.length === 0) {
    el.innerHTML = `<li class="empty-state"><i class="ri-inbox-line"></i> Tidak ada tugas aktif</li>`;
    return;
  }

  el.innerHTML = pending.map(t => {
    const overdue = isOverdue(t.deadline);
    return `
    <li>
      <i class="ri-circle-fill" style="color:${overdue ? 'var(--red-500)' : 'var(--blue-500)'};font-size:8px;flex-shrink:0"></i>
      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(t.nama)}</span>
      <span class="meta">${formatTanggal(t.deadline)}</span>
    </li>`;
  }).join('');
}

// Preview jadwal hari ini di dashboard
function renderDashJadwal() {
  const el = document.getElementById('dash-jadwal-list');
  if (!el) return;

  const hariIni = getHariIni();
  const jadwalHariIni = listJadwal
    .filter(j => j.hari === hariIni)
    .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

  if (jadwalHariIni.length === 0) {
    el.innerHTML = `<li class="empty-state"><i class="ri-calendar-close-line"></i> Tidak ada jadwal hari ini</li>`;
    return;
  }

  el.innerHTML = jadwalHariIni.map(j => {
    const jam = j.jamSelesai ? `${j.jamMulai}–${j.jamSelesai}` : j.jamMulai;
    return `
    <li>
      <i class="ri-time-line" style="color:var(--blue-500);flex-shrink:0"></i>
      <span style="flex:1">${escapeHtml(j.mapel)}</span>
      <span class="meta">${jam}</span>
    </li>`;
  }).join('');
}

/* ==============================================================
   23. HELPER: Escape HTML untuk mencegah XSS
   ============================================================== */

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==============================================================
   24. INISIALISASI AWAL SAAT HALAMAN DIMUAT
   ============================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // Render halaman dashboard pertama kali
  renderDashboard();
  updateBadge();

  // Set nilai default deadline ke hari ini
  const today = new Date().toISOString().split('T')[0];
  const inputDeadline = document.getElementById('input-tugas-deadline');
  if (inputDeadline) inputDeadline.value = today;

  console.log('StudyHub siap digunakan! 🎓');
});
