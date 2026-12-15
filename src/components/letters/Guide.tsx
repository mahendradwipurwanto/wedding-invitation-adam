/** Step-by-step guide (Bahasa Indonesia) shown at the top of /letters. */
const STEPS: { icon: string; title: string; body: React.ReactNode }[] = [
  {
    icon: "🔗",
    title: "Isi alamat undangan (wajib, sekali saja)",
    body: (
      <>
        <p>
          Di kotak <b>2 · Pesan WhatsApp</b>, bagian <b>Alamat Undangan</b>, isi alamat website undangan yang sudah online,
          misalnya <code>https://keke-adam.vercel.app</code>.
        </p>
        <p className="lt-guide__warn">
          ⚠️ Jangan dikosongkan saat mengirim ke tamu. Jika kosong, tautan memakai alamat halaman ini — kalau masih{" "}
          <code>localhost</code>, tamu tidak akan bisa membukanya.
        </p>
      </>
    ),
  },
  {
    icon: "👥",
    title: "Tambahkan daftar tamu",
    body: (
      <>
        <p>
          Di kotak <b>1 · Tambah Tamu</b>, tulis <b>satu tamu per baris</b>. Nomor WhatsApp boleh ditulis setelah nama
          (dipisah koma, spasi, atau tanda strip) — boleh juga tanpa nomor.
        </p>
        <pre className="lt-guide__example">
          {"Bapak Budi Santoso, 081234567890\nIbu Sari & Keluarga - 0857 1234 5678\nKeluarga Besar Pak RT"}
        </pre>
        <p>
          Bisa juga menyalin langsung dari Excel / Google Sheets (kolom nama dan nomor). Lalu tekan <b>Tambahkan</b>{" "}
          (atau <kbd>Ctrl</kbd> + <kbd>Enter</kbd>). Nama yang sama dengan nomor yang sama otomatis dilewati.
        </p>
      </>
    ),
  },
  {
    icon: "✍️",
    title: "Periksa / ubah isi pesan",
    body: (
      <>
        <p>
          Pesan undangan sudah disiapkan. Anda bebas mengubahnya — perubahan <b>tersimpan otomatis</b>.
        </p>
        <ul>
          <li>
            <code>{"{nama}"}</code> akan diganti nama tamu, <code>{"{link}"}</code> diganti tautan undangan pribadinya.
            Jangan dihapus.
          </li>
          <li>
            Tulis <code>*teks*</code> untuk <b>tebal</b> dan <code>_teks_</code> untuk <i>miring</i> di WhatsApp.
          </li>
          <li>
            Klik <b>Kembalikan default</b> untuk memakai pesan bawaan lagi.
          </li>
        </ul>
      </>
    ),
  },
  {
    icon: "👀",
    title: "Lihat pratinjau sebelum mengirim",
    body: (
      <p>
        Klik ikon <b>mata</b> di samping nama tamu untuk melihat pesan persis seperti di WhatsApp. Klik{" "}
        <b>Buka undangan …</b> di bawah pratinjau untuk melihat undangan dengan nama tamu tersebut di sampulnya.
      </p>
    ),
  },
  {
    icon: "💬",
    title: "Kirim lewat WhatsApp",
    body: (
      <>
        <ol>
          <li>
            Tekan tombol <b className="lt-guide__wa">hijau WhatsApp</b> di samping nama tamu.
          </li>
          <li>WhatsApp terbuka dengan pesan yang sudah terisi.</li>
          <li>
            Tekan <b>Kirim</b> di WhatsApp. Selesai! Tamu otomatis ditandai <b>terkirim</b> ✅.
          </li>
        </ol>
        <p>
          Tamu <b>tanpa nomor</b>: WhatsApp akan meminta Anda memilih kontak terlebih dahulu.
        </p>
        <p>
          Ingin cepat? Gunakan tombol <b>Kirim berikutnya</b> — tekan berulang kali untuk mengirim ke tamu yang belum
          dikirimi, satu per satu, berurutan.
        </p>
      </>
    ),
  },
  {
    icon: "📋",
    title: "Pantau & kelola daftar",
    body: (
      <ul>
        <li>
          <b>Centang</b> di kiri nama = sudah terkirim. Bisa dicentang / dihapus centangnya secara manual.
        </li>
        <li>
          Gunakan <b>Cari</b> dan filter <b>Semua / Belum / Terkirim</b> untuk melihat siapa yang belum dikirimi.
        </li>
        <li>
          Klik nama atau nomor untuk <b>mengubahnya</b> langsung; ikon <b>✕</b> untuk menghapus tamu.
        </li>
        <li>
          Ikon <b>rantai</b> menyalin tautan saja, ikon <b>salin</b> menyalin seluruh pesan — cocok untuk dikirim lewat
          Instagram, Telegram, atau SMS.
        </li>
        <li>
          <b>Salin semua tautan</b> dan <b>Unduh CSV</b> untuk menyimpan daftar ke Excel.
        </li>
      </ul>
    ),
  },
];

export function Guide() {
  return (
    <details className="card lt-guide" open>
      <summary>
        <span className="lt-guide__badge" aria-hidden="true">📖</span>
        <span>
          <b>Cara Menggunakan</b>
          <small>Panduan langkah demi langkah · klik untuk membuka / menutup</small>
        </span>
        <span className="lt-guide__chev" aria-hidden="true" />
      </summary>

      <ol className="lt-guide__steps">
        {STEPS.map((s, i) => (
          <li key={s.title} style={{ animationDelay: `${i * 70}ms` }}>
            <span className="lt-guide__num">{i + 1}</span>
            <div>
              <h3>
                <span aria-hidden="true">{s.icon}</span> {s.title}
              </h3>
              {s.body}
            </div>
          </li>
        ))}
      </ol>

      <div className="lt-guide__tips">
        <b>💡 Perlu diketahui</b>
        <ul>
          <li>Data tamu tersimpan di database — sama di HP maupun laptop, selama masuk dengan kata sandi yang sama.</li>
          <li>
            Tanda <b>terkirim</b> muncul saat tombol WhatsApp ditekan, bukan konfirmasi dari WhatsApp. Jika batal mengirim,
            hapus centangnya.
          </li>
          <li>Di laptop, tombol WhatsApp membuka WhatsApp Web / Desktop; di HP membuka aplikasi WhatsApp.</li>
          <li>
            Ucapan &amp; doa dari tamu bisa dilihat langsung di halaman undangan, bagian <b>Kirim Doa Restu</b>.
          </li>
          <li>Jika memakai perangkat orang lain, tekan <b>Keluar</b> di bagian paling bawah setelah selesai.</li>
        </ul>
      </div>
    </details>
  );
}
