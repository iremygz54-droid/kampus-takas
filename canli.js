/* =========================================================
   Campus Takas · canlı veri katmanı (Supabase)
   index.html'deki ekranları gerçek veritabanına bağlar.
   Kurallar ve kredi hesapları sunucuda (supabase/sema.sql); burada sadece okuma/çağrı var.
   ========================================================= */
const SB_URL = 'https://bxsdistxxcuvgaehrgda.supabase.co';
const SB_KEY = 'sb_publishable_6akZ6n2Y4z3og1aNcyzzvQ_6Ezh5659'; // herkese açık anahtar (tarayıcı için tasarlanmış)
const SB = window.supabase.createClient(SB_URL, SB_KEY);
let BEN = null, BEN_EMAIL = '';

/* ---------- örnek verileri temizle (sadece açılış süslemesi kalır) ---------- */
localStorage.removeItem('kampus-takas-v2');
const DEKOR = Object.assign({}, PI);
P.length = 0; Object.keys(PI).forEach(k => delete PI[k]);
E.length = 0; Object.keys(EI).forEach(k => delete EI[k]);
IHT.length = 0;
delete ITUR.ders;                                   // panoda ders saati yok (1 Ara 2026 kararı)
const kafeI = YERLER.findIndex(y => y.id === 'kafe'); if (kafeI > -1) YERLER.splice(kafeI, 1);
save = () => {};

/* ---------- yardımcılar ---------- */
const BUGUN0 = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const gunFark = iso => { const d = new Date(iso); d.setHours(0,0,0,0); return Math.round((d - BUGUN0()) / 864e5); };
const saatStr = iso => new Date(iso).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'});
const tarihEt = iso => { const f = -gunFark(iso); return f <= 0 ? 'Bugün' : f === 1 ? 'Dün' : f + ' gün önce'; };
const slotTarih = (o, saat) => { const d = new Date(); d.setDate(d.getDate() + o); const [h, m] = saat.split(':'); d.setHours(+h, +m, 0, 0); return d.toISOString(); };
function secilenZaman(d){
  if (!d.tarih || !d.saat) throw new Error('Tarih ve saat seç.');
  const t = new Date(d.tarih + 'T' + d.saat);
  if (isNaN(t)) throw new Error('Geçerli bir tarih ve saat seç.');
  if (t < new Date(Date.now() + 15 * 6e4)) throw new Error('İleri bir tarih ve saat seç.');
  if (t > new Date(Date.now() + 90 * 864e5)) throw new Error('En fazla 3 ay sonrasına plan yapabilirsin.');
  return t;
}
const zamanMetni = t => t.toLocaleDateString('tr-TR', {day:'numeric', month:'long', weekday:'long'}) + ' ' + t.toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'});
const secilenYer = d => (d.yerOzel || '').trim().slice(0, 80) || YERLER.find(y => y.id === d.yer).ad;
const _gunAd = gunAd, _gunKisa = gunKisa;
const gunTarih = o => { const d = new Date(); d.setDate(d.getDate() + o); return d; };
gunAd = o => (o >= 0 && o < 7) ? _gunAd(o) : gunTarih(o).toLocaleDateString('tr-TR', {day:'numeric', month:'long'});
gunKisa = o => (o >= 0 && o < 7) ? _gunKisa(o) : gunTarih(o).toLocaleDateString('tr-TR', {day:'numeric', month:'short'}).toLocaleUpperCase('tr');
const adTahmin = e => e.split('@')[0].split(/[._-]/).filter(x => x && !/^\d+$/.test(x)).map(x => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1)).join(' ') || 'Öğrenci';
const HTUR = {hediye:'Hoş geldin hediyesi', ders_kazanc:'Ders verdin', ders_harcama:'Ders aldın', atolye:'Atölye', iade:'İade', takas:'Takas', askida_bagis:'Askıda Burs', askida_alim:'Askıda Burs'};
const hakAnahtar = () => 'ct-hak-' + new Date().toISOString().slice(0, 10);
const hakOku = () => Math.max(0, GUNLUK_HAK - (+localStorage.getItem(hakAnahtar()) || 0));
function trHata(e){
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/Database error saving new user|edu\.tr/i.test(m)) return 'Sadece .edu.tr uzantılı okul e-postaları kabul edilir.';
  if (/already registered|already exists|User already/i.test(m)) return 'Bu e-posta zaten kayıtlı. Giriş yapmayı dene.';
  if (/Invalid login credentials/i.test(m)) return 'E-posta ya da şifre hatalı.';
  if (/Email not confirmed/i.test(m)) return 'E-postanı henüz doğrulamadın. Gelen kutunu kontrol et.';
  if (/Password should be|weak/i.test(m)) return 'Şifre en az 8 karakter olmalı.';
  if (/rate limit|too many/i.test(m)) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Bağlantı kurulamadı. İnternetini kontrol et.';
  if (/nakit_yok/.test(m)) return 'Nakit para talebi panoya eklenemiyor.';
  if (/duplicate key/i.test(m)) return 'Bu kayıt zaten var.';
  return m;
}

kisi = function(id){
  if (id === 'ben') return {id:'ben', ad:S.ad || '', bolum:S.bolum || '', av:S.av || 'su', sk:S.sk || [], ister:S.ogren || [], onayli:(S.puanlar || []).length >= 5};
  return PI[id] || DEKOR[id] || {id, ad:'Öğrenci', bolum:'', av:'su', sk:[], ister:[], onayli:false, yorumlar:[]};
};
anaK = p => kOf(p && p.sk && p.sk[0] ? p.sk[0].ad : 'Matematik');
const _deste = deste;
deste = mod => _deste(mod).filter(p => (mod === 'ders' || mod === 'takas') ? p.sk.length > 0 : true);

/* ---------- veriyi yükle ---------- */
async function yukle(){
  const uid = BEN;
  const q = await Promise.all([
    SB.from('profiller').select('*'),
    SB.from('yetkinlikler').select('*'),
    SB.from('puanlar').select('bulusma,veren,alan,puan,yorum,etiketler'),
    SB.from('eslesmeler').select('kime,mod,karar'),
    SB.from('bulusmalar').select('*').order('baslangic'),
    SB.from('kredi_hareketleri').select('*').order('zaman'),
    SB.from('mesajlar').select('*').order('zaman'),
    SB.from('atolyeler').select('*').order('baslangic'),
    SB.from('atolye_katilim').select('atolye'),
    SB.from('ihtiyac_panosu').select('*').order('zaman', {ascending:false}),
    SB.from('atolye_doluluk').select('*'),
    SB.rpc('yonetici_mi'),
    SB.rpc('engellenenler'),
  ]);
  const hata = q.find(r => r.error); if (hata) throw hata.error;
  const [pr0, yk, pu, es, bu, kh, me0, at, ak, ih, dl, ym, en] = q.map(r => r.data || []);
  const engel = (en || []).map(x => typeof x === 'string' ? x : (x.engellenenler || Object.values(x)[0]));
  const pr = pr0.filter(x => !engel.includes(x.id));
  const me = me0.filter(m => !engel.includes(m.kimden) && !engel.includes(m.kime));
  const ben = pr.find(x => x.id === uid) || {};

  const pz = {}; pu.forEach(r => (pz[r.alan] = pz[r.alan] || []).push(r));
  const ortp = id => { const l = pz[id] || []; return l.length ? l.reduce((a, r) => a + r.puan, 0) / l.length : 0; };

  P.length = 0; Object.keys(PI).forEach(k => delete PI[k]);
  pr.filter(x => x.id !== uid).forEach(x => {
    const sk = yk.filter(y => y.kullanici === x.id).map(y => ({ad:y.konu, lv:y.seviye, ders:0, puan:0, baslik:y.baslik || null}));
    const l = pz[x.id] || [];
    if (sk[0] && l.length) { sk[0].ders = l.length; sk[0].puan = ortp(x.id); }
    const p = {id:x.id, ad:x.ad, bolum:x.bolum || 'Öğrenci', sinif:x.sinif, av:x.avatar || 'su', onayli:l.length >= 5 && ortp(x.id) >= 4.5, yanit:'',
      bio:x.bio || '', sk, ister:x.ogrenmek || [], calisma:x.calisma_notu || null, proje:x.proje_notu || null,
      yorumlar:l.filter(r => r.yorum || (r.etiketler || []).length).slice(-5).reverse().map(r => ['Bir öğrenci', r.yorum || r.etiketler.join(' · ')])};
    P.push(p); PI[p.id] = p;
  });

  const dersler = bu.map(b => {
    const benOgreten = b.ogreten === uid, diger = benOgreten ? b.ogrenen : b.ogreten;
    let durum = {talep: benOgreten ? 'talep' : 'giden', onaylandi:'yaklasan', tamamlandi:'tamam', reddedildi:'red', iptal:'red'}[b.durum];
    if (b.durum === 'onaylandi' && (benOgreten ? b.ogreten_onay : b.ogrenen_onay)) durum = 'onay';
    const verdigim = pu.find(r => r.bulusma === b.id && r.veren === uid);
    return {id:String(b.id), tip:b.tur, kisi:diger, konu:b.konu, yon:b.tur === 'ders' ? (benOgreten ? 'veren' : 'alan') : 'karsilikli',
      o:gunFark(b.baslangic), saat:saatStr(b.baslangic), iso:b.baslangic, yer:b.yer, sure:+b.sure_saat, durum, puan:verdigim ? verdigim.puan : null};
  });

  const mesaj = {}, okunmamis = {};
  me.forEach(m => { const d = m.kimden === uid ? m.kime : m.kimden; (mesaj[d] = mesaj[d] || []).push({b:m.kimden === uid ? 1 : 0, t:m.metin});
    if (m.kime === uid && !m.okundu) okunmamis[d] = (okunmamis[d] || 0) + 1; });

  E.length = 0; Object.keys(EI).forEach(k => delete EI[k]);
  const katil = ak.map(r => 'a' + r.atolye);
  at.filter(a => a.onayli || a.duzenleyen === uid).forEach(a => {
    const e = {id:'a' + a.id, dbid:a.id, baslik:a.baslik + (a.onayli ? '' : ' (onay bekliyor)'), kat:KAT[a.kategori] ? a.kategori : 'akademik',
      host:a.duzenleyen && a.duzenleyen !== uid ? {kisi:a.duzenleyen} : {sponsor:a.duzenleyen === uid ? 'Sen' : (a.sponsor || 'Campus Takas')},
      o:gunFark(a.baslangic), saat:saatStr(a.baslangic), sure:+a.sure_saat, yer:a.yer, kont:a.kontenjan, dolu:Math.max(0, ((dl.find(x => x.atolye === a.id) || {}).kisi || 0) - (katil.includes('a' + a.id) ? 1 : 0)), ucret:0, sponsor:a.sponsor, acik:a.aciklama || ''};
    E.push(e); EI[e.id] = e;
  });

  IHT.length = 0; const benim = [];
  ih.forEach(r => {
    const i = {id:'h' + r.id, dbid:r.id, tur:ITUR[r.tur] ? r.tur : 'diger', baslik:r.konu, kim:r.kim, not:r.aciklama || '', miktar:+r.saat,
      oncekiGelen:+r.karsilanan, gelen:+r.karsilanan, o:-gunFark(r.zaman), benimMi:r.benim, durum:r.durum, destekci:r.destekci, destekNot:r.destek_notu};
    if (r.benim) benim.push(i); else if (r.durum === 'acik') IHT.push(i);
  });

  const sum = t => kh.filter(h => h.tur === t).reduce((a, h) => a + +h.miktar, 0);
  const benP = pz[uid] || [];
  const gec = {}; es.filter(x => x.karar === 'gec').forEach(x => (gec[x.mod] = gec[x.mod] || []).push(x.kime));
  const bildirim = [];
  dersler.filter(d => d.durum === 'talep').forEach(d => bildirim.push({ic:'users', t:`${ilk(kisi(d.kisi).ad)} senden “${d.konu}” için talep gönderdi`, z:'Bekliyor'}));
  dersler.filter(d => d.durum === 'yaklasan').forEach(d => bildirim.push({ic:'cal', t:`${ilk(kisi(d.kisi).ad)} ile ${d.konu} · ${gunAd(d.o)} ${d.saat}`, z:'Yaklaşan'}));
  Object.keys(okunmamis).forEach(id => bildirim.push({ic:'msg', t:`${ilk(kisi(id).ad)} sana ${okunmamis[id]} mesaj gönderdi`, z:'Okunmadı'}));
  benim.filter(i => i.destekci).forEach(i => bildirim.push({ic:'heart', t:`“${i.baslik}” ihtiyacın için bir destekçi çıktı`, z:'Askıda Burs'}));
  if (!bildirim.length) bildirim.push({ic:'gift', t:'Hoş geldin! 2 saatlik başlangıç kredin hesabında.', z:'Campus Takas'});

  S = {
    onboarded:true, basladi:S.basladi === true, ad:ben.ad || adTahmin(BEN_EMAIL), email:BEN_EMAIL, bolum:ben.bolum || '', sinif:ben.sinif,
    av:ben.avatar || 'su', bio:ben.bio || '', calisma:ben.calisma_notu || '', proje:ben.proje_notu || '',
    sk:yk.filter(y => y.kullanici === uid).map(y => ({ad:y.konu, lv:y.seviye, ders:0, puan:0})),
    ogren:ben.ogrenmek || [], hedef:ben.hedefler || [],
    kredi:kh.reduce((a, h) => a + +h.miktar, 0), verilen:sum('ders_kazanc'), alinan:-sum('ders_harcama'),
    puanlar:benP.map(r => r.puan), plus:false, hak:hakOku(),
    dersler, atolye:katil, hareket:kh.map(h => ({t:h.aciklama || HTUR[h.tur] || h.tur, m:+h.miktar, z:tarihEt(h.zaman)})),
    mesaj, okunmamis, bildirim,
    eslesme:es.filter(x => x.karar === 'baglan').map(x => ({kisi:x.kime, mod:x.mod})), gecilen:gec, kuponlar:[],
    askida:{havuz:0, bagisim:+localStorage.getItem('ct-destek') || 0, aldim:1, benim, destek:{}},
    admin:ym === true, engel,
  };
  if (S.sk.length && S.basladi !== true) S.basladi = true;
}

let tazT;
function tazele(){
  clearTimeout(tazT);
  return new Promise(res => { tazT = setTimeout(async () => {
    try {
      const mi = $('#mi'), val = mi ? mi.value : null, odak = document.activeElement && document.activeElement.id;
      const basladi = S.basladi; await yukle(); S.basladi = basladi;
      koru(render);
      if (val != null && $('#mi')) $('#mi').value = val;
      if (odak && $('#' + odak)) { const el = $('#' + odak); el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); }
    } catch (e) { console.warn(e); }
    res();
  }, 120); });
}

let rtKanal = null;
function baglanRT(){
  if (rtKanal || !BEN) return;
  rtKanal = SB.channel('ct-' + BEN)
    .on('postgres_changes', {event:'INSERT', schema:'public', table:'mesajlar', filter:'kime=eq.' + BEN}, p => {
      const acik = ustV() === 'chat' && UI.stack[UI.stack.length - 1][1] === p.new.kimden;
      if (!acik) toast(`${ilk(kisi(p.new.kimden).ad)}: ${String(p.new.metin).slice(0, 60)}`, 'msg');
      tazele();
    })
    .on('postgres_changes', {event:'*', schema:'public', table:'bulusmalar'}, p => {
      if (p.eventType === 'INSERT' && p.new.ogreten === BEN) toast('Yeni bir talebin var!', 'users');
      tazele();
    })
    .subscribe();
}

async function girisSonrasi(){
  await yukle();
  if (!S.sk.length) {
    S.onboarded = false;
    UI.draft = {email:BEN_EMAIL, ad:S.ad, bolum:S.bolum, av:S.av || AVSEC[0], bio:S.bio, sk:[], ogren:S.ogren || [], hedef:S.hedef && S.hedef.length ? S.hedef : ['ders', 'takas']};
    UI.ob = 3; render('push');
  } else {
    S.basladi = true; UI.tab = 'home'; UI.stack = []; render('fade'); baglanRT();
  }
}

/* ---------- ekran sarmalayıcıları ---------- */
const _vHome = vHome;
vHome = function(){
  let h = _vHome().replace(/<span class="art stack">[\s\S]*?<\/span>(?=<div)/, '');
  const evBos = `<div class="card row" style="gap:14px"><span class="iconbtn" style="width:48px;height:48px;border:0;background:var(--soft);color:var(--primary)">${ic('ticket',22)}</span><div class="grow"><b>Henüz atölye yok</b><div class="xs muted mt4">İlk atölyeyi sen düzenle, katılımcı başına kredi kazan.</div></div><button class="btn btn-primary sm" data-a="push" data-v="ilan">Düzenle</button></div>`;
  const kisiBos = `<div class="card row" style="gap:14px"><span class="iconbtn" style="width:48px;height:48px;border:0;background:var(--soft);color:var(--primary)">${ic('users',22)}</span><div class="grow"><b>Kampüsün yeni katılıyor</b><div class="xs muted mt4">Arkadaşlarını davet et; ne kadar çok kişi, o kadar çok ders.</div></div><button class="btn btn-primary sm" data-a="davet">Davet et</button></div>`;
  let n = 0;
  h = h.replace(/<div class="hscroll"><\/div>/g, () => (n++ === 0 && !E.length) ? evBos : kisiBos);
  return h;
};
evKart = function(e, full){
  const k = KAT[e.kat].k, katil = S.atolye.includes(e.id);
  const host = e.host.kisi ? kisi(e.host.kisi).ad : e.host.sponsor;
  return `<button class="ev ${k}" ${full ? 'style="width:100%"' : ''} data-a="push" data-v="atolye" data-p="${e.id}">
    <div class="cover dots-bg"><span class="pill">${e.sponsor ? `${ic('award',12)} Sponsorlu` : `${ic(KAT[e.kat].ic,12)} ${KAT[e.kat].ad}`}</span><span class="wm">${ic(KAT[e.kat].ic,130,1.4)}</span><span class="date"><span>${gunKisa(e.o)}</span><b>${e.saat}</b></span></div>
    <div class="bd"><h3>${esc(e.baslik)}</h3><div class="xs muted mt4 ell">${esc(host)} · ${esc(e.yer)}</div>
      <div class="row between mt12"><span class="xs muted b">${e.dolu + (katil ? 1 : 0)}/${e.kont} katılımcı</span>${katil ? `<span class="price-pill">${ic('check',12,3)} Katılıyorsun</span>` : `<span class="price-pill free">Ücretsiz</span>`}</div></div>
  </button>`;
};
const _vChat = vChat;
vChat = function(id){
  if ((S.okunmamis || {})[id]) SB.from('mesajlar').update({okundu:true}).eq('kimden', id).eq('kime', BEN).eq('okundu', false).then(() => {});
  return _vChat(id).replace(/<div class="xs muted">[^<]*genelde[^<]*<\/div>/, `<div class="xs muted">${esc(kisi(id).bolum || '')}</div>`);
};
const _profilAlt = profilAlt;
profilAlt = () => _profilAlt()
  .replace('Demoyu baştan başlat', 'Çıkış yap')
  .replace(/(<button data-a="sifirla">[\s\S]*?<\/button>)/, `$1<button data-a="hesap-sil"><i style="background:#FDECEC;color:#C0392B">${ic('x',18)}</i><span class="grow" style="color:#C0392B">Hesabımı sil</span>${ic('right',18)}</button>`)
  + `<p class="xs muted mt8" style="text-align:center">${esc(S.email)}</p>`;
profilSheet = function(){
  sheet(`<h2>Profili düzenle</h2><div class="label">Avatar</div><div class="avpick">${AVSEC.map((x, i) => `<button class="${KS[i % 5]} ${UI.pav === x ? 'on' : ''}" data-a="av-degis" data-v="${x}"><img src="${x}.svg" alt=""></button>`).join('')}</div>
  <div class="label">Adın</div><input class="input" id="ad-yeni" value="${esc(S.ad)}">
  <div class="label">Bölüm</div><input class="input" id="bolum-yeni" value="${esc(S.bolum)}">
  <div class="label">Hakkında</div><textarea class="input" id="bio-yeni">${esc(S.bio)}</textarea>
  <div class="label">Bu hafta neye çalışıyorsun? <span class="muted" style="font-weight:600">(çalışma arkadaşı eşleşmesi)</span></div><input class="input" id="calisma-yeni" value="${esc(S.calisma)}" placeholder="Örn. Fizik I finali">
  <div class="label">Proje ekibi arıyor musun? <span class="muted" style="font-weight:600">(proje eşleşmesi)</span></div><input class="input" id="proje-yeni" value="${esc(S.proje)}" placeholder="Örn. Hackathon için tasarımcı arıyorum">
  <button class="btn btn-primary full mt24" data-a="profil-kaydet">Kaydet</button>`);
};

/* Askıda Burs: sadece eşya/yaşam ihtiyaçları (ders saati ve saat havuzu yok) */
askidaKart = () => `<button class="card mt16 row k-amber" style="width:100%;text-align:left;gap:14px;background:linear-gradient(120deg,var(--amber-s),#fff 70%);border-color:transparent" data-a="push" data-v="askida">
  <span class="iconbtn" style="width:48px;height:48px;border:0;background:var(--amber);color:#fff">${ic('heart',22)}</span>
  <div class="grow"><b>Askıda Burs</b><div class="xs mt4" style="color:var(--amber-i);font-weight:700">${IHT.length ? IHT.length + ' açık ihtiyaç · destek ol ya da ihtiyacını yaz' : 'İhtiyacını yaz, kampüs destek olsun'}</div></div>${ic('right',18)}</button>`;
ihtiyacKart = function(i){
  const t = ITUR[i.tur] || ITUR.diger, tamam = i.durum === 'karsilandi' || gelen(i) >= i.miktar;
  return `<div class="card ${t.k}" style="${i.benimMi ? 'border-color:var(--amber);box-shadow:0 0 0 3px var(--amber-s)' : ''}">
    <div class="row" style="gap:12px"><span class="iconbtn" style="width:44px;height:44px;border:0;background:var(--cs);color:var(--c)">${ic(t.ic,20)}</span>
      <div class="grow"><div class="row" style="gap:6px;flex-wrap:wrap"><b>${esc(i.baslik)}</b>${i.benimMi ? '<span class="tag" style="background:var(--amber);color:#fff">Senin ihtiyacın</span>' : ''}</div><div class="xs muted mt4">${t.ad} · ${i.miktar} ${t.birim} · ${i.benimMi ? 'anonim olarak yayında' : esc(i.kim) + ' · ' + (i.o <= 0 ? 'bugün' : i.o + ' gün önce')}</div></div></div>
    ${i.not ? `<p class="sm ink2 mt12" style="line-height:1.5">“${esc(i.not)}”</p>` : ''}
    ${i.benimMi && i.destekci ? `<div class="mdesc k-green mt12" style="align-items:flex-start">${ic('heart',18)}<div class="grow"><b>Bir destekçi çıktı!</b>${i.destekNot ? `<div class="mt4" style="font-weight:600">“${esc(i.destekNot)}”</div>` : ''}<button class="btn btn-primary sm mt8" data-a="push" data-v="chat" data-p="${i.destekci}">${ic('msg',16)} Destekçiye yaz</button></div></div>` : ''}
    ${i.benimMi && !i.destekci ? `<div class="row mt12 xs b" style="gap:6px;color:var(--amber-i)">${ic('clock',13)} Destekçi bekleniyor</div>` : ''}
    ${!i.benimMi && !tamam ? `<div class="row mt12"><button class="btn sm grow" style="background:var(--amber);color:#fff" data-a="ihtiyac-esya" data-v="${i.id}">${ic('gift',16)} Destek olurum</button></div>` : ''}
  </div>`;
};
vAskida = function(){
  const benim = ask().benim || [];
  return backbar('Askıda Burs') + `
  <section style="border-radius:30px;padding:22px 20px;color:#fff;position:relative;overflow:hidden;background:var(--primary)">
    <span style="position:absolute;right:-30px;top:-20px;opacity:.18">${ic('heart',190,1.4)}</span>
    <div class="xs b" style="letter-spacing:.08em;text-transform:uppercase;opacity:.85;position:relative">Şu an panoda</div>
    <div style="font-family:var(--head);font-weight:var(--head-w);font-size:56px;letter-spacing:-.04em;line-height:1;margin-top:6px;position:relative">${IHT.length} <small style="font-family:var(--body);font-size:16px;font-weight:700;letter-spacing:0">açık ihtiyaç</small></div>
    <p style="margin-top:10px;line-height:1.5;font-size:14.5px;opacity:.95;position:relative">Askıda ekmek gibi: öğrenci ihtiyacını yazar, adı gizli kalır; elinde olan destek olur. Para toplanmaz.</p>
  </section>
  <div class="sec-h"><h2>İhtiyaç panosu</h2><button data-a="ihtiyac-yaz">+ İhtiyacını yaz</button></div>
  <div class="chips scroll" style="margin-bottom:12px"><button class="chip ${!UI.ihtF ? 'on' : ''}" data-a="iht-filtre" data-v="">Tümü</button>${Object.entries(ITUR).map(([k, x]) => `<button class="chip ${UI.ihtF === k ? 'on' : ''}" data-a="iht-filtre" data-v="${k}">${ic(x.ic,15)}${x.ad}</button>`).join('')}</div>
  <div class="list" style="gap:10px">${ihtiyaclar().map(ihtiyacKart).join('') || `<div class="empty"><div class="ill">${ic('heart',40,1.6)}</div><b>Şu an açık ihtiyaç yok</b><p class="mt8">Bir şeye ihtiyacın varsa yaz; kimliğin gizli kalır.</p><button class="btn btn-primary sm mt16" data-a="ihtiyac-yaz">İhtiyacını yaz</button></div>`}</div>
  <button class="card mt12 row" style="width:100%;text-align:left;gap:12px" data-a="burs-yonlendir"><span style="color:var(--green)">${ic('shield',22)}</span><div class="grow sm"><b>Maddi desteğe mi ihtiyacın var?</b><div class="xs muted mt4">Üniversite burs birimi, KYK ve vakıf bursları</div></div>${ic('right',18)}</button>
  <p class="xs muted mt16" style="text-align:center;line-height:1.5">Nakit para talebi panoda yer almaz. Uygunsuz içerik kaldırılır.</p>`;
};
vOdul = () => backbar('Kampüs avantajları') + `
  <div class="empty"><div class="ill">${ic('coffee',40,1.6)}</div><b>Partner mekânlar çok yakında</b><p class="mt8" style="line-height:1.5">Kampüs çevresindeki kafe ve kırtasiyelerle anlaşmalar yapıyoruz. Ders buluşmalarında indirimler burada görünecek.</p></div>
  <div class="card"><div class="row" style="gap:12px;align-items:flex-start"><span style="color:var(--primary)">${ic('building',24)}</span><p class="sm ink2" style="line-height:1.5">Kampüs çevresinde bir işletmen mi var? Öğrencileri mekânına yönlendirelim.</p></div><button class="btn btn-line full mt12 sm" data-a="isletme">İşletme başvurusu</button></div>`;
const _sheet = sheet;
sheet = html => _sheet(String(html).replace(/<button[^>]*data-v="askida"[^>]*>[\s\S]*?Askıdan saat al<\/button>/, ''));

/* ---------- aksiyonlar ---------- */
const CA = {
  hizli: () => { UI.auth = 'kayit'; UI.ob = 1; render('push'); },
  'auth-gonder': async () => {
    const e = $('#email').value.trim().toLocaleLowerCase('tr'), sf = $('#sifre').value, kayit = (UI.auth || 'kayit') === 'kayit'; UI.draft.email = e;
    const hata = t => { $('#err').innerHTML = `<div class="err">${t}</div>`; };
    if (!/^[^\s@]+@[^\s@]+\.edu\.tr$/.test(e)) return hata('Sadece .edu.tr uzantılı okul e-postaları kabul edilir.');
    if (kayit && sf.length < 8) return hata('Şifre en az 8 karakter olmalı.');
    if (!kayit && !sf) return hata('Şifreni yaz.');
    if (kayit && !$('#kvkk').checked) return hata('Devam etmek için koşulları kabul etmelisin.');
    const btn = $('[data-a=auth-gonder]'), eski = btn.textContent; btn.disabled = true; btn.textContent = 'Bekle…';
    try {
      if (kayit) {
        const ad = adTahmin(e);
        const {data, error} = await SB.auth.signUp({email:e, password:sf, options:{data:{ad}}});
        if (error) throw error;
        if (!data.session) { hata('Kayıt alındı. E-postana gelen bağlantıyla hesabını doğrula, sonra giriş yap.'); return; }
        BEN = data.user.id; BEN_EMAIL = e;
        UI.draft = {email:e, ad, av:AVSEC[0], sk:[], ogren:[], hedef:['ders', 'takas']}; UI.ob = 3; render('push');
      } else {
        const {data, error} = await SB.auth.signInWithPassword({email:e, password:sf});
        if (error) throw error;
        BEN = data.user.id; BEN_EMAIL = e; await girisSonrasi(); toast('Tekrar hoş geldin, ' + ilk(S.ad) + '!');
      }
    } catch (err) { hata(trHata(err)); }
    finally { if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = eski; } }
  },
  'sifre-unuttum': () => sheet(`<h2>Şifreni mi unuttun?</h2><p class="ink2 mt12" style="line-height:1.55">Şifre sıfırlama e-postaları, e-posta servisimiz kurulduğunda açılacak. O zamana kadar hesabına giremiyorsan bize ulaş; okul e-postanı doğrulayıp şifreni sıfırlayalım.</p><div class="mdesc mt16">${ic('info',18)}<span>Yeni bir şifre belirlerken en az 8 karakter kullan ve başka sitelerde kullandığın şifreyi seçme.</span></div><button class="btn btn-primary full mt20" data-a="kapat">Anladım</button>`),
  'ob-bitir': async () => {
    const d = UI.draft; if (!d.sk || !d.sk.length) { toast('En az bir yetkinlik seç', 'info'); return; }
    const up = await SB.from('profiller').update({ad:(d.ad || 'Öğrenci').slice(0, 60), bolum:d.bolum || null, avatar:d.av || 'su', bio:d.bio || null, hedefler:d.hedef || [], ogrenmek:d.ogren || []}).eq('id', BEN);
    if (up.error) throw up.error;
    const ins = await SB.from('yetkinlikler').upsert(d.sk.map(s => ({kullanici:BEN, konu:s.ad, kategori:katOf(s.ad), seviye:s.lv})), {onConflict:'kullanici,konu'});
    if (ins.error) throw ins.error;
    await yukle(); S.basladi = false; S.onboarded = true; UI.ob = 6; render('fade');
  },
  basla: () => { S.basladi = true; UI.ob = 0; UI.tab = 'home'; UI.stack = []; UI.draft = {}; render('fade'); baglanRT(); },
  sifirla: async () => {
    if (!confirm('Çıkış yapılsın mı?')) return;
    await SB.auth.signOut(); if (rtKanal) { SB.removeChannel(rtKanal); rtKanal = null; }
    BEN = null; S = {onboarded:false}; UI = {...UI, tab:'home', stack:[], ob:0, draft:{}, ilan:{}}; kapat(); render('fade');
  },
  'hesap-sil': async () => {
    if (!confirm('Hesabın ve tüm verilerin (profil, yetkinlikler, mesajlar, dersler, kredi geçmişi) kalıcı olarak silinecek. Bu işlem geri alınamaz. Emin misin?')) return;
    const {error} = await SB.rpc('hesap_sil'); if (error) throw error;
    await SB.auth.signOut(); BEN = null; S = {onboarded:false}; UI = {...UI, tab:'home', stack:[], ob:0, draft:{}}; kapat(); render('fade'); toast('Hesabın silindi', 'check');
  },
  davet: async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({title:'Campus Takas', text:'Bildiğini öğret, istediğini öğren. Kampüsün zaman bankası:', url}); } catch (_) {} }
    else { await navigator.clipboard.writeText(url); toast('Davet linki kopyalandı', 'share'); }
  },
  'paylas-kart': () => CA.davet(),

  'talep-gonder': async () => {
    const d = UI.draft, p = PI[d.kisi], t = secilenZaman(d), yer = secilenYer(d);
    const {error} = await SB.rpc('ders_talep', {p_ogreten:p.id, p_konu:d.konu, p_baslangic:t.toISOString(), p_sure:d.sure, p_yer:yer});
    if (error) throw error;
    await SB.from('mesajlar').insert({kimden:BEN, kime:p.id, metin:`Merhaba! ${zamanMetni(t)}, ${yer} buluşmasıyla ${d.konu} için ders talebi gönderdim.`});
    await tazele();
    sheet(`<div style="text-align:center;padding:10px 0"><div class="okmark">${ic('send',38,2.2)}</div><h2>Talebin gönderildi</h2><p class="ink2 mt8" style="line-height:1.5">${esc(ilk(p.ad))} onayladığında Planım'da göreceksin. ${fmt(d.sure)} saat kredin emanete alındı.</p><button class="btn btn-primary full mt24" data-a="tab" data-v="plan">Planıma git</button><button class="btn btn-soft full mt8" data-a="kapat">Tamam</button></div>`);
  },
  'b-gonder': async (v) => {
    const d = UI.draft, p = PI[d.kisi], t = secilenZaman(d), yer = secilenYer(d);
    const r = await SB.from('bulusmalar').insert({tur:d.tip, ogreten:p.id, ogrenen:BEN, konu:v, baslangic:t.toISOString(), sure_saat:1, yer});
    if (r.error) throw r.error;
    await SB.from('eslesmeler').upsert({kimden:BEN, kime:p.id, mod:d.tip, karar:'baglan'}, {onConflict:'kimden,kime,mod'});
    await SB.from('mesajlar').insert({kimden:BEN, kime:p.id, metin:`Selam! ${MOD[d.tip].ad} için ${zamanMetni(t)}, ${yer} nasıl?`});
    kapat(); toast(`İsteğin ${ilk(p.ad)}'e gönderildi`, 'send'); await tazele();
  },
  kabul: async (v) => { const {error} = await SB.rpc('bulusma_yanit', {p_id:+v, p_kabul:true}); if (error) throw error;
    const d = S.dersler.find(x => x.id === v); if (d) await SB.from('mesajlar').insert({kimden:BEN, kime:d.kisi, metin:'Kabul ettim, görüşürüz!'});
    toast('Onaylandı'); await tazele(); },
  reddet: async (v) => { const {error} = await SB.rpc('bulusma_yanit', {p_id:+v, p_kabul:false}); if (error) throw error; toast('Talep kapatıldı', 'info'); await tazele(); },
  bitir: async (v) => {
    const {data, error} = await SB.rpc('ders_bitti', {p_id:+v}); if (error) throw error;
    const d = S.dersler.find(x => x.id === v);
    await tazele();
    if (data === 'tamamlandi') { if (d && d.tip === 'ders' && d.yon === 'veren') konfeti(); puanSheet(v); }
    else toast(`Onayladın · ${ilk(kisi(d ? d.kisi : '').ad)} onayı bekleniyor`, 'clock');
  },
  'puan-gonder': async () => {
    const d = S.dersler.find(x => x.id === UI.draft.ders);
    const {error} = await SB.from('puanlar').insert({bulusma:+UI.draft.ders, veren:BEN, alan:d.kisi, puan:UI.draft.puan, etiketler:UI.draft.etiket});
    if (error) throw error; kapat(); toast('Teşekkürler! Değerlendirmen kaydedildi'); await tazele();
  },
  'deste-sifirla': async () => { await SB.from('eslesmeler').delete().eq('kimden', BEN).eq('mod', UI.mod); await tazele(); },

  'atolye-katil': async (v) => {
    const e = EI[v];
    if (S.atolye.includes(v)) { const r = await SB.from('atolye_katilim').delete().eq('atolye', e.dbid).eq('kullanici', BEN); if (r.error) throw r.error; toast('Katılımın iptal edildi', 'info'); }
    else { const r = await SB.from('atolye_katilim').insert({atolye:e.dbid, kullanici:BEN}); if (r.error) throw r.error; konfeti(); toast('Yerin ayrıldı', 'ticket'); }
    await tazele();
  },
  'y-kaydet': async () => {
    const {error} = await SB.from('yetkinlikler').upsert({kullanici:BEN, konu:UI.draft.yeni, kategori:katOf(UI.draft.yeni), seviye:UI.draft.lv}, {onConflict:'kullanici,konu'});
    if (error) throw error; kapat(); toast(`${UI.draft.yeni} yetkinliklerine eklendi`); await tazele();
  },
  'profil-duzenle': () => { UI.pav = S.av; profilSheet(); },
  'av-degis': (v) => { const t = {ad:$('#ad-yeni').value, bolum:$('#bolum-yeni').value, bio:$('#bio-yeni').value, calisma:$('#calisma-yeni').value, proje:$('#proje-yeni').value};
    UI.pav = v; profilSheet(); $('#ad-yeni').value = t.ad; $('#bolum-yeni').value = t.bolum; $('#bio-yeni').value = t.bio; $('#calisma-yeni').value = t.calisma; $('#proje-yeni').value = t.proje; },
  'profil-kaydet': async () => {
    const ad = $('#ad-yeni').value.trim(); if (ad.length < 2) { toast('Adını yaz', 'info'); return; }
    const {error} = await SB.from('profiller').update({ad, bolum:$('#bolum-yeni').value.trim() || null, bio:$('#bio-yeni').value.trim() || null,
      calisma_notu:$('#calisma-yeni').value.trim() || null, proje_notu:$('#proje-yeni').value.trim() || null, avatar:UI.pav || S.av}).eq('id', BEN);
    if (error) throw error; kapat(); toast('Profilin güncellendi'); await tazele();
  },
  'ilan-yayinla': async () => {
    const konu = $('#ilan-konu').value.trim(); if (!konu) { toast('Başlığı yaz', 'info'); $('#ilan-konu').focus(); return; }
    const il = UI.ilan, lv = {'Başlangıç':1, 'Orta':2, 'İleri':3}[il.seviye] || 1, acik = $('#ilan-acik').value.trim();
    if ((il.tur || 'ders') === 'ders') {
      const esles = Object.keys(SK).find(k => konu.toLocaleLowerCase('tr').includes(k.toLocaleLowerCase('tr')));
      const {error} = await SB.from('yetkinlikler').upsert({kullanici:BEN, konu:esles || konu.slice(0, 40), kategori:esles ? katOf(esles) : il.kat, seviye:lv, baslik:konu, aciklama:acik || null, mod:il.mod}, {onConflict:'kullanici,konu'});
      if (error) throw error; toast('İlanın yayında! Talepler Planım\'a düşecek');
    } else {
      const bas = new Date(); bas.setDate(bas.getDate() + 3); bas.setHours(18, 0, 0, 0);
      const {error} = await SB.from('atolyeler').insert({baslik:konu, kategori:il.kat, duzenleyen:BEN, baslangic:bas.toISOString(), sure_saat:1.5, yer:'Kampüs', kontenjan:20, ucret_kredi:0, aciklama:acik || null});
      if (error) throw error; toast('Atölyen onaya gönderildi; yayına alınınca herkes görecek');
    }
    UI.stack = []; UI.tab = 'profil'; await tazele(); render('fade');
  },
  sikayet: async () => {
    const hedef = (UI.stack[UI.stack.length - 1] || [])[1]; if (!PI[hedef]) return;
    const {error} = await SB.from('sikayetler').insert({bildiren:BEN, hedef, neden:'Profil bildirimi'}); if (error) throw error;
    toast('Bildirimin moderasyon ekibine iletildi', 'shield');
  },
  'plus-al': async () => { const {error} = await SB.from('on_kayit').upsert({kullanici:BEN}, {onConflict:'kullanici'}); if (error) throw error; toast('Ön kaydın alındı! Kampüs+ açıldığında haber vereceğiz', 'gem'); },
  isletme: () => toast('Teşekkürler! İşletme başvuruları yakında açılacak', 'building'),

  'ihtiyac-yaz': () => {
    if ((ask().benim || []).some(x => x.durum === 'acik')) { toast('Zaten açık bir ihtiyacın var', 'info'); return; }
    UI.iht = {tur:'giyim', konu:null, baslik:'', miktar:1, not:''}; ihtiyacSheet();
  },
  'iht-gonder': async () => {
    ihtOku(); const d = UI.iht, baslik = (d.baslik || '').trim();
    if (!baslik) { toast('Neye ihtiyacın olduğunu yaz', 'info'); return; }
    if (/(para|nakit|iban|havale|eft|₺|\btl\b)/i.test(baslik + ' ' + d.not)) { toast('Nakit para talebi panoya eklenemiyor; burs birimine yönlendiriyoruz', 'info'); return; }
    const {error} = await SB.from('askida_ihtiyaclar').insert({kullanici:BEN, tur:d.tur, konu:baslik.slice(0, 80), saat:d.miktar, aciklama:(d.not || '').slice(0, 280) || null});
    if (error) throw error; kapat(); toast('İhtiyacın panoya eklendi; adın gizli kalacak', 'heart'); await tazele();
  },
  'ihtiyac-esya': (v) => {
    const i = IHT.find(x => x.id === v); if (!i) return;
    sheet(`<span class="tag" style="background:var(--amber-s);color:var(--amber-i)">${ic('gift',12)} Destek ol</span><h2 class="mt8">${esc(i.baslik)}</h2>${i.not ? `<p class="ink2 mt8" style="line-height:1.5">“${esc(i.not)}”</p>` : ''}
    <div class="label">İhtiyaç sahibine kısa bir not</div><textarea class="input" id="destek-not" placeholder="Örn. M beden montum var, yarın kütüphanede verebilirim."></textarea>
    <div class="mdesc mt12">${ic('shield',18)}<span>Notun ihtiyaç sahibine iletilir; o sana yazana kadar kimliği gizli kalır. Teslimi kampüste, ortak bir alanda yapın.</span></div>
    <button class="btn full mt20" style="background:var(--amber);color:#fff" data-a="ihtiyac-tamam" data-v="${i.id}">Destek oluyorum</button>`);
  },
  'ihtiyac-kupon': (v) => CA['ihtiyac-esya'](v),
  'ihtiyac-tamam': async (v) => {
    const i = IHT.find(x => x.id === v), not = ($('#destek-not') || {}).value || '';
    const {error} = await SB.rpc('ihtiyac_destek', {p_ihtiyac:i.dbid, p_not:not.trim()}); if (error) throw error;
    localStorage.setItem('ct-destek', String((+localStorage.getItem('ct-destek') || 0) + 1));
    kapat(); konfeti(); toast('Teşekkürler! Notun ihtiyaç sahibine iletildi', 'heart'); await tazele();
  },
};
const _act = act;
act = function(a, el){
  const f = CA[a];
  if (f) { Promise.resolve().then(() => f(el.dataset ? el.dataset.v : undefined, el)).catch(e => { console.warn(e); toast(trHata(e), 'info'); }); return; }
  return _act(a, el);
};
const _kaydir = kaydir;
kaydir = function(yon){
  const c = $('#top-card'); if (!c) return;
  if (yon === 'yes' && !S.plus && S.hak <= 0) return _kaydir(yon);
  const id = c.dataset.p, mod = UI.mod;
  SB.from('eslesmeler').upsert({kimden:BEN, kime:id, mod, karar:yon === 'yes' ? 'baglan' : 'gec'}, {onConflict:'kimden,kime,mod'}).then(r => { if (r.error) toast(trHata(r.error), 'info'); });
  if (yon === 'yes') localStorage.setItem(hakAnahtar(), String((+localStorage.getItem(hakAnahtar()) || 0) + 1));
  _kaydir(yon);
};

/* mesaj gönderme (gerçek) */
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-f]'); if (!f) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const id = f.dataset.v, t = $('#mi').value.trim(); if (!t) return;
  $('#mi').value = '';
  (S.mesaj[id] = S.mesaj[id] || []).push({b:1, t}); koru(render); $('#mi').focus();
  const {error} = await SB.from('mesajlar').insert({kimden:BEN, kime:id, metin:t.slice(0, 2000)});
  if (error) toast(trHata(error), 'info');
}, true);


/* ---------- B grubu: yönetim, şikâyet/engelleme, bize yaz, indir, hatırlatma ---------- */
let kurIstemi = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurIstemi = e; });
const iosMu = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
function icsIndir(d){
  const bas = new Date(d.iso), bit = new Date(bas.getTime() + d.sure * 36e5);
  const f = t => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const k = kisi(d.kisi), ad = `${MOD[d.tip] ? MOD[d.tip].kisa : 'Ders'}: ${d.konu} · ${k.ad}`;
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Campus Takas//TR','BEGIN:VEVENT','UID:ct-' + d.id + '@campustakas','DTSTAMP:' + f(new Date()),
    'DTSTART:' + f(bas),'DTEND:' + f(bit),'SUMMARY:' + ad,'LOCATION:' + d.yer,'DESCRIPTION:Campus Takas buluşması',
    'BEGIN:VALARM','TRIGGER:-PT1H','ACTION:DISPLAY','DESCRIPTION:' + ad,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar'})); a.download = 'campus-takas-ders.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const _dersKart = dersKart;
dersKart = d => {
  let h = _dersKart(d);
  if (['yaklasan', 'onay'].includes(d.durum) && d.iso) h = h.replace(/<\/div>\s*$/, `<button class="row mt12 xs b" style="gap:6px;color:var(--accent-ink)" data-a="takvim" data-v="${d.id}">${ic('cal',14)} Takvime ekle (1 saat önce hatırlatır)</button></div>`);
  return h;
};
const _vHome2 = vHome;
vHome = function(){
  const h = _vHome2();
  const yakin = (S.dersler || []).filter(d => ['yaklasan', 'onay'].includes(d.durum) && d.iso && new Date(d.iso) - Date.now() < 48 * 36e5 && new Date(d.iso) > Date.now() - 2 * 36e5)
    .sort((a, b) => new Date(a.iso) - new Date(b.iso))[0];
  if (!yakin) return h;
  const k = kisi(yakin.kisi);
  const kart = `<div class="card mt16 row" style="gap:12px;border-color:var(--accent);background:var(--accent-soft)"><span class="iconbtn" style="width:44px;height:44px;border:0;background:var(--accent);color:#fff">${ic('bell',20)}</span>
    <div class="grow"><b class="sm">Hatırlatma: ${gunAd(yakin.o)} ${yakin.saat}</b><div class="xs ink2 mt4">${esc(yakin.konu)} · ${esc(k.ad)} · ${esc(yakin.yer)}</div></div>
    <button class="btn btn-primary sm" data-a="takvim" data-v="${yakin.id}">${ic('cal',15)}</button></div>`;
  return h.replace(/(<\/button>\s*)(?=\s*<div class="card mt16"|\s*<div class="sec-h")/, `$1${kart}`);
};
const _vKisi = vKisi;
vKisi = function(id){
  let h = _vKisi(id);
  if (id !== 'ben') h = h.replace('data-a="sikayet" aria-label="Bildir"', `data-a="bildir-menu" data-v="${id}" aria-label="Bildir veya engelle"`);
  return h;
};
const _profilAlt2 = profilAlt;
profilAlt = () => _profilAlt2().replace('<div class="menu mt20">', `<div class="menu mt20">
    ${S.admin ? `<button class="k-coral" data-a="push" data-v="yonetim"><i>${ic('shield',18)}</i><span class="grow">Yönetim paneli</span>${ic('right',18)}</button>` : ''}
    <button class="k-blue" data-a="bize-yaz"><i>${ic('msg',18)}</i><span class="grow">Bize yaz · öneri ve sorun bildir</span>${ic('right',18)}</button>
    <button data-a="link" data-v="kvkk.html"><i>${ic('lock',18)}</i><span class="grow">KVKK ve kullanım koşulları</span>${ic('right',18)}</button>`)
  .replace('Uygulamayı ana ekrana ekle', 'Uygulamayı indir');
const _ihtiyacKart = ihtiyacKart;
ihtiyacKart = i => S.admin && !i.benimMi ? _ihtiyacKart(i).replace(/<\/div>\s*$/, `<button class="row mt12 xs b" style="gap:6px;color:#C0392B" data-a="iht-kaldir" data-v="${i.id}">${ic('x',13)} Yönetici: panodan kaldır</button></div>`) : _ihtiyacKart(i);

let YON = null;
function vYonetim(){
  if (!S.admin) return backbar('Yönetim') + '<p class="muted">Bu sayfa sadece yöneticilere açık.</p>';
  if (!YON) { SB.rpc('yonetim_ozet').then(r => { if (r.error) toast(trHata(r.error), 'info'); YON = r.data || {}; koru(render); }); return backbar('Yönetim paneli') + '<p class="muted">Yükleniyor…</p>'; }
  const y = YON, t = (n, a) => `<div class="pcell" style="padding:14px"><b style="font-family:var(--head);font-size:26px;margin:0">${n}</b><div class="xs muted mt4">${a}</div></div>`;
  const tarih = z => new Date(z).toLocaleString('tr-TR', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
  return backbar('Yönetim paneli') + `
  <div class="ppl" style="grid-template-columns:repeat(2,1fr)">${t(y.kullanici, 'kullanıcı')}${t(y.yetkinlik, 'yetkinlik')}${t(y.ders_tamam + '/' + y.bulusma, 'tamamlanan / tüm buluşma')}${t(y.mesaj, 'mesaj')}${t(y.ihtiyac_acik + ' · ' + y.ihtiyac_karsilanan, 'açık · karşılanan ihtiyaç')}${t(y.on_kayit, 'Kampüs+ ön kaydı')}</div>
  <div class="sec-h"><h2>Onay bekleyen atölyeler</h2><span class="muted sm">${y.atolyeler.length}</span></div>
  <div class="list" style="gap:8px">${y.atolyeler.map(a => `<div class="card"><b>${esc(a.baslik)}</b><div class="xs muted mt4">${esc(a.kim || '?')} · ${esc(KAT[a.kategori] ? KAT[a.kategori].ad : a.kategori)} · ${tarih(a.zaman)}</div>${a.aciklama ? `<p class="sm ink2 mt8">${esc(a.aciklama)}</p>` : ''}<div class="row mt12"><button class="btn btn-line sm grow" data-a="atolye-karar" data-v="${a.id}|0">Reddet</button><button class="btn btn-primary sm grow" data-a="atolye-karar" data-v="${a.id}|1">Onayla</button></div></div>`).join('') || '<p class="muted sm">Bekleyen atölye yok.</p>'}</div>
  <div class="sec-h"><h2>Şikâyetler</h2><span class="muted sm">${y.sikayetler.length}</span></div>
  <div class="list" style="gap:8px">${y.sikayetler.map(k => `<div class="card"><b class="sm">${esc(k.hedef || 'Silinmiş hesap')}</b> <span class="xs muted">· bildiren: ${esc(k.bildiren || '?')} · ${tarih(k.zaman)}</span><p class="sm ink2 mt8">${esc(k.neden)}</p><div class="row mt12">${k.hedef_id && PI[k.hedef_id] ? `<button class="btn btn-line sm grow" data-a="push" data-v="kisi" data-p="${k.hedef_id}">Profile bak</button>` : ''}<button class="btn btn-soft sm grow" data-a="sikayet-kapat" data-v="${k.id}">Kapat</button></div></div>`).join('') || '<p class="muted sm">Şikâyet yok.</p>'}</div>
  <div class="sec-h"><h2>Geri bildirimler</h2><span class="muted sm">${y.geri_bildirim.length}</span></div>
  <div class="card" style="padding:4px 16px">${y.geri_bildirim.map(g => `<div class="review"><div class="row between"><b class="sm">${esc(g.kim || 'Anonim')}</b><span class="xs muted">${tarih(g.zaman)}</span></div><p class="sm ink2 mt4" style="line-height:1.5">${esc(g.metin)}</p></div>`).join('') || '<p class="muted sm" style="padding:12px 0">Henüz geri bildirim yok.</p>'}</div>
  <button class="btn btn-line full mt16" data-a="yonetim-yenile">${ic('refresh',16)} Yenile</button>`;
}

Object.assign(CA, {
  takvim: v => { const d = S.dersler.find(x => x.id === v); if (d) { icsIndir(d); toast('Takvim dosyası indirildi; aç ve takvimine ekle', 'cal'); } },
  kur: async () => {
    if (matchMedia('(display-mode: standalone)').matches) { toast('Uygulama zaten yüklü', 'check'); return; }
    if (kurIstemi) { kurIstemi.prompt(); const r = await kurIstemi.userChoice; kurIstemi = null; if (r.outcome === 'accepted') toast('Campus Takas ana ekranına eklendi', 'check'); return; }
    sheet(`<h2>Uygulamayı indir</h2><p class="ink2 mt8" style="line-height:1.55">Campus Takas mağazaya gerek kalmadan telefonuna uygulama olarak eklenir; ikonuyla ana ekranda durur, tam ekran açılır.</p>
      <div class="list mt16" style="gap:8px">
      <div class="skill k-blue" style="align-items:flex-start;${iosMu() ? 'border-color:var(--accent)' : ''}"><span class="si">${ic('share',20)}</span><div><b class="sm">iPhone (Safari)</b><p class="sm ink2 mt4" style="line-height:1.5">1. Alttaki <b>Paylaş</b> düğmesine dokun<br>2. <b>Ana Ekrana Ekle</b>'yi seç<br>3. <b>Ekle</b>'ye dokun</p></div></div>
      <div class="skill k-blue" style="align-items:flex-start"><span class="si">${ic('zap',20)}</span><div><b class="sm">Android (Chrome)</b><p class="sm ink2 mt4" style="line-height:1.5">Sağ üstteki <b>⋮</b> menüsünden <b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>'ye dokun.</p></div></div>
      <div class="skill k-blue" style="align-items:flex-start"><span class="si">${ic('code',20)}</span><div><b class="sm">Bilgisayar (Chrome / Edge)</b><p class="sm ink2 mt4" style="line-height:1.5">Adres çubuğunun sağındaki <b>yükle</b> simgesine tıkla.</p></div></div></div>
      <button class="btn btn-primary full mt20" data-a="kapat">Anladım</button>`);
  },
  'bildir-menu': v => sheet(`<h2>${esc(kisi(v).ad)}</h2><p class="ink2 mt8">Bu kişiyle ilgili bir sorun mu var?</p>
    <div class="label">Şikâyet nedeni</div>
    <div class="list" style="gap:8px">${['Uygunsuz mesaj ya da davranış','Sahte profil','Ders gerçekleşmedi ama onay istedi','Taciz ya da rahatsız etme','Diğer'].map(n => `<button class="goal ${UI.sikNeden === n ? 'on' : ''}" data-a="sik-neden" data-v="${esc(n)}" data-p="${v}"><i>${ic('flag',18)}</i><div class="grow sm b">${n}</div><span class="ck">${ic('check',14,3)}</span></button>`).join('')}</div>
    <textarea class="input mt12" id="sik-not" placeholder="İstersen kısa bir açıklama ekle"></textarea>
    <button class="btn btn-primary full mt16" data-a="sikayet-gonder" data-v="${v}" ${UI.sikNeden ? '' : 'disabled'}>Şikâyeti gönder</button>
    <button class="btn full mt8" style="background:#FDECEC;color:#C0392B" data-a="engelle" data-v="${v}">${ic('x',16)} Engelle</button>
    <p class="xs muted mt12" style="text-align:center;line-height:1.5">Engellediğin kişi seni göremez, sana mesaj ya da istek gönderemez. Şikâyetler gizli incelenir.</p>`),
  'sik-neden': (v, el) => { UI.sikNeden = v; CA['bildir-menu'](el.dataset.p); },
  'sikayet-gonder': async v => {
    const not = ($('#sik-not') || {}).value || '';
    const {error} = await SB.from('sikayetler').insert({bildiren:BEN, hedef:v, neden:(UI.sikNeden + (not.trim() ? ': ' + not.trim() : '')).slice(0, 500)});
    if (error) throw error; UI.sikNeden = null; kapat(); toast('Şikâyetin iletildi; gizli olarak incelenecek', 'shield');
  },
  engelle: async v => {
    if (!confirm(`${kisi(v).ad} engellensin mi? Birbirinizi göremeyecek ve mesajlaşamayacaksınız.`)) return;
    const {error} = await SB.from('engeller').insert({engelleyen:BEN, engellenen:v}); if (error) throw error;
    kapat(); UI.stack = []; UI.tab = 'home'; toast('Engellendi', 'shield'); await tazele(); render('fade');
  },
  'bize-yaz': () => sheet(`<h2>Bize yaz</h2><p class="ink2 mt8" style="line-height:1.5">Öneri, hata ya da hesabınla ilgili bir sorun… Ekibimiz okuyup dönüş yapar.</p>
    <textarea class="input mt16" id="gb-metin" style="height:140px" placeholder="Mesajın"></textarea>
    <button class="btn btn-primary full mt16" data-a="gb-gonder">Gönder</button>`),
  'gb-gonder': async () => {
    const m = ($('#gb-metin').value || '').trim(); if (!m) { toast('Bir şey yaz', 'info'); return; }
    const {error} = await SB.from('geri_bildirim').insert({kullanici:BEN, metin:m.slice(0, 2000)}); if (error) throw error;
    kapat(); toast('Teşekkürler! Mesajın ekibe ulaştı', 'check');
  },
  'yonetim-yenile': () => { YON = null; render(); },
  'atolye-karar': async v => { const [id, o] = v.split('|'); const {error} = await SB.rpc('atolye_karar', {p_id:+id, p_onay:o === '1'}); if (error) throw error; toast(o === '1' ? 'Atölye yayında' : 'Atölye reddedildi'); YON = null; await tazele(); },
  'sikayet-kapat': async v => { const {error} = await SB.rpc('sikayet_kapat', {p_id:+v}); if (error) throw error; YON = null; koru(render); },
  'iht-kaldir': async v => { if (!confirm('Bu ihtiyaç panodan kaldırılsın mı?')) return; const i = IHT.find(x => x.id === v); const {error} = await SB.rpc('ihtiyac_kaldir', {p_id:i.dbid}); if (error) throw error; toast('Kaldırıldı'); await tazele(); },
});
CA.metin = v => { window.open(v === 'kvkk' ? 'kvkk.html' : 'kosullar.html', '_blank', 'noopener'); };


/* ---------- v4 tasarım: ana sayfa ve karşılama ---------- */
IC.spark = IC.swap;   // 'sihirli yıldız' yerine takas oku
vHome = function(){
  const kul = kullanilabilir(), em = emanet();
  const tarih = new Date().toLocaleDateString('tr-TR', {weekday:'long', day:'numeric', month:'long'});
  const talep = gelenTalep();
  const yak = S.dersler.filter(d => ['yaklasan', 'onay', 'giden'].includes(d.durum)).sort((a, b) => new Date(a.iso) - new Date(b.iso));
  const yakin = yak.find(d => ['yaklasan', 'onay'].includes(d.durum) && d.iso && new Date(d.iso) - Date.now() < 48 * 36e5 && new Date(d.iso) > Date.now() - 2 * 36e5);
  const oneri = deste('ders').slice(0, 5);
  const okun = okunmamisSay(), bild = (S.bildirim || []).some(b => b.z !== 'Campus Takas');
  const ay = o => gunTarih(o).toLocaleDateString('tr-TR', {month:'short'}).replace('.', '');
  const modSatir = k => { const m = MOD[k]; return `<button class="satir" data-a="mod-git" data-v="${k}"><span class="s-ic ${k === 'ders' ? 'vurgu' : ''}">${ic(m.ic, 18)}</span><span class="grow"><b>${m.ad}</b><span class="a">${m.alt}</span></span><span class="s-ok">${ic('right', 16)}</span></button>`; };
  return `
  <div class="h-ust"><div><div class="h-tarih">${tarih}</div><h1 class="h-baslik">Merhaba, ${esc(ilk(S.ad))}</h1></div>
    <div class="row" style="gap:8px"><button class="iconbtn" data-a="push" data-v="mesajlar" aria-label="Mesajlar">${ic('msg', 19)}${okun ? '<span class="badge"></span>' : ''}</button><button class="iconbtn" data-a="push" data-v="bildirim" aria-label="Bildirimler">${ic('bell', 19)}${bild ? '<span class="badge"></span>' : ''}</button></div></div>
  <div class="h-izgara">
    <div class="h-yan">
      <section class="cuz">
        <div class="cuz-ust"><span>Zaman bakiyen</span><button data-a="push" data-v="cuzdan">Hareketler</button></div>
        <div class="cuz-rakam"><span id="bakiye">${fmt(kul)}</span><small>saat</small></div>
        <div class="cuz-alt">${em ? fmt(em) + ' saat emanette · ders onaylanınca aktarılır' : '1 saat ders = 1 saat kredi'}</div>
        <div class="cuz-stat"><div><b>${fmt(S.verilen)}</b><span>saat verdin</span></div><div><b>${fmt(S.alinan)}</b><span>saat aldın</span></div><div><b>${S.eslesme.length}</b><span>bağlantı</span></div></div>
        <div class="row"><button class="btn btn-primary sm grow" data-a="mod-git" data-v="ders">Ders bul</button><button class="btn btn-line sm grow" data-a="push" data-v="ilan">Ders ver</button></div>
      </section>
    </div>
    <div class="h-ana">
      ${talep.map(d => `<div class="not-kart">${avatar(d.kisi, 40)}<div class="grow"><b class="sm" style="font-weight:600">${esc(ilk(kisi(d.kisi).ad))} senden “${esc(d.konu.split(' · ')[0])}” için talep gönderdi</b><div class="xs muted mt4">${gunAd(d.o)} ${d.saat} · ${esc(d.yer)}${d.tip === 'ders' ? ' · +' + fmt(d.sure) + ' saat' : ''}</div><div class="row mt12"><button class="btn btn-line sm" data-a="reddet" data-v="${d.id}">Reddet</button><button class="btn btn-primary sm" data-a="kabul" data-v="${d.id}">Kabul et</button></div></div></div>`).join('')}
      ${yakin ? `<div class="not-kart"><span class="s-ic vurgu">${ic('bell', 18)}</span><div class="grow"><b class="sm" style="font-weight:600">${gunAd(yakin.o)} ${yakin.saat} · ${esc(yakin.konu)}</b><div class="xs muted mt4">${esc(kisi(yakin.kisi).ad)} · ${esc(yakin.yer)}</div></div><button class="iconbtn" data-a="takvim" data-v="${yakin.id}" aria-label="Takvime ekle" title="Takvime ekle">${ic('cal', 17)}</button></div>` : ''}
      <div class="sec-h"><h2>Ne yapmak istiyorsun?</h2></div>
      <div class="liste">${['ders', 'takas', 'calisma', 'proje', 'atolye'].map(modSatir).join('')}<button class="satir" data-a="push" data-v="ilan"><span class="s-ic">${ic('plus', 18)}</span><span class="grow"><b>Ders ya da atölye ver</b><span class="a">Bildiğin bir konuda ilan ver, her saat 1 kredi kazan</span></span><span class="s-ok">${ic('right', 16)}</span></button></div>
      ${yak.length && !(yakin && yak[0].id === yakin.id && yak.length === 1) ? `<div class="sec-h"><h2>Planın</h2><button data-a="tab" data-v="plan">Tümü</button></div>${dersKart(yak[0])}` : ''}
      <div class="sec-h"><h2>Senin için</h2><button data-a="mod-git" data-v="ders">Eşleş</button></div>
      ${oneri.length ? `<div class="liste">${oneri.map(p => `<button class="satir" data-a="push" data-v="kisi" data-p="${p.id}">${avatar(p.id, 40, {v:1})}<span class="grow"><b>${esc(p.ad)}</b><span class="a ell">${esc(p.bolum)} · ${esc(p.sk.map(s => s.ad).join(', '))}</span></span><span class="xs" style="font-weight:600;color:var(--accent-ink)">%${uyum(p, 'ders')}</span></button>`).join('')}</div>`
        : `<button class="ek-kart" data-a="davet"><span class="s-ic">${ic('users', 18)}</span><span class="grow"><b>Kampüsün yeni katılıyor</b><span class="a">Arkadaşlarını davet et; ne kadar çok kişi, o kadar çok ders.</span></span><span class="s-ok">${ic('share', 16)}</span></button>`}
      <div class="sec-h"><h2>Atölyeler</h2><button data-a="kseg" data-v="atolye">Tümü</button></div>
      ${E.length ? `<div class="liste">${E.slice(0, 4).map(e => `<button class="satir" data-a="push" data-v="atolye" data-p="${e.id}"><span class="s-tarih"><b>${gunTarih(e.o).getDate()}</b><span>${ay(e.o)}</span></span><span class="grow"><b>${esc(e.baslik)}</b><span class="a ell">${e.saat} · ${esc(e.yer)} · ${e.dolu + (S.atolye.includes(e.id) ? 1 : 0)}/${e.kont} kişi</span></span>${S.atolye.includes(e.id) ? `<span class="tag" style="background:var(--accent-soft);color:var(--accent-ink)">Katılıyorsun</span>` : `<span class="tag">Ücretsiz</span>`}</button>`).join('')}</div>`
        : `<button class="ek-kart" data-a="push" data-v="ilan"><span class="s-ic">${ic('ticket', 18)}</span><span class="grow"><b>Henüz atölye yok</b><span class="a">İlk atölyeyi sen öner; onaylanınca herkes katılabilir.</span></span><span class="s-ok">${ic('right', 16)}</span></button>`}
    </div>
    <div class="h-ek">
      <button class="ek-kart" data-a="push" data-v="askida"><span class="s-ic vurgu">${ic('heart', 18)}</span><span class="grow"><b>Askıda Burs</b><span class="a">${IHT.length ? IHT.length + ' açık ihtiyaç · destek ol' : 'İhtiyacını yaz, kampüs destek olsun'}</span></span><span class="s-ok">${ic('right', 16)}</span></button>
      <button class="ek-kart" data-a="push" data-v="plus"><span class="s-ic">${ic('gem', 18)}</span><span class="grow"><b>Kampüs+ <span class="tag" style="margin-left:4px">Yakında</span></b><span class="a">Sınırsız eşleşme, esnek bakiye, yetkinlik sertifikası</span></span><span class="s-ok">${ic('right', 16)}</span></button>
      <button class="ek-kart" data-a="davet"><span class="s-ic">${ic('share', 18)}</span><span class="grow"><b>Arkadaşını davet et</b><span class="a">Linki paylaş, birlikte öğrenin</span></span><span class="s-ok">${ic('right', 16)}</span></button>
    </div>
  </div>`;
};
const _vOnboard = vOnboard;
vOnboard = function(){
  if (UI.ob === 0 && innerWidth < 920) return `<div class="ob g0">
    <div class="logo" style="font-family:var(--body);font-weight:600;letter-spacing:-.03em;font-size:18px"><i>${ic('logo', 20, 2.2)}</i>Campus Takas</div>
    <div class="g0-yuzler">${['elif', 'deniz', 'selin', 'baran', 'mert'].map(i => avatar(i, 52)).join('')}</div>
    <h1 class="g0-baslik">Bildiğini öğret,<br><span class="serif">istediğini öğren.</span></h1>
    <p class="g0-alt">Kampüsünün zaman bankası. Bir saat ders verirsin, bir saat ders alırsın; arada para yok.</p>
    <ol class="g0-adim"><li><b>01</b>Okul e-postanla kayıt ol</li><li><b>02</b>Yetkinliklerini ekle</li><li><b>03</b>Eşleş, öğret, öğren · +2 saat hediye</li></ol>
    <div class="acts">
      <button class="btn btn-primary full" data-a="auth" data-v="kayit">Kayıt ol</button>
      <button class="btn btn-line full" data-a="auth" data-v="giris">Giriş yap</button>
      <button class="fine indir-btn" data-a="kur" style="text-decoration:underline;text-underline-offset:3px">Uygulamayı telefonuna indir</button>
    </div>
  </div>`;
  return _vOnboard();
};

/* ---------- başlangıç ---------- */
(async function(){
  S = {onboarded:false}; UI.ob = 0;
  $('#screen').innerHTML = `<div style="height:100%;display:grid;place-items:center;color:var(--muted)"><div style="text-align:center"><div class="logo" style="justify-content:center;color:var(--ink)"><i>${ic('logo',22,2.2)}</i>Campus Takas</div><p class="sm mt12">Yükleniyor…</p></div></div>`;
  $('#tabbar').style.display = 'none';
  try {
    const {data:{session}} = await SB.auth.getSession();
    if (session) { BEN = session.user.id; BEN_EMAIL = session.user.email; await girisSonrasi(); }
    else render('fade');
  } catch (e) { console.warn(e); S = {onboarded:false}; render('fade'); toast(trHata(e), 'info'); }
  SB.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') toast('Profil → Çıkış yapmadan önce yeni şifreni belirle', 'lock'); });
})();
