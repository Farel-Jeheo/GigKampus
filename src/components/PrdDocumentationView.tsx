import React, { useState } from 'react';

type PrdTab = 'masalah' | 'riset' | 'journey' | 'prioritas' | 'glosarium';

export const PrdDocumentationView: React.FC = () => {
  const [tab, setTab] = useState<PrdTab>('masalah');

  const tabs: { id: PrdTab; label: string }[] = [
    { id: 'masalah', label: '1. Masalah & Persona' },
    { id: 'riset', label: '2. Hipotesis & Validasi' },
    { id: 'journey', label: '3. Journey & OST' },
    { id: 'prioritas', label: '4. 4 Kuadran & Out of Scope' },
    { id: 'glosarium', label: '5. Traceability & Glosarium' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-3">
        <p className="text-xs font-semibold text-blue-400">
          Dokumen Kerangka Produk (PRD MVP) · Sistem Informasi (2026)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Pengembangan Ide Bisnis GigKampus
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
          <span>Farel (NIM 24083000103) — Sistem Informasi</span>
          <span aria-hidden="true">·</span>
          <span>Tino (NIM 24083000106) — Sistem Informasi</span>
        </div>

        <div className="pt-2 flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0B1120] border border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'masalah' && (
        <div className="space-y-6">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">1.1 Market Problem</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Tingkat pengangguran terbuka kelompok usia 15–24 tahun mencapai 19,40% (BPS / NU Online, 2024),
              sementara terdapat sekitar 56,68 juta unit usaha di Indonesia dengan 96,8% di antaranya usaha mikro
              (Sakernas BPS Agustus 2025). Mahasiswa membutuhkan penghasilan tambahan dan portofolio nyata tanpa
              bentrok kuliah, sementara UMKM membutuhkan konten digital berbudget ratusan ribu rupiah yang aman dan
              jelas hasilnya.
            </p>
            <div className="overflow-x-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold text-slate-300">
                  <tr>
                    <th className="p-3">Aspek</th>
                    <th className="p-3">Sisi Mahasiswa (Freelancer)</th>
                    <th className="p-3">Sisi UMKM (Klien)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  <tr>
                    <td className="p-3 font-semibold text-white">Kebutuhan</td>
                    <td className="p-3 text-slate-300">Penghasilan tambahan & pengalaman kerja fleksibel</td>
                    <td className="p-3 text-slate-300">Konten & desain menaikkan penjualan, budget terbatas</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Hambatan</td>
                    <td className="p-3 text-slate-300">Tidak tahu mulai dari mana, tanpa portofolio, takut tak dibayar</td>
                    <td className="p-3 text-slate-300">Agensi mahal, kualitas sulit dinilai, freelancer kabur bawa DP</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Studi Kasus</td>
                    <td className="p-3 text-slate-300">Farel &amp; Tino (Sistem Informasi, desain &amp; foto produk)</td>
                    <td className="p-3 text-slate-300">Bu Ratna (Kedai kopi, budget ~Rp300.000)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">2.9 Business Model</h2>
            <div className="overflow-x-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold text-slate-300">
                  <tr>
                    <th className="p-3">Sumber Pendapatan</th>
                    <th className="p-3">Cara Kerja</th>
                    <th className="p-3">Asumsi Awal</th>
                    <th className="p-3">Tahap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr>
                    <td className="p-3 font-semibold text-white">Komisi Transaksi</td>
                    <td className="p-3">Persentase nilai pekerjaan yang selesai</td>
                    <td className="p-3 font-mono tabular-nums text-blue-300">10–15%</td>
                    <td className="p-3">MVP</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Biaya Layanan Escrow</td>
                    <td className="p-3">Klien membayar biaya kecil jaminan pembayaran & mediasi</td>
                    <td className="p-3 font-mono tabular-nums text-emerald-300">Rp5.000 / transaksi</td>
                    <td className="p-3">MVP</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Langganan GigKampus Pro</td>
                    <td className="p-3">Paket bulanan konten rutin UMKM dengan freelancer tetap</td>
                    <td className="p-3">Diuji dari repeat order</td>
                    <td className="p-3">Phase 2</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-white">Boost & Lencana Terverifikasi</td>
                    <td className="p-3">Freelancer membayar untuk tampil di atas atau uji keahlian</td>
                    <td className="p-3">Setelah jumlah freelancer cukup</td>
                    <td className="p-3">Phase 2</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'riset' && (
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">1.2 Hipotesis User Research & Kriteria Validasi</h2>
          <p className="text-sm text-slate-400">
            Rencana wawancara terhadap mahasiswa Sistem Informasi (Farel, Tino) dan pemilik UMKM sekitar kampus.
          </p>
          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold text-slate-300">
                <tr>
                  <th className="p-3 w-12">No</th>
                  <th className="p-3">Hipotesis</th>
                  <th className="p-3">Cara Validasi</th>
                  <th className="p-3">Temuan Awal / Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="p-3 font-mono text-blue-300">1</td>
                  <td className="p-3">Mahasiswa tidak tahu mencari proyek kecil & tidak punya portofolio.</td>
                  <td className="p-3">Wawancara mahasiswa berkeahlian digital</td>
                  <td className="p-3 text-slate-400">Farel menghabiskan 3–5 jam/hari mencari info proyek di grup media sosial.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">2</td>
                  <td className="p-3">Mahasiswa takut tidak dibayar oleh klien tidak dikenal.</td>
                  <td className="p-3">Wawancara riwayat pembayaran</td>
                  <td className="p-3 text-slate-400">Tino pernah di-ghosting klien setelah pengerjaan selesai.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">3</td>
                  <td className="p-3">UMKM pernah mengalami freelancer kabur setelah menerima uang muka.</td>
                  <td className="p-3">Wawancara 5 pemilik UMKM sekitar kampus</td>
                  <td className="p-3 text-slate-400">UMKM 1 kehilangan DP Rp150.000 & jadwal promosi berantakan.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">4</td>
                  <td className="p-3">Budget UMKM untuk 1 pekerjaan digital berada di ratusan ribu rupiah.</td>
                  <td className="p-3">Tanyakan budget terakhir untuk konten/desain</td>
                  <td className="p-3 text-slate-400">Rata-rata Rp100.000–Rp300.000/proyek; agensi dirasa terlalu mahal.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">5</td>
                  <td className="p-3">UMKM kesulitan menjelaskan kebutuhan istilah desain sehingga revisi berulang.</td>
                  <td className="p-3">Uji prototipe AI Brief dengan 5 UMKM</td>
                  <td className="p-3 text-slate-400">UMKM 3 terjebak hingga 5x revisi karena chat tidak terstruktur.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">6</td>
                  <td className="p-3">Mahasiswa bersedia komisi 10–15% dan UMKM bayar biaya escrow kecil.</td>
                  <td className="p-3">Uji kesediaan membayar saat wawancara</td>
                  <td className="p-3 text-slate-400">Diuji dengan parameter dinamis di Dashboard Admin.</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-blue-300">7</td>
                  <td className="p-3">Hasil kerja mahasiswa memenuhi kebutuhan UMKM.</td>
                  <td className="p-3">Pilot 30 pekerjaan pertama & ukur persetujuan</td>
                  <td className="p-3 text-slate-400">Target ≥85% selesai tanpa sengketa.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'journey' && (
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">2.6 Opportunity Solution Tree (Ringkasan Keputusan MVP)</h2>
          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold text-slate-300">
                <tr>
                  <th className="p-3">Peluang</th>
                  <th className="p-3">Sisi</th>
                  <th className="p-3">Solusi Terpilih (MVP)</th>
                  <th className="p-3">User Story</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="p-3">Tidak tahu cara menjelaskan kebutuhan</td>
                  <td className="p-3 text-blue-300">UMKM</td>
                  <td className="p-3">AI menyusun brief dari teks bebas + cadangan manual</td>
                  <td className="p-3 font-mono">#4, #5</td>
                </tr>
                <tr>
                  <td className="p-3">Sulit menemukan tenaga terjangkau & terpercaya</td>
                  <td className="p-3 text-blue-300">UMKM</td>
                  <td className="p-3">Rekomendasi otomatis berbasis aturan (keahlian, rating, lokasi)</td>
                  <td className="p-3 font-mono">#2, #6, #7</td>
                </tr>
                <tr>
                  <td className="p-3">Takut freelancer menghilang setelah uang muka</td>
                  <td className="p-3 text-blue-300">UMKM</td>
                  <td className="p-3">Escrow: dana ditahan sampai hasil disetujui</td>
                  <td className="p-3 font-mono">#8, #13</td>
                </tr>
                <tr>
                  <td className="p-3">Hasil tidak sesuai & revisi berulang</td>
                  <td className="p-3 text-blue-300">UMKM</td>
                  <td className="p-3">Batas revisi di brief + mediasi admin manual</td>
                  <td className="p-3 font-mono">#5, #9, #10, #13</td>
                </tr>
                <tr>
                  <td className="p-3">Tidak tahu mulai dari mana & tanpa portofolio</td>
                  <td className="p-3 text-emerald-300">Mahasiswa</td>
                  <td className="p-3">Profil, portofolio, dan verifikasi KTM mahasiswa</td>
                  <td className="p-3 font-mono">#2, #3</td>
                </tr>
                <tr>
                  <td className="p-3">Pekerjaan bentrok jadwal kuliah</td>
                  <td className="p-3 text-emerald-300">Mahasiswa</td>
                  <td className="p-3">Terima/tolak tawaran & usulkan 1x perubahan tenggat</td>
                  <td className="p-3 font-mono">#7 (#15, #16)</td>
                </tr>
                <tr>
                  <td className="p-3">Takut tidak dibayar klien</td>
                  <td className="p-3 text-emerald-300">Mahasiswa</td>
                  <td className="p-3">Escrow + persetujuan otomatis 3×24 jam</td>
                  <td className="p-3 font-mono">#8, #10, #11</td>
                </tr>
                <tr>
                  <td className="p-3">Pengalaman kerja tidak terdokumentasi</td>
                  <td className="p-3 text-emerald-300">Mahasiswa</td>
                  <td className="p-3">Rating, ulasan, dan riwayat proyek di profil publik</td>
                  <td className="p-3 font-mono">#3, #12</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'prioritas' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">4. Matriks 4 Kuadran Prioritas MVP</h2>
            <div className="space-y-4 text-sm">
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                <p className="font-bold text-blue-300">PRIORITAS (Masuk MVP — Dampak Tinggi, Effort Rendah)</p>
                <p className="text-slate-300 mt-1">
                  1. Login & Registrasi OTP · 2. Verifikasi KTM · 3. Profil & Portofolio · 4. Posting Kebutuhan ·
                  5. AI Brief · 6. Rekomendasi Freelancer · 7. Penawaran & Konfirmasi · 9. Kirim Hasil & Status ·
                  10. Review Hasil · 11. Pencairan Dana · 12. Rating & Ulasan · 13. Laporkan Masalah · 14. Dashboard Admin
                </p>
              </div>
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                <p className="font-bold text-emerald-300">TARUHAN (Dipilih 1 untuk MVP — Dampak Tinggi, Effort Tinggi)</p>
                <p className="text-slate-300 mt-1">
                  <strong className="text-white">8. Pembayaran Escrow (DIPILIH)</strong> karena masalah takut ditipu di kedua sisi.{' '}
                  <span className="text-slate-400">17. Chat Real-time (tidak dipilih, diganti komentar pekerjaan).</span>
                </p>
              </div>
              <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl">
                <p className="font-bold text-white">PELENGKAP (Tersedia di Aplikasi)</p>
                <p className="text-slate-300 mt-1">15. Status Ketersediaan · 16. Jelajah Pekerjaan Terbuka</p>
              </div>
              <div className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl">
                <p className="font-bold text-white">TUNDA (Phase 1 & Phase 2)</p>
                <p className="text-slate-400 mt-1">
                  18. AI Rapikan Portofolio · 19. Langganan GigKampus Pro · 20. Boost & Lencana Berbayar
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">4.1 Out of Scope (Roadmap Phase 1 & 2)</h2>
            <ul className="divide-y divide-slate-800 text-sm">
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Chat real-time</span>
                <span className="text-slate-400">Phase 1 (diganti komentar halaman pekerjaan)</span>
              </li>
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Pencairan otomatis e-wallet/bank</span>
                <span className="text-slate-400">Phase 1 (MVP diproses manual oleh admin)</span>
              </li>
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Pencocokan Machine Learning</span>
                <span className="text-slate-400">Phase 2 (menunggu data historis MVP)</span>
              </li>
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Langganan Pro & Boost Berbayar</span>
                <span className="text-slate-400">Phase 2 (menunggu data repeat order)</span>
              </li>
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Penyelesaian Sengketa Otomatis AI</span>
                <span className="text-slate-400">Phase 2 (berisiko salah memutuskan di MVP)</span>
              </li>
              <li className="py-2.5 flex justify-between gap-4">
                <span className="font-medium text-white">Pekerjaan Non-Digital (jasa fisik)</span>
                <span className="text-slate-400">Phase 2 (fokus MVP pada konten digital)</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'glosarium' && (
        <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">7. Glosarium Istilah GigKampus</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {[
              ['Escrow', 'Sistem pembayaran di mana dana klien ditahan oleh platform dan baru diteruskan ke freelancer setelah hasil kerja disetujui.'],
              ['Gig', 'Pekerjaan kecil berjangka pendek yang dikerjakan mahasiswa freelancer, misalnya membuat 5 konten Instagram.'],
              ['Brief', 'Ringkasan pekerjaan yang memuat hasil akhir, jumlah revisi, tenggat, kisaran harga, dan bahan dari klien.'],
              ['OTP (One-Time Password)', 'Kode 6 digit sekali pakai yang dikirim ke nomor HP untuk verifikasi login tanpa kata sandi.'],
              ['Persetujuan Otomatis', 'Aturan bahwa hasil dianggap disetujui jika klien tidak merespons dalam 3×24 jam setelah pengingat.'],
              ['Sengketa (Dispute)', 'Perselisihan klien dan freelancer atas hasil kerja yang dimediasi dan diputuskan oleh Admin.'],
              ['JTBD (Jobs To Be Done)', 'Kerangka untuk memahami situasi pemicu, pekerjaan yang ingin diselesaikan, dan hasil akhir pengguna.'],
              ['Painkiller', 'Produk yang menyelesaikan masalah mendesak di kedua sisi pasar, bukan sekadar pelengkap.'],
            ].map(([term, desc]) => (
              <div key={term} className="p-4 bg-[#0B1120] border border-slate-800 rounded-xl space-y-1">
                <p className="font-bold text-white">{term}</p>
                <p className="text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
