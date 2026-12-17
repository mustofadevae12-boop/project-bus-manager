import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import TerminalScene from './TerminalScene';
import { playNotification } from './sound';
import {
  busCatalog,
  useGameStore,
  type Bus,
  type BusKind,
  type Contract,
  type Difficulty,
  type Driver,
} from './store';

type Modal = 'difficulty' | 'settings' | 'credits' | 'pause' | null;
type Page = 'Terminal' | 'Dealer' | 'Agency' | 'Phone' | 'Keuangan' | 'Segera hadir';
type PhoneApp = 'Chat Orderan' | 'Profil PO';

const money = (value: number) => `Rp ${new Intl.NumberFormat('id-ID').format(value)}`;
const navItems: Array<{ name: Page; icon: string; active: boolean }> = [
  { name: 'Terminal', icon: '⌂', active: true },
  { name: 'Dealer', icon: '▰', active: true },
  { name: 'Agency', icon: '♙', active: true },
  { name: 'Phone', icon: '▣', active: true },
  { name: 'Keuangan', icon: '↗', active: true },
  { name: 'Segera hadir', icon: '⌁', active: false },
  { name: 'Segera hadir', icon: '◎', active: false },
  { name: 'Segera hadir', icon: '⚙', active: false },
  { name: 'Segera hadir', icon: '▤', active: false },
  { name: 'Segera hadir', icon: '•••', active: false },
];

const driversPool = [
  { name: 'Budi Santoso', experience: 8, salary: 320_000, rating: 4.8 },
  { name: 'Agus Setiawan', experience: 5, salary: 275_000, rating: 4.5 },
  { name: 'Dedi Kurniawan', experience: 12, salary: 390_000, rating: 4.9 },
  { name: 'Rizky Pratama', experience: 3, salary: 240_000, rating: 4.2 },
  { name: 'Eko Purnomo', experience: 10, salary: 350_000, rating: 4.7 },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand-mark ${compact ? 'brand-mark-small' : ''}`}>
      <span className="brand-symbol">D</span>
      <span>DIMZS <b>STUDIO</b></span>
    </span>
  );
}

function Currency({ value }: { value: number }) {
  return <span>{money(value)}</span>;
}

function RotatePrompt() {
  return (
    <div className="rotate-prompt">
      <div className="rotate-icon">▱<span>↻</span></div>
      <strong>Putar HP ke mode miring</strong>
      <p>BUS MANAGER INDONESIA lebih seru dimainkan dalam mode landscape.</p>
      <Brand />
    </div>
  );
}

function App() {
  const {
    poName,
    setPoName,
    difficulty,
    balance,
    buses,
    drivers,
    settings,
    startGame,
    buyBus,
    sellBus,
    hireDriver,
    assignDriver,
    updateSettings,
  } = useGameStore();
  const [page, setPage] = useState<Page>('Terminal');
  const [modal, setModal] = useState<Modal>(null);
  const [screen, setScreen] = useState<'lobby' | 'loading' | 'game'>('lobby');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneApp, setPhoneApp] = useState<PhoneApp>('Chat Orderan');
  const [notification, setNotification] = useState('');
  const [unread, setUnread] = useState(1);
  const [day, setDay] = useState(false);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [orderStatus, setOrderStatus] = useState<'new' | 'accepted' | 'declined'>('new');
  const [orderPrice, setOrderPrice] = useState(8_500_000);

  const validName = poName.trim().length >= 3 && poName.trim().length <= 20;
  const orderTotal = useMemo(() => buses.reduce((total, bus) => total + bus.capacity, 0), [buses]);

  useEffect(() => {
    if (screen !== 'loading') return;
    const timer = window.setInterval(() => {
      setLoadingProgress((current) => {
        const next = Math.min(100, current + 8 + Math.floor(Math.random() * 8));
        if (next === 100) {
          window.clearInterval(timer);
          window.setTimeout(() => setScreen('game'), 250);
        }
        return next;
      });
    }, 90);
    return () => window.clearInterval(timer);
  }, [screen]);

  useEffect(() => {
    if (screen !== 'game' || settings.notificationsMuted) return;
    const timer = window.setTimeout(() => {
      setNotification('Order baru masuk dari SMP Harapan Bangsa');
      setUnread((value) => value + 1);
      playNotification(settings.sfxVolume / 100);
      if ('vibrate' in navigator) navigator.vibrate(90);
      window.setTimeout(() => setNotification(''), 5200);
    }, 9500);
    return () => window.clearTimeout(timer);
  }, [screen, settings.notificationsMuted]);

  const beginGame = (chosenDifficulty: Difficulty) => {
    startGame(chosenDifficulty);
    setLoadingProgress(0);
    setModal(null);
    setScreen('loading');
  };

  const buyCatalogBus = (item: (typeof busCatalog)[number], financed: boolean) => {
    const purchased = buyBus({
      kind: item.kind as BusKind,
      name: poName,
      capacity: item.capacity,
      price: item.price,
      installment: item.installment,
      color: item.color,
    }, financed);
    if (purchased) {
      setNotification(`${item.kind} baru bergabung dengan armada ${poName}`);
      setUnread((value) => value + 1);
      playNotification(settings.sfxVolume / 100);
      window.setTimeout(() => setNotification(''), 4200);
    } else {
      setNotification('Saldo belum cukup untuk transaksi ini');
      window.setTimeout(() => setNotification(''), 3200);
    }
  };

  const recruitDriver = (contract: Contract) => {
    const person = driversPool[Math.floor(Math.random() * driversPool.length)];
    hireDriver({ ...person, contract });
  };

  const openPhone = () => {
    setPhoneOpen(true);
    setUnread(0);
    setPage('Phone');
  };

  const selectPage = (item: { name: Page; active: boolean }) => {
    if (!item.active) {
      setNotification('Fitur ini akan hadir di fase berikutnya');
      window.setTimeout(() => setNotification(''), 2600);
      return;
    }
    if (item.name === 'Phone') openPhone();
    else {
      setPage(item.name);
      setPhoneOpen(false);
    }
  };

  const respondOrder = (accepted: boolean) => {
    setOrderStatus(accepted ? 'accepted' : 'declined');
    setNotification(accepted ? 'Order diterima — jadwal charter ditambahkan' : 'Order telah ditolak');
    window.setTimeout(() => setNotification(''), 3500);
  };

  const settingControls = (
    <div className="settings-fields">
      {([
        ['Volume master', settings.masterVolume, 'masterVolume'],
        ['Efek suara', settings.sfxVolume, 'sfxVolume'],
        ['Musik latar', settings.bgmVolume, 'bgmVolume'],
        ['Sensitivitas kamera', settings.cameraSensitivity, 'cameraSensitivity'],
      ] as const).map(([label, value, key]) => (
        <label className="range-setting" key={key}>
          <span>{label}<b>{value}%</b></span>
          <input type="range" min="0" max="100" value={value}
            onChange={(event) => updateSettings({ [key]: Number(event.target.value) })} />
        </label>
      ))}
      <div className="setting-row">
        <span>Kualitas grafis</span>
        <div className="segmented">
          {(['Low', 'Med', 'High'] as const).map((quality) => (
            <button key={quality} className={settings.quality === quality ? 'selected' : ''}
              onClick={() => updateSettings({ quality })}>{quality}</button>
          ))}
        </div>
      </div>
      <label className="setting-row">
        <span>Mute notifikasi HP</span>
        <input type="checkbox" checked={settings.notificationsMuted}
          onChange={(event) => updateSettings({ notificationsMuted: event.target.checked })} />
      </label>
      <label className="setting-row">
        <span>Tampilkan watermark</span>
        <input type="checkbox" checked={settings.watermark}
          onChange={(event) => updateSettings({ watermark: event.target.checked })} />
      </label>
      <label className="name-field setting-name">
        <span>Nama PO</span>
        <input value={poName} maxLength={20} minLength={3}
          onChange={(event) => setPoName(event.target.value)} />
      </label>
    </div>
  );

  if (screen === 'loading') {
    return (
      <main className="loading-screen">
        <TerminalScene buses={[]} lobby day={false} quality="Med" poName={poName} />
        <div className="loading-content">
          <Brand />
          <p className="eyebrow">MEMUAT DUNIA</p>
          <h1>Menyiapkan pool <em>{poName}</em></h1>
          <div className="progress-track"><span style={{ width: `${loadingProgress}%` }} /></div>
          <div className="loading-meta"><span>{loadingProgress}%</span><span>Pastikan armada selalu siap jalan.</span></div>
          <small>DIMZS STUDIO · BUS MANAGER INDONESIA</small>
        </div>
      </main>
    );
  }

  if (screen === 'lobby') {
    return (
      <main className="lobby-screen">
        <div className="lobby-world"><TerminalScene buses={[]} lobby day={false} quality={settings.quality} poName={poName} /></div>
        <div className="lobby-shade" />
        <header className="lobby-header"><Brand /><span className="build-tag">EARLY ACCESS <i>•</i> v1.0.0</span></header>
        <section className="lobby-copy">
          <p className="eyebrow">SIMULATOR BISNIS OTOS & TRANSPORTASI</p>
          <h1>BUS MANAGER<br /><span>INDONESIA</span></h1>
          <p className="developed">developed by <b>DIMZS STUDIO</b></p>
          <div className="lobby-rule" />
          <label className="name-field">
            <span>NAMA PERUSAHAAN OTOMU</span>
            <input aria-label="Nama PO" value={poName} maxLength={20} minLength={3}
              onChange={(event) => setPoName(event.target.value)} />
            <small>{poName.length}/20 karakter · nama akan tampil pada livery armada</small>
          </label>
          <div className="lobby-actions">
            <button className="button-primary play-button" disabled={!validName} onClick={() => setModal('difficulty')}>
              <span>▶</span> MULAI BERMAIN
            </button>
            <button className="button-quiet" onClick={() => setModal('settings')}>⚙ <span>Pengaturan</span></button>
            <button className="button-quiet" onClick={() => setModal('credits')}>✦ <span>Kredit</span></button>
          </div>
          <div className="lobby-note"><span className="pulse-dot" /> TERMINAL MALAM INI · JAWA BARAT</div>
        </section>
        <div className="lobby-bus-label"><span>01</span> {poName} <small>• BUS ANTARKOTA</small></div>
        <footer className="lobby-footer"><span>v1.0.0 &nbsp;·&nbsp; © 2025 Dimsz Studio</span><Brand compact /></footer>
        {settings.watermark && <div className="watermark">DIMZS STUDIO</div>}
        {modal && (
          <div className="modal-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}>
            <section className={`modal-card ${modal === 'settings' ? 'settings-modal' : ''}`}>
              <button className="modal-close" aria-label="Tutup" onClick={() => setModal(null)}>×</button>
              {modal === 'difficulty' && <>
                <p className="eyebrow">PILIH TINGKAT KESULITAN</p>
                <h2>Modal awal perusahaan</h2>
                <p className="muted">Langsung beli bus dan rekrut sopir. Pilih tantangan yang pas untukmu.</p>
                <div className="difficulty-list">
                  {([
                    ['Santai', 1_000_000_000, 'Bangun PO dengan lebih leluasa', 'Mudah'],
                    ['Normal', 750_000_000, 'Tantangan seimbang untuk memulai', 'Seimbang'],
                    ['Sultan', 500_000_000, 'Mulai lebih kecil, tumbuh lebih cepat', 'Menantang'],
                  ] as const).map(([label, amount, description, tag]) => (
                    <button className={`difficulty-option ${difficulty === label ? 'current' : ''}`} key={label}
                      onClick={() => beginGame(label)}>
                      <span className="difficulty-check">{difficulty === label ? '✓' : '○'}</span>
                      <span className="difficulty-info"><b>{label}</b><small>{description}</small></span>
                      <span className="difficulty-money">{money(amount)}<small>{tag}</small></span>
                    </button>
                  ))}
                </div>
                <small className="modal-footnote">Progress tersimpan otomatis di perangkat ini.</small>
              </>}
              {modal === 'settings' && <>
                <p className="eyebrow">PREFERENSI PERMAINAN</p><h2>Pengaturan</h2>{settingControls}
                <button className="button-primary modal-action" onClick={() => setModal(null)}>SIMPAN PENGATURAN</button>
              </>}
              {modal === 'credits' && <>
                <p className="eyebrow">DIBUAT DENGAN SEMANGAT</p><h2>BUS MANAGER INDONESIA</h2>
                <div className="credit-block"><Brand /><p>Ide, desain, dan pengembangan</p><strong>DIMZS STUDIO</strong></div>
                <div className="credit-tech"><span>ENGINE <b>Three.js · React</b></span><span>ASET <b>Geometri prosedural</b></span><span>© 2025 <b>Dimsz Studio</b></span></div>
                <button className="button-secondary modal-action" onClick={() => setModal(null)}>KEMBALI</button>
              </>}
            </section>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="game-screen">
      <div className="game-world">
        <TerminalScene buses={buses} day={day} quality={settings.quality}
          onBusSelect={setSelectedBus} />
      </div>
      <header className="topbar">
        <div className="topbar-brand"><Brand compact /><span className="topbar-divider" /><div><b>{poName}</b><small>POOL UTAMA · LEVEL 1</small></div></div>
        <div className="topbar-stats">
          <div className="balance-chip"><span>◈</span><div><small>KAS PERUSAHAAN</small><b><Currency value={balance} /></b></div></div>
          <div className="stat-chip"><span>▰</span><div><small>ARMADA</small><b>{buses.length} <i>bus</i></b></div></div>
          <div className="stat-chip"><span>♙</span><div><small>SUPIR</small><b>{drivers.length} <i>orang</i></b></div></div>
          <button className="phone-hud" aria-label="Buka smartphone" onClick={openPhone}>▣{unread > 0 && <span>{unread}</span>}</button>
          <button className="icon-button" aria-label="Jeda permainan" onClick={() => setModal('pause')}>Ⅱ</button>
        </div>
      </header>
      <section className="scene-title">
        <div><p className="eyebrow">POOL UTAMA <span>•</span> BANDUNG, JAWA BARAT</p><h1>Terminal <em>Level 1</em></h1></div>
        <div className="scene-controls"><span className="weather-tag">☾ &nbsp; 22° &nbsp; GERIMIS</span><button className="button-glass" onClick={() => setDay((value) => !value)}>{day ? '☀ Siang' : '☾ Malam'}</button><span className="drag-hint">Seret untuk melihat terminal</span></div>
      </section>
      <div className="left-rail">
        <button className="rail-button selected" onClick={() => setPage('Terminal')}><span>⌂</span><small>Pool</small></button>
        <button className="rail-button" onClick={() => setPage('Dealer')}><span>▰</span><small>Dealer</small></button>
        <button className="rail-button" onClick={() => setPage('Agency')}><span>♙</span><small>Agency</small></button>
        <div className="rail-separator" />
        <button className="rail-button" onClick={openPhone}><span>▣</span><small>Smartphone</small></button>
      </div>
      <div className="scene-legend"><span><i className="legend-dot green" /> SIAP OPERASI</span><span><i className="legend-dot amber" /> BAY PARKIR</span></div>
      <div className="quick-stats"><span>◉ &nbsp;{buses.length}/4 BAY TERPAKAI</span><span>♙ &nbsp;{drivers.filter((driver) => driver.busId).length} SUPIR BERTUGAS</span></div>
      <section className="work-panel">
        {page === 'Terminal' && <TerminalPanel poName={poName} buses={buses} drivers={drivers} balance={balance}
          onBuy={() => setPage('Dealer')} onHire={() => setPage('Agency')} />}
        {page === 'Dealer' && <DealerPanel balance={balance} buses={buses} onBuy={buyCatalogBus} onSell={sellBus} />}
        {page === 'Agency' && <AgencyPanel drivers={drivers} buses={buses} onHire={recruitDriver} onAssign={assignDriver} />}
        {page === 'Keuangan' && <FinancePanel poName={poName} balance={balance} buses={buses} drivers={drivers} />}
        {page === 'Phone' && <PhonePreview onOpen={openPhone} />}
      </section>
      <nav className="bottom-nav" aria-label="Navigasi utama">
        {navItems.map((item, index) => (
          <button key={`${item.name}-${index}`} className={`${item.active && item.name === page ? 'active' : ''} ${!item.active ? 'locked' : ''}`}
            onClick={() => selectPage(item)}><span>{item.icon}</span><small>{index === 5 ? 'Trayek' : index === 6 ? 'Bengkel' : index === 7 ? 'Peta' : index === 8 ? 'Karyawan' : index === 9 ? 'Lainnya' : item.name}</small>
            {!item.active && <i>SEGERA</i>}
          </button>
        ))}
      </nav>
      {settings.watermark && <div className="watermark game-watermark">DIMZS STUDIO <span>·</span> {poName}</div>}
      {notification && <button className="notification-banner" onClick={openPhone}><span className="notif-icon">♬</span><span><b>Ting! · {poName}</b><small>{notification}</small></span><i>BUKA HP&nbsp; ↗</i></button>}
      {phoneOpen && (
        <div className="phone-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPhoneOpen(false);
        }}>
          <section className="phone-device" aria-label="Smartphone PO">
            <div className="phone-top"><span>9:41</span><span className="phone-notch" /><span>●●●  ▰</span></div>
            <div className="phone-title"><button onClick={() => setPhoneOpen(false)}>‹</button><div><small>SMARTPHONE PO</small><b>{poName}</b></div><button onClick={() => setPhoneOpen(false)}>×</button></div>
            <div className="phone-tabs">
              {(['Chat Orderan', 'Profil PO'] as const).map((app) => (
                <button key={app} className={phoneApp === app ? 'current' : ''} onClick={() => setPhoneApp(app)}>{app}</button>
              ))}
            </div>
            {phoneApp === 'Chat Orderan' ? (
              <div className="chat-content">
                <div className="chat-contact"><span className="contact-avatar">HB</span><div><b>SMP Harapan Bangsa</b><small>Klien baru · Study Tour</small></div><span className="online-dot" /></div>
                <div className="chat-date">HARI INI · 09.42</div>
                <div className="chat-bubble">Selamat pagi, kami mencari bus untuk study tour siswa kelas 11 ke Taman Mini Indonesia Indah. Apakah PO Anda tersedia?</div>
                <div className="order-card">
                  <div className="order-card-head"><span>DETAIL ORDERAN</span><b>BARU</b></div>
                  <div className="order-route"><span>BDG</span><i>─────➜</i><span>JKT</span></div>
                  <b>Study Tour Sekolah</b>
                  <div className="order-details"><span>🚌 2 Big Bus · 90 penumpang</span><span>◷ 14 Jun · 06.00 · 1 hari</span><span>⌖ Bandung → TMII, Jakarta</span></div>
                  <div className="order-payment"><span>Total penawaran</span><b>{money(orderPrice)}</b><small>DP 40% · penalti batal 15%</small></div>
                </div>
                {orderStatus === 'new' ? <>
                  <label className="negotiate"><span>Nego harga <b>{money(orderPrice)}</b></span><input type="range" min="7500000" max="12000000" step="100000" value={orderPrice} onChange={(event) => setOrderPrice(Number(event.target.value))} /></label>
                  <div className="order-actions"><button onClick={() => respondOrder(false)}>TOLAK</button><button onClick={() => respondOrder(true)}>TERIMA ORDER</button></div>
                </> : <div className={`order-result ${orderStatus}`}>{orderStatus === 'accepted' ? '✓ Order diterima. Kami akan konfirmasi jadwal.' : 'Order ditolak.'}</div>}
                <div className="chat-footnote">Order demo Fase 1 · status tersimpan selama sesi</div>
              </div>
            ) : (
              <div className="profile-content">
                <div className="profile-avatar">D<span>✓</span></div><h3>{poName}</h3><p>Perusahaan Otobus · Bandung, Jawa Barat</p>
                <div className="profile-rating">★ <b>4.8</b><span>Rating PO</span></div>
                <div className="profile-stat-grid"><div><b>{buses.length}</b><small>Armada</small></div><div><b>{drivers.length}</b><small>Sopir</small></div><div><b>{money(balance)}</b><small>Kas</small></div></div>
                <div className="profile-info"><span>Wilayah operasi</span><b>Jawa Barat</b><span>Terminal utama</span><b>Pool Level 1</b><span>Izin trayek</span><b>Belum tersedia</b><span>SIM B1 Umum & KIR</span><b>Kelola armada di Dealer</b></div>
                <button className="emergency-button" onClick={() => setNotification('Bantuan darurat akan tersedia di fase berikutnya')}>☏ &nbsp; PANGGIL BANTUAN DARURAT</button>
              </div>
            )}
            <div className="phone-bottom"><button onClick={() => setPhoneApp('Chat Orderan')}>⌂<small>Beranda</small></button><button onClick={() => setPhoneApp('Chat Orderan')}>▣<small>Pesan</small></button><button onClick={() => setPhoneApp('Profil PO')}>◉<small>Profil PO</small></button><button onClick={() => { setPhoneOpen(false); setModal('settings'); }}>⚙<small>Settings</small></button></div>
            <div className="phone-home-indicator" />
          </section>
          <button className="phone-outside-close" onClick={() => setPhoneOpen(false)}>TUTUP SMARTPHONE &nbsp; ×</button>
        </div>
      )}
      {selectedBus && <div className="bus-inspector"><button onClick={() => setSelectedBus(null)}>×</button><small>DETAIL ARMADA</small><b>{selectedBus.name}</b><span>{selectedBus.kind} · {selectedBus.capacity} kursi</span><span>{selectedBus.status}</span><button className="inspect-action" onClick={() => { setPage('Dealer'); setSelectedBus(null); }}>KELOLA ARMADA ↗</button></div>}
      {modal === 'pause' && <div className="modal-backdrop"><section className="modal-card pause-card"><Brand /><p className="eyebrow">PERMAINAN DIJEDA</p><h2>Istirahat sebentar?</h2><p className="muted">Progress kamu tersimpan otomatis.</p><button className="button-primary modal-action" onClick={() => setModal(null)}>LANJUTKAN BERMAIN</button><button className="button-secondary modal-action" onClick={() => { setModal(null); setScreen('lobby'); }}>KEMBALI KE LOBBY</button><small>DIMZS STUDIO · © 2025</small></section></div>}
      <div className="brand-footer">developed by <b>DIMZS STUDIO</b> <span>·</span> v1.0.0</div>
      <RotatePrompt />
      <span className="sr-only" aria-live="polite">{notification}</span>
      <span className="sr-only">Kapasitas armada: {orderTotal} kursi</span>
    </main>
  );
}

function TerminalPanel({ poName, buses, drivers, balance, onBuy, onHire }: {
  poName: string; buses: Bus[]; drivers: Driver[]; balance: number; onBuy: () => void; onHire: () => void;
}) {
  return (
    <div className="terminal-panel panel-card">
      <div className="panel-heading"><div><p className="eyebrow">SELAMAT DATANG DI POOL</p><h2>{poName}</h2><p className="muted">Pondasi bisnis transportasimu dimulai dari sini.</p></div><span className="level-badge">LEVEL 01 <small>POOL KECIL</small></span></div>
      {buses.length === 0 ? <div className="empty-fleet">
        <span className="empty-icon">▰</span><div><b>Armada pertamamu menunggu</b><small>Belum ada bus yang terparkir di pool. Beli bus dan cari sopir untuk mulai beroperasi.</small></div>
      </div> : <div className="fleet-summary"><span className="fleet-mini-icon">▰</span><div><b>{buses.length} bus siap dikelola</b><small>Livery aktif · {buses[0].name} · {buses.reduce((sum, bus) => sum + bus.capacity, 0)} kursi total</small></div><span className="status-pill">● POOL</span></div>}
      <div className="setup-progress"><div className="setup-title"><b>LANGKAH PERTAMA</b><span>{(buses.length > 0 ? 1 : 0) + (drivers.length > 0 ? 1 : 0)}/2 SELESAI</span></div><div className="setup-bar"><i style={{ width: `${(buses.length > 0 ? 50 : 0) + (drivers.length > 0 ? 50 : 0)}%` }} /></div></div>
      <div className="terminal-actions">
        <button className="setup-action" onClick={onBuy}><span className="setup-icon amber">▰</span><span><b>Beli bus pertamamu</b><small>4 kelas bus tersedia di dealer</small></span><i>↗</i></button>
        <button className="setup-action" onClick={onHire}><span className="setup-icon mint">♙</span><span><b>Rekrut seorang sopir</b><small>Temukan pengemudi untuk armadamu</small></span><i>↗</i></button>
      </div>
      <div className="pool-foot"><span>⌂ &nbsp;TERMINAL MILIK PO</span><span>KAS TERSEDIA &nbsp;<b><Currency value={balance} /></b></span></div>
    </div>
  );
}

function DealerPanel({ balance, buses, onBuy, onSell }: {
  balance: number; buses: Bus[]; onBuy: (item: (typeof busCatalog)[number], financed: boolean) => void; onSell: (id: string) => void;
}) {
  return (
    <div className="panel-card">
      <div className="panel-heading"><div><p className="eyebrow">DEALER RESMI · ARMADA BARU</p><h2>Pilih bus untuk PO-mu</h2><p className="muted">Beli tunai atau mulai dengan uang muka 20%.</p></div><span className="balance-label">SALDO <b><Currency value={balance} /></b></span></div>
      <div className="dealer-grid">
        {busCatalog.map((item, index) => (
          <article className="dealer-card" key={item.kind}>
            <div className="dealer-art" style={{ '--bus-color': item.color } as CSSProperties}><span className="dealer-index">0{index + 1}</span><div className={`bus-art bus-art-${index}`}><i /><i /><i /></div><span className="art-category">{item.className.split(' • ')[0].toUpperCase()}</span></div>
            <div className="dealer-info"><span className="dealer-class">{item.className}</span><h3>{item.name}</h3><p>◉ &nbsp;{item.capacity} kursi penumpang</p>
              <div className="dealer-price"><small>HARGA OTR</small><b><Currency value={item.price} /></b><span>Cicilan mulai <Currency value={item.installment} />/bln</span></div>
              <div className="dealer-buttons"><button className="button-primary" onClick={() => onBuy(item, false)}>BELI TUNAI</button><button className="button-secondary" onClick={() => onBuy(item, true)}>KREDIT · DP <Currency value={Math.round(item.price * 0.2)} /></button></div>
            </div>
          </article>
        ))}
      </div>
      {buses.length > 0 && <div className="owned-buses"><div className="subheading"><b>ARMADA MILIKMU</b><small>Bus hadir secara fisik di bay terminal</small></div>{buses.map((bus) => <div className="owned-bus" key={bus.id}><span className="owned-bus-color" style={{ background: bus.color }} /><div><b>{bus.kind}</b><small>{bus.name} · {bus.capacity} kursi · {bus.status}</small></div><button onClick={() => onSell(bus.id)}>JUAL · <Currency value={Math.round(bus.price * 0.7)} /></button></div>)}</div>}
    </div>
  );
}

function AgencyPanel({ drivers, buses, onHire, onAssign }: {
  drivers: Driver[]; buses: Bus[]; onHire: (contract: Contract) => void; onAssign: (driverId: string, busId: string) => void;
}) {
  return (
    <div className="panel-card">
      <div className="panel-heading"><div><p className="eyebrow">AGENCY PENGEMUDI</p><h2>Bangun tim andalanmu</h2><p className="muted">Pilih kontrak yang sesuai dengan rencana operasional PO.</p></div><span className="level-badge">SDM <small>{drivers.length} SOPIR</small></span></div>
      <div className="recruit-options">{(['Harian', 'Kontrak 1 bulan', 'Permanen'] as Contract[]).map((contract, index) => <button key={contract} onClick={() => onHire(contract)}><span className={`recruit-symbol recruit-${index}`}>♙</span><b>{contract}</b><small>{index === 0 ? 'Fleksibel per hari' : index === 1 ? 'Kontrak 30 hari' : 'Karyawan tetap'}</small><i>+ Rekrut</i></button>)}</div>
      <div className="subheading"><b>DAFTAR PENGEMUDI</b><small>{drivers.length} terdaftar</small></div>
      {drivers.length === 0 ? <div className="empty-list">Belum ada sopir. Rekrut pengemudi pertamamu untuk mengoperasikan bus.</div> :
        <div className="driver-list">{drivers.map((driver) => <article className="driver-card" key={driver.id}><span className="driver-avatar">{driver.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div className="driver-main"><b>{driver.name}</b><small>{driver.experience} tahun pengalaman · {driver.contract}</small><span className="driver-rating">★ {driver.rating.toFixed(1)} <i>·</i> {money(driver.salary)}/hari</span></div><label className="assign-label">TUGASKAN KE BUS<select value={driver.busId ?? ''} onChange={(event) => onAssign(driver.id, event.target.value)}><option value="">Belum ditugaskan</option>{buses.map((bus) => <option value={bus.id} key={bus.id}>{bus.kind} · {bus.name}</option>)}</select></label></article>)}</div>}
      <div className="agency-tip">✦ &nbsp; Sopir dengan pengalaman dan rating lebih tinggi membantu menjaga reputasi PO.</div>
    </div>
  );
}

function FinancePanel({ poName, balance, buses, drivers }: { poName: string; balance: number; buses: Bus[]; drivers: Driver[] }) {
  return <div className="panel-card finance-panel"><div className="panel-heading"><div><p className="eyebrow">RINGKASAN USAHA</p><h2>Keuangan {poName}</h2><p className="muted">Catatan kas dasar perusahaan.</p></div></div><div className="finance-balance"><small>KAS SAAT INI</small><b><Currency value={balance} /></b></div><div className="finance-cards"><div><small>ARMADA</small><b>{buses.length} bus</b><span>{buses.filter((bus) => bus.status === 'Cicilan aktif').length} cicilan aktif</span></div><div><small>BIAYA GAJI ESTIMASI / HARI</small><b><Currency value={drivers.reduce((sum, driver) => sum + driver.salary, 0)} /></b><span>{drivers.length} pengemudi terdaftar</span></div><div><small>PENDAPATAN OPERASIONAL</small><b>Belum ada</b><span>Buka trayek di fase berikutnya</span></div></div><div className="agency-tip">Laporan laba-rugi lengkap dan aktivitas trayek tersedia di fase berikutnya.</div></div>;
}

function PhonePreview({ onOpen }: { onOpen: () => void }) {
  return <div className="phone-preview"><span className="preview-icon">▣</span><h2>Smartphone PO</h2><p>Orderan dan profil perusahaanmu ada di satu tempat.</p><button className="button-primary" onClick={onOpen}>BUKA SMARTPHONE &nbsp; ↗</button></div>;
}

export default App;
