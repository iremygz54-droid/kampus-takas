/* Campus Takas · SUNUM DEMOSU
   Örnek kişiler ve dersler; veriler sadece bu tarayıcıda tutulur, veritabanına hiçbir şey yazılmaz.
   Gerçek uygulama: index.html + canli.js (bu dosya ona dokunmaz). */
delete ITUR.ders;
for (let i = IHT.length - 1; i >= 0; i--) if (IHT[i].tur === 'ders') IHT.splice(i, 1);
const kafeI = YERLER.findIndex(y => y.id === 'kafe'); if (kafeI > -1) YERLER.splice(kafeI, 1);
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
evKart = function(e, full){
  const k = KAT[e.kat].k, katil = S.atolye.includes(e.id);
  const host = e.host.kisi ? kisi(e.host.kisi).ad : e.host.sponsor;
  return `<button class="ev ${k}" ${full ? 'style="width:100%"' : ''} data-a="push" data-v="atolye" data-p="${e.id}">
    <div class="cover dots-bg"><span class="pill">${e.sponsor ? `${ic('award',12)} Sponsorlu` : `${ic(KAT[e.kat].ic,12)} ${KAT[e.kat].ad}`}</span><span class="wm">${ic(KAT[e.kat].ic,130,1.4)}</span><span class="date"><span>${gunKisa(e.o)}</span><b>${e.saat}</b></span></div>
    <div class="bd"><h3>${esc(e.baslik)}</h3><div class="xs muted mt4 ell">${esc(host)} · ${esc(e.yer)}</div>
      <div class="row between mt12"><span class="xs muted b">${e.dolu + (katil ? 1 : 0)}/${e.kont} katılımcı</span>${katil ? `<span class="price-pill">${ic('check',12,3)} Katılıyorsun</span>` : `<span class="price-pill free">Ücretsiz</span>`}</div></div>
  </button>`;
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


/* demo: ihtiyaç yazma varsayılanı ve Askıda saat seçeneğinin kaldırılması */
const _actDemo = act;
act = function(a, el){
  if (a === 'ihtiyac-yaz') { UI.iht = {tur:'giyim', konu:null, baslik:'', miktar:1, not:''}; return ihtiyacSheet(); }
  if (a === 'link' && el.dataset.v === 'kvkk.html') { window.open('kvkk.html', '_blank', 'noopener'); return; }
  return _actDemo(a, el);
};
const _demoProfilAlt = profilAlt;
profilAlt = () => _demoProfilAlt().replace('Demoyu baştan başlat', 'Demoyu baştan başlat (örnek veriler)');
/* demo şeridi */
const serit = document.createElement('a');
serit.href = './'; serit.className = 'demo-serit';
serit.innerHTML = 'Sunum demosu · örnek veriler <b>Gerçek uygulamaya geç →</b>';
document.body.appendChild(serit);
const st = document.createElement('style');
st.textContent = `.demo-serit{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 86px);z-index:60;background:#14213D;color:#F7F5F0;font:600 12px/1 'Geist',system-ui,sans-serif;padding:9px 14px;border-radius:999px;text-decoration:none;white-space:nowrap;box-shadow:0 8px 20px -10px rgba(20,33,61,.6)}
.demo-serit b{color:#FFB4A3;font-weight:600;margin-left:6px}
body:not(.girisli) .demo-serit{bottom:calc(env(safe-area-inset-bottom) + 14px)}
@media (min-width:920px){.demo-serit{bottom:18px}}`;
document.head.appendChild(st);
render('fade');
