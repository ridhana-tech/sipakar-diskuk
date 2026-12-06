const SIPAKAR_LAYOUT = {
  getSession() {
    const raw = sessionStorage.getItem('sipakar_session');
    if (!raw) {
      window.location.href = 'index.html';
      return null;
    }
    return JSON.parse(raw);
  },

  hasFullAccess(user) {
    const role = String((user && user.role) || '').trim();
    return role === 'SuperAdmin' || role === 'Resepsionis';
  },

  init(activeModule, pageTitle) {
    const user = this.getSession();
    if (!user) return null;

    if (activeModule === 'dashboard' && user.role === 'Pegawai' && user.initialTab === 'tugas_saya') {
      user.initialTab = 'opened';
      sessionStorage.setItem('sipakar_session', JSON.stringify(user));
      window.location.href = 'progress.html';
      return null;
    }

    const currentFile = (window.location.pathname.split('/').pop() || '').toLowerCase();

    const fullAccessMenus = [
      { type: 'item', key: 'dashboard', label: 'Beranda', href: 'dashboard.html', match: () => activeModule === 'dashboard' || currentFile === 'dashboard.html' },
      { type: 'divider' },
      { type: 'item', key: 'naskah_masuk', label: 'Naskah Masuk', href: 'naskah-masuk.html', match: () => activeModule === 'naskah_masuk' || currentFile === 'naskah-masuk.html' },
      { type: 'item', key: 'naskah_keluar', label: 'Naskah Keluar', href: 'naskah-keluar.html', match: () => activeModule === 'naskah_keluar' || currentFile === 'naskah-keluar.html' },
      { type: 'item', key: 'disposisi', label: 'Disposisi', href: 'disposisi.html', match: () => activeModule === 'disposisi' || currentFile === 'disposisi.html' },
      { type: 'divider' },
      { type: 'item', key: 'agenda', label: 'Rekap Agenda', href: 'agenda.html', match: () => activeModule === 'agenda' || currentFile === 'agenda.html' },
      { type: 'item', key: 'sk', label: 'Daftar SK', href: 'sk.html', match: () => activeModule === 'sk' || currentFile === 'sk.html' }
    ];

    const generalMenus = [
      { type: 'item', key: 'dashboard', label: 'Beranda', href: 'dashboard.html', match: () => activeModule === 'dashboard' || currentFile === 'dashboard.html' },
      { type: 'item', key: 'naskah_masuk', label: 'Naskah Masuk', href: 'naskah-masuk.html', match: () => activeModule === 'naskah_masuk' || currentFile === 'naskah-masuk.html' },
      { type: 'item', key: 'disposisi', label: 'Disposisi', href: 'disposisi.html', match: () => activeModule === 'disposisi' || currentFile === 'disposisi.html' },
      { type: 'item', key: 'progress', label: 'Progress Pekerjaan', href: 'progress.html', match: () => activeModule === 'progress' || currentFile === 'progress.html' },
      { type: 'item', key: 'agenda', label: 'Rekap Agenda', href: 'agenda.html', match: () => activeModule === 'agenda' || currentFile === 'agenda.html' },
      { type: 'item', key: 'sk', label: 'Daftar SK', href: 'sk.html', match: () => activeModule === 'sk' || currentFile === 'sk.html' }
    ];

    const menuList = this.hasFullAccess(user) ? fullAccessMenus : generalMenus;

    const navHtml = menuList.map((m) => {
      if (m.type === 'divider') {
        return `<hr class="my-2.5 border-navy-800" />`;
      }
      const isActive = typeof m.match === 'function' ? m.match() : false;
      const cls = isActive
        ? 'flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-navy-800 text-white font-medium text-sm'
        : 'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-300 hover:bg-navy-800/70 hover:text-white text-sm transition';
      return `<a href="${m.href}" class="${cls}"><span>${m.label}</span></a>`;
    }).join('');

    const isConnected = typeof SIPAKAR_API !== 'undefined' && SIPAKAR_API.isConnected();
    const badgeHtml = isConnected
      ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800">DB_SIPAKAR_DISKUK Terhubung</span>`
      : `<span class="px-2.5 py-1 rounded-full text-[11px] font-medium bg-navy-100 text-navy-900">Mode Lokal</span>`;

    document.body.className = 'font-poppins bg-navy-50 text-slate-800 antialiased';
    document.body.innerHTML = `
      <div class="min-h-screen flex">
        <aside id="sipakarSidebar" class="fixed inset-y-0 left-0 z-30 w-64 bg-navy-900 text-white transform -translate-x-full lg:translate-x-0 transition-transform duration-200 flex flex-col">
          <div class="px-6 py-5 border-b border-navy-800">
            <p class="text-[11px] uppercase tracking-wider text-sky-300 font-medium">Kabupaten Karanganyar</p>
            <h1 class="text-xl font-bold tracking-tight mt-0.5">SIPAKAR</h1>
            <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">Persuratan, Agenda &amp; Kinerja</p>
          </div>
          <nav class="flex-1 px-3 py-4 space-y-1">${navHtml}</nav>
          <div class="p-4 border-t border-navy-800">
            <div class="bg-navy-800/80 rounded-xl p-3 mb-3">
              <p class="text-xs font-semibold text-white truncate">${user.nama_pegawai || 'Pegawai'}</p>
              <p class="text-[11px] text-sky-200 truncate mt-0.5">${user.role || '-'} • ${user.unit_kerja || '-'}</p>
              <p class="text-[10px] text-slate-400 truncate mt-0.5">NIP: ${user.nip || '-'}</p>
            </div>
            <button id="sipakarLogoutBtn" type="button" class="w-full py-2 px-3 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-navy-800 transition cursor-pointer">
              Keluar
            </button>
          </div>
        </aside>

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
          <header class="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <button id="sipakarToggleBtn" type="button" class="lg:hidden px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-navy-900">
                Menu
              </button>
              <h2 class="text-sm lg:text-base font-semibold text-navy-900 truncate">${pageTitle}</h2>
            </div>
            <div class="shrink-0">${badgeHtml}</div>
          </header>

          <main id="sipakarMainContent" class="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto space-y-6"></main>
        </div>
      </div>
    `;

    document.getElementById('sipakarToggleBtn').addEventListener('click', () => {
      document.getElementById('sipakarSidebar').classList.toggle('-translate-x-full');
    });

    document.getElementById('sipakarLogoutBtn').addEventListener('click', () => {
      sessionStorage.removeItem('sipakar_session');
      window.location.href = 'index.html';
    });

    return user;
  }
};