/* ============================================================
   ORGANIZATION BUSINESS INTELLIGENCE DASHBOARD
   Form Evaluasi — script.js
   ============================================================
   Berisi:
   1. Konfigurasi (URL Google Apps Script)
   2. Definisi aspek penilaian (mudah dikembangkan)
   3. Render dynamic rating card
   4. Interaksi star rating (hover, klik, keyboard)
   5. Progress bar dinamis
   6. Ripple effect pada tombol
   7. Submit + loading state
   8. Success modal
   9. Inisialisasi Lucide icons
   ============================================================ */

(() => {
  'use strict';

  /* =====================================================
     1. KONFIGURASI
     ===================================================== */
  // Ganti URL berikut dengan URL Web App Google Apps Script Anda.
  // Lihat README.md untuk cara mendapatkan URL.
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyluvCuTMG6uV965ZohgnOScWROf9th3KWQt_eCNRCorXv-Rpg_j4heKd73Fs92KLNd/exec';

  /* =====================================================
     2. DEFINISI ASPEK PENILAIAN
     ===================================================== */
  const ASPECTS = [
    {
      key: 'tampilan',
      icon: 'layout-dashboard',
      title: 'Tampilan Dashboard',
      desc: 'Menilai desain, warna dan kerapihan dashboard.'
    },
    {
      key: 'kemudahan_penggunaan',
      icon: 'hand',
      title: 'Kemudahan Penggunaan',
      desc: 'Menilai kemudahan menggunakan dashboard.'
    },
    {
      key: 'kemudahan_navigasi',
      icon: 'compass',
      title: 'Kemudahan Navigasi',
      desc: 'Menilai navigasi serta penggunaan filter.'
    },
    {
      key: 'visualisasi',
      icon: 'bar-chart-3',
      title: 'Visualisasi Data',
      desc: 'Menilai kejelasan grafik, KPI dan visualisasi data.'
    },
    {
      key: 'performa',
      icon: 'zap',
      title: 'Performa Dashboard',
      desc: 'Menilai kecepatan dan respons dashboard.'
    },
    {
      key: 'kualitas_informasi',
      icon: 'file-check',
      title: 'Kualitas Informasi',
      desc: 'Menilai akurasi dan relevansi informasi.'
    },
    {
      key: 'dukungan_analisis',
      icon: 'lightbulb',
      title: 'Dukungan Terhadap Analisis',
      desc: 'Menilai kemampuan dashboard membantu proses analisis.'
    },
    {
      key: 'kepuasan',
      icon: 'heart',
      title: 'Kepuasan Keseluruhan',
      desc: 'Menilai pengalaman menggunakan dashboard secara keseluruhan.'
    }
  ];

  // Label untuk tiap skor bintang
  const STAR_LABELS = {
    0: 'Belum dinilai',
    1: 'Sangat Kurang',
    2: 'Kurang',
    3: 'Cukup',
    4: 'Baik',
    5: 'Sangat Baik'
  };

  // State rating: { tampilan: 0, kemudahan_penggunaan: 0, ... }
  const ratings = Object.fromEntries(ASPECTS.map(a => [a.key, 0]));

  /* =====================================================
     3. RENDER RATING CARDS
     ===================================================== */
  const ratingGrid = document.getElementById('ratingGrid');

  function renderRatingCards() {
    const html = ASPECTS.map((aspect, idx) => `
      <article class="rating-card fade-in" data-key="${aspect.key}" style="--delay:${idx * 60}ms">
        <div class="rating-card__head">
          <div class="rating-card__icon" aria-hidden="true">
            <i data-lucide="${aspect.icon}"></i>
          </div>
          <div>
            <h3 class="rating-card__title">${aspect.title}</h3>
            <p class="rating-card__desc">${aspect.desc}</p>
          </div>
        </div>
        <div class="stars" role="radiogroup" aria-label="${aspect.title}">
          ${[1,2,3,4,5].map(n => `
            <button type="button"
                    class="star-btn"
                    data-rating="${n}"
                    role="radio"
                    aria-checked="false"
                    aria-label="${n} bintang">
              <i data-lucide="star"></i>
            </button>
          `).join('')}
          <span class="stars__label" data-label>Belum dinilai</span>
        </div>
      </article>
    `).join('');

    ratingGrid.innerHTML = html;
    initLucideIcons();
    bindStarEvents();
  }

  /* =====================================================
     4. INTERAKSI STAR RATING
     ===================================================== */
  function bindStarEvents() {
    document.querySelectorAll('.rating-card').forEach(card => {
      const key = card.dataset.key;
      const buttons = card.querySelectorAll('.star-btn');
      const label = card.querySelector('[data-label]');

      const paint = (n) => {
        buttons.forEach((btn, i) => {
          const active = (i + 1) <= n;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        label.textContent = STAR_LABELS[n] || STAR_LABELS[0];
        label.classList.toggle('is-set', n > 0);
      };

      // Klik untuk menetapkan rating
      buttons.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          const n = i + 1;
          // Klik bintang yang sama dua kali = reset ke 0
          ratings[key] = (ratings[key] === n) ? 0 : n;
          paint(ratings[key]);
          updateProgress();
        });

        // Hover preview
        btn.addEventListener('mouseenter', () => paint(i + 1));
        btn.addEventListener('focus', () => paint(i + 1));

        // Keyboard support
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            btn.click();
          }
        });
      });

      // Saat mouse keluar dari grup, kembalikan ke nilai sebenarnya
      const stars = card.querySelector('.stars');
      stars.addEventListener('mouseleave', () => paint(ratings[key]));
    });
  }

  /* =====================================================
     5. PROGRESS BAR
     ===================================================== */
  function updateProgress() {
    const filled = Object.values(ratings).filter(v => v > 0).length;
    const total = ASPECTS.length;
    const percent = (filled / total) * 100;
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressCount').textContent = filled;
  }

  /* =====================================================
     6. RIPPLE EFFECT
     ===================================================== */
  function initRipple() {
    document.querySelectorAll('.btn--ripple').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  /* =====================================================
     7. SUBMIT FORM
     ===================================================== */
  const form = document.getElementById('evaluasiForm');
  const submitBtn = document.getElementById('submitBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validasi minimal: setidaknya 1 aspek dinilai
    const filledCount = Object.values(ratings).filter(v => v > 0).length;
    if (filledCount === 0) {
      alert('Mohon berikan penilaian minimal pada satu aspek dashboard.');
      // Scroll ke grid rating
      ratingGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Kumpulkan payload
    const payload = {
      nama: document.getElementById('nama').value.trim(),
      status: document.getElementById('status').value,
      tampilan: ratings.tampilan,
      kemudahan_penggunaan: ratings.kemudahan_penggunaan,
      kemudahan_navigasi: ratings.kemudahan_navigasi,
      visualisasi: ratings.visualisasi,
      performa: ratings.performa,
      kualitas_informasi: ratings.kualitas_informasi,
      dukungan_analisis: ratings.dukungan_analisis,
      kepuasan: ratings.kepuasan,
      suka: document.getElementById('suka').value.trim(),
      saran: document.getElementById('saran').value.trim()
    };

    // Tampilkan loading
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    try {
      await sendData(payload);
      // Tampilkan modal sukses
      openModal();
      // Reset form
      form.reset();
      Object.keys(ratings).forEach(k => ratings[k] = 0);
      document.querySelectorAll('.rating-card').forEach(card => {
        const label = card.querySelector('[data-label]');
        label.textContent = STAR_LABELS[0];
        label.classList.remove('is-set');
        card.querySelectorAll('.star-btn').forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-checked', 'false');
        });
      });
      updateProgress();
    } catch (err) {
      console.error('Submit error:', err);
      alert('Terjadi kesalahan saat mengirim penilaian. Silakan coba lagi.\n\nDetail: ' + err.message);
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

  /* =====================================================
     8. KIRIM DATA KE GOOGLE APPS SCRIPT
     ===================================================== */
  async function sendData(payload) {
    // Jika URL belum dikonfigurasi, simulasikan sukses (mode demo).
    // Hapus blok ini saat URL Apps Script sudah dipasang.
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('PASTE_YOUR_')) {
      console.warn('[Demo Mode] Apps Script URL belum dikonfigurasi. Data disimulasikan sukses.', payload);
      await new Promise(r => setTimeout(r, 1200)); // simulasi delay jaringan
      return { status: 'ok', mode: 'demo' };
    }

    // Kirim sebagai POST dengan Content-Type text/plain (pre-flight CORS sederhana)
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('HTTP ' + res.status);

    let data;
    try { data = await res.json(); }
    catch { data = { status: 'ok' }; }

    if (data.status && data.status !== 'ok') {
      throw new Error(data.message || 'Gagal mengirim data');
    }
    return data;
  }

  /* =====================================================
     9. MODAL
     ===================================================== */
  const modal = document.getElementById('successModal');

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // Fokus ke tombol "Selesai"
    setTimeout(() => {
      const closeBtn = modal.querySelector('.btn');
      if (closeBtn) closeBtn.focus();
    }, 100);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', closeModal);
  });

  // Tutup modal dengan tombol Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  /* =====================================================
     10. INISIALISASI LUCIDE ICONS
     ===================================================== */
  function initLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* =====================================================
     11. INIT
     ===================================================== */
  function init() {
    // Set tahun di footer
    document.getElementById('year').textContent = new Date().getFullYear();

    renderRatingCards();
    initRipple();
    initLucideIcons();
    updateProgress();
  }

  // Jalankan setelah DOM siap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
