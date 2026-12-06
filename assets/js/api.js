const SIPAKAR_API = {
  isConnected() {
    return Boolean(window.APP_CONFIG && window.APP_CONFIG.GAS_WEB_APP_URL && window.APP_CONFIG.GAS_WEB_APP_URL.trim());
  },

  async get(params = {}) {
    const url = window.APP_CONFIG.GAS_WEB_APP_URL.trim();
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${url}?${qs}`);
    return await res.json();
  },

  async post(payload = {}) {
    const url = window.APP_CONFIG.GAS_WEB_APP_URL.trim();
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  normalizeWa(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    return digits;
  },

  buildKadisWaUrl(kadisWa, surat) {
    const phone = this.normalizeWa(kadisWa || window.APP_CONFIG.DEFAULT_KADIS_WA || '');
    const appUrl = window.APP_CONFIG.APP_WEB_URL || window.location.origin;
    const lines = [
      '*SURAT MASUK BARU — SIPAKAR*',
      'Dinas Koperasi, Usaha Kecil, Transmigrasi, Energi Dan Sumber Daya Mineral Kabupaten Karanganyar',
      '',
      `No. Agenda : ${surat.no_agenda || '-'}`,
      `Tgl. Terima: ${surat.tgl_terima || '-'}`,
      `No. Surat  : ${surat.no_surat || '-'}`,
      `Asal Surat : ${surat.asal_surat || '-'}`,
      `Sifat      : *${surat.sifat || 'Biasa'}*`,
      `Perihal    : ${surat.perihal || '-'}`,
      `Berkas     : ${surat.file_url || 'Belum dilampirkan'}`,
      `Web App    : ${appUrl}`
    ];
    const encoded = encodeURIComponent(lines.join('\n'));
    return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }
};