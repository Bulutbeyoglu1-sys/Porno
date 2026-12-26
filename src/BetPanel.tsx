import React, { useState, useEffect } from 'react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const IBAN_NO = import.meta.env.VITE_IBAN || 'TR83 0082 9000 0949 1561 2970 78';
const HESAP_SAHIBI = import.meta.env.VITE_HESAP_SAHIBI || 'Bulut Beyoğlu';

export default function CpmPanel() {
  const [acik, setAcik] = useState(true);
  const [kullanici, setKullanici] = useState<any>(null);
  const [kAdi, setKAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [mesaj, setMesaj] = useState('');

  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  };

  useEffect(() => {
    const kayitli = localStorage.getItem('cpm_user');
    if (kayitli) bakiyeYenile(kayitli);
  }, []);

  const bakiyeYenile = async (isim: string) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/kullanicilar?kullanici_adi=eq.${isim}`, { headers });
      const data = await res.json();
      if (data && data.length > 0) {
        setKullanici(data[0]);
        localStorage.setItem('cpm_user', isim);
      }
    } catch (e) {}
  };

  const girisVeyaKayit = async () => {
    if (!kAdi || !sifre) return setMesaj('Kullanıcı adı ve şifre girin.');
    setMesaj('Kontrol ediliyor...');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/kullanicilar?kullanici_adi=eq.${kAdi}`, { headers });
    const data = await res.json();

    if (data && data.length > 0) {
      if (data[0].sifre === sifre) {
        setKullanici(data[0]);
        localStorage.setItem('cpm_user', kAdi);
        setMesaj('');
      } else {
        setMesaj('Şifre hatalı!');
      }
    } else {
      const yeni = await fetch(`${SUPABASE_URL}/rest/v1/kullanicilar`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ kullanici_adi: kAdi, sifre, bakiye: 0 }),
      });
      const yeniData = await yeni.json();
      if (yeniData && yeniData.length > 0) {
        setKullanici(yeniData[0]);
        localStorage.setItem('cpm_user', kAdi);
        setMesaj('');
      }
    }
  };

  if (!acik) {
    return (
      <button
        onClick={() => setAcik(true)}
        style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 99999, background: '#16a34a', color: '#fff', padding: '12px 18px', borderRadius: 12, fontWeight: 'bold', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}
      >
        💳 Bakiye & IBAN ({kullanici ? `${kullanici.bakiye} TL` : 'Giriş'})
      </button>
    );
  }

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, width: 310, zIndex: 99999, background: '#111827', color: '#fff', padding: 16, borderRadius: 16, border: '1px solid #374151', boxShadow: '0 10px 25px rgba(0,0,0,0.6)', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <strong style={{ fontSize: 15 }}>🚗 CPM Bakiye & IBAN</strong>
        <button onClick={() => setAcik(false)} style={{ background: 'transparent', color: '#9ca3af', border: 'none', fontSize: 18 }}>✕</button>
      </div>

      {!kullanici ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input placeholder="Kullanıcı Adı (Örn: Ömer)" value={kAdi} onChange={(e) => setKAdi(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#fff' }} />
          <input type="password" placeholder="Şifre" value={sifre} onChange={(e) => setSifre(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#fff' }} />
          <button onClick={girisVeyaKayit} style={{ background: '#2563eb', color: '#fff', padding: 10, borderRadius: 8, border: 'none', fontWeight: 'bold' }}>Giriş Yap / Kayıt Ol</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ background: '#1f2937', padding: 10, borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>Kullanıcı: {kullanici.kullanici_adi}</div>
              <div style={{ fontSize: 18, fontWeight: 'bold', color: '#4ade80' }}>Bakiye: {kullanici.bakiye} TL</div>
            </div>
            <button onClick={() => bakiyeYenile(kullanici.kullanici_adi)} style={{ background: '#374151', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: 8, fontSize: 12 }}>Yenile</button>
          </div>

          <div style={{ background: '#1f2937', padding: 10, borderRadius: 10, fontSize: 12 }}>
            <div style={{ color: '#fbbf24', fontWeight: 'bold', marginBottom: 4 }}>Bakiye Yükleme IBAN:</div>
            <div>Alıcı: <strong>{HESAP_SAHIBI}</strong></div>
            <div style={{ wordBreak: 'break-all', marginTop: 4, background: '#111827', padding: 6, borderRadius: 6 }}>{IBAN_NO}</div>
          </div>

          <button onClick={() => { localStorage.removeItem('cpm_user'); setKullanici(null); }} style={{ background: 'transparent', color: '#9ca3af', border: 'none', fontSize: 12 }}>Çıkış Yap</button>
        </div>
      )}
      {mesaj && <div style={{ marginTop: 8, fontSize: 12, color: '#fbbf24' }}>{mesaj}</div>}
    </div>
  );
}
