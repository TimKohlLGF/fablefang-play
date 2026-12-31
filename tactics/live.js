const Live=(()=>{
// Vloeiende live animaties (WebGL + canvas). API: new Figuur(naam,x,y,grootte), speel(actie), update(dt), teken(ctx)
const GEBOUWEN = "palissade doornhek wachttoren mistbron sterrenkanon wortelbolwerk zonneschrijn oven kristallantaarn hijskraan rietschuilhut ijskristaltoren kasteel".split(" ");
const VLIEGERS = "adelaar kristaldraak bosfee sterrenuil wolkengriffioen vuurdraak maanmot".split(" ");
// naam: aanval, speciale aanval, kleur, schiet (1 = projectiel)
const LIJST = `ram:Hoornstoot,Gouden stormloop,fc3
haas:Achterpoottrap,Maansprong,cdf
adelaar:Klauwduik,Zilveren wervelwind,9cf
zonneridder:Zonnezwaard,Schildflits,fd4
kristaldraak:Kristaladem,Amethistregen,c7f,1
monnik:Vuistslag,Duizend vuisten,f84
kristalschutter:Scherfschot,Kristalsalvo,9df,1
lantaarnwachter:Speerstoot,Lantaarngloed,fc5
strijdzwijn:Slagtandstoot,Kettingramkoers,f63
bosfee:Bladdans,Lentezegen,8e8
kristallynx:IJsklauw,Vorstsprong,8df
vlamdief:Vlamdolk,Vuurschaduw,f62
dwergsmid:Hamerslag,Aardschok,fb3
sterrenuil:Sterrenduik,Sterrenbeeld,fe7
rietdanseres:Rietzweep,Rietwervel,ad6
leeg_harnas:Zielenvuist,Leegte-uitbarsting,96f
robijnwolf:Robijnbeet,Bloedmaanhuil,f34
stormmagier:Bliksemschicht,Donderstorm,5af,1
doornzwijn:Doornstoot,Wortelgreep,7b4
wolkengriffioen:Wolkenklauw,Hemelstorm,fec
leeuwridder:Koningsslag,Leeuwenbrul,fb3
vosrover:Snelle steek,Vossenlist,f83
uilschutter:Stille pijl,Nachtsalvo,fd7,1
mosgolem:Rotsvuist,Mosbeving,6dd
schaduwdief:Dubbele dolk,Schaduwstap,95d
maanmagiër:Maanbol,Maaneclips,b6f,1
hoornreus:Reuzenvuist,Bergbreker,da7
tijgersmid:Tijgerhamer,Smidsvuur,f92
ijsbeer:Berenklauw,IJsbrul,7cf
vuurdraak:Vuurbal,Drakenvlam,f72,1
druïde:Levensvonk,Woudroep,8f4,1
stormreus:Donderklap,Stormwoede,5af,1
panter:Sluipaanval,Nachtsprong,a6d
bloemgolem:Steenklap,Bloesemschok,d8d
kitsune:Belbeet,Vossenvuur,f55
paddenstoel:Sporenschot,Gifwolk,cd5,1
maanmot:Maanstof,Droomvleugels,b9f,1
wolfkoning:Koningsklauw,Roedelroep,cbf
boomwachter:Schildstoot,Eikenwortels,ac4
elfschutter:Precisieschot,Pijlenregen,adf,1
palissade:Spijkerstoot,Versterken,ca6
doornhek:Prikken,Doorngroei,7b4
wachttoren:Boutschot,Alarmsignaal,fc5,1
mistbron:Miststraal,Dichte mist,cef,1
sterrenkanon:Sterschot,Supernova,5cf,1
wortelbolwerk:Wortelzweep,Verschansen,8b5
zonneschrijn:Zonnestraal,Zonnezegen,fd4,1
oven:Gloeiende kool,Oververhitten,f62,1
kristallantaarn:Lichtstraal,Prismagloed,9ef,1
hijskraan:Blok laten vallen,Hijsen,ca7
rietschuilhut:Schuilen,Uitrusten,bd7
ijskristaltoren:IJspegelschot,Sneeuwstorm,8ef,1
bouwmeester:Bouwhamer,Meesterplan,fc5
mijtverkenner:Mijtenbeet,Verkennen,b9d
zwerver:Stafslag,Kruidendrank,ad6
kasteel:Kasteelkanon,Koninklijk vaandel,fd6,1`;
const INFO = {};
for (const r of LIJST.split("\n")) {
  const [naam, v] = r.split(":"), [a, b, k, s] = v.split(",");
  INFO[naam] = { a, b, kleur: "#" + k, schiet: !!s, type: GEBOUWEN.includes(naam) ? "gebouw" : VLIEGERS.includes(naam) ? "vlieger" : "loper" };
}
function acties(naam) {
  const i = INFO[naam], g = i.type === "gebouw";
  return Object.entries({ rust: "Rust", ...(g ? {} : { lopen: i.type === "vlieger" ? "Vliegen" : "Lopen", rennen: i.type === "vlieger" ? "Duikvlucht" : "Rennen", springen: "Springen" }),
    aanval: i.a, speciaal: i.b, verdedigen: "Verdedigen", geraakt: "Geraakt", verslagen: g ? "Verwoest" : "Verslagen", ...(g ? {} : { winnen: "Overwinning" }) });
}
const DUUR = { springen: 1, aanval: .9, speciaal: 1.5, geraakt: .7, verslagen: 1.3, winnen: 1.8, verdedigen: 1.2 };
const zacht = t => t * t * (3 - 2 * t);
const sleutel = (t, p) => { let i = 1; while (i < p.length - 1 && t > p[i][0]) i++; const [a, x] = p[i - 1], [b, y] = p[i]; return x + (y - x) * zacht(Math.min(1, Math.max(0, (t - a) / (b - a)))); };
function houding(actie, t, tijd, type) {
  const p = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, leun: 0, stap: 0, adem: 0, vleugel: type === "vlieger" ? 13 : 0, flits: 0, weg: 0 };
  const g = type === "gebouw", s = Math.sin(tijd * 3);
  if (actie === "rust") { p.adem = g ? 0 : 1; if (type === "vlieger") p.y = s * 7; }
  if (actie === "lopen" || actie === "rennen") {
    const r = actie === "rennen";
    p.stap = r ? 1.5 : 1; p.leun = r ? 24 : 8; p.y = -Math.abs(Math.sin(tijd * (r ? 13 : 8))) * (r ? 14 : 7);
    if (type === "vlieger") { p.vleugel = r ? 7 : 22; p.rot = r ? .18 : .05; p.y = s * 8; }
  }
  if (actie === "springen") { p.y = sleutel(t, [[0,0],[.2,0],[.55,-90],[.85,0],[1,0]]); p.sy = sleutel(t, [[0,1],[.18,.82],[.35,1.12],[.6,1],[.85,.84],[1,1]]); p.sx = 2 - p.sy; }
  if (actie === "aanval") {
    const k = sleutel(t, [[0,0],[.3,-.6],[.48,1],[.65,.85],[1,0]]);
    p.x = k * (g ? 4 : 34); p.leun = k * (g ? 6 : 28); p.sy = 1 - Math.max(-k, 0) * .1; p.sx = 2 - p.sy;
  }
  if (actie === "speciaal") {
    p.y = g ? 0 : sleutel(t, [[0,0],[.2,8],[.45,-65],[.6,-65],[.72,0],[1,0]]);
    p.sy = sleutel(t, [[0,1],[.2,.86],[.4,1.1],[.6,1.05],[.74,.82],[.86,1.04],[1,1]]); p.sx = 2 - p.sy;
    p.x = g ? 0 : sleutel(t, [[0,0],[.45,-10],[.72,45],[1,0]]); p.flits = sleutel(t, [[0,0],[.3,.5],[.5,0],[1,0]]);
  }
  if (actie === "verdedigen") { const k = sleutel(t, [[0,0],[.15,1],[.85,1],[1,0]]); p.sy = 1 - .12 * k; p.sx = 1 + .05 * k; p.x = -10 * k; p.leun = -8 * k; }
  if (actie === "geraakt") { const q = Math.cos(t * 16) * (1 - t) ** 2 * Math.min(1, t * 14); p.x = -q * (g ? 8 : 30); p.leun = -q * (g ? 8 : 30); p.sy = 1 - Math.abs(q) * .08; p.flits = -Math.max(0, 1 - t * 2); }
  if (actie === "verslagen") { const k = zacht(t); if (g) { p.sy = 1 - .6 * k; p.x = Math.sin(t * 60) * 6 * (1 - t); } else { p.rot = -1.4 * k * k; p.sy = 1 - .15 * k; p.x = -20 * k; } p.weg = sleutel(t, [[0,0],[.6,0],[1,.85]]); }
  if (actie === "winnen") { const h = Math.abs(Math.sin(t * Math.PI * 3)); p.y = -55 * h; p.sy = .9 + .16 * h; p.sx = 2 - p.sy; p.rot = Math.sin(t * Math.PI * 6) * .07; }
  return p;
}
class Figuur {
  constructor(naam, x = 0, y = 0, grootte = 256, bron = `sprites/${naam}.webp`) {
    Object.assign(this, { naam, x, y, grootte, info: INFO[naam], tijd: 0, t: 0, actie: "rust", spiegel: false, oud: null });
    this.img = new Image(); this.img.src = bron;
    this.nu = houding("rust", 0, 0, this.info.type);
  }
  speel(actie, klaar) { this.oud = { ...this.nu }; this.actie = actie; this.klaar = klaar; this.t = 0; }
  update(dt) {
    this.tijd += dt; this.t += dt;
    const duur = DUUR[this.actie], deel = duur ? Math.min(1, this.t / duur) : 0;
    const p = houding(this.actie, deel, this.tijd, this.info.type);
    const m = zacht(Math.min(1, this.t / .18)); // vloeiende overgang
    if (this.oud) for (const k in p) p[k] = this.oud[k] + (p[k] - this.oud[k]) * m;
    this.nu = p;
    if (duur && this.t >= duur && this.actie !== "verslagen") { const f = this.klaar; this.speel("rust"); f?.(); }
  }
  teken(ctx) {
    if (!this.img.complete || !this.img.naturalWidth) return;
    const p=this.nu,w=this.img.naturalWidth,h=this.img.naturalHeight,g=this.grootte/Math.max(w,h)
    ctx.save();ctx.translate(this.x,this.y);ctx.scale(this.spiegel?-g:g,g)
    ctx.globalAlpha*=1-p.weg;ctx.translate(p.x,p.y);ctx.rotate(p.rot)
    ctx.transform(p.sx,-.025*p.stap*Math.sin(this.tijd*9),-p.leun/h,p.sy+.019*p.adem*Math.sin(this.tijd*2.6),0,0)
    if(p.vleugel||p.stap){
     for(let i=0;i<12;i++){
      const a=Math.floor(i*w/12),b=Math.floor((i+1)*w/12),v=(i-5.5)/6
      const lift=p.vleugel?Math.sin(this.tijd*8-Math.abs(v))*p.vleugel*v*v:Math.max(0,Math.sin(this.tijd*(p.stap>1?13:8))*v)*p.stap*12
      ctx.drawImage(this.img,a,0,b-a,h,a-w/2,-h,b-a+.35,h-lift)
     }
    }else ctx.drawImage(this.img,-w/2,-h,w,h)
    if(this.actie!=='aanval')this.effect(ctx,w,h)
    ctx.restore()
  }
  effect(ctx, w, h) {
    const a = this.actie, d = DUUR[a]; if (!d) return;
    const t = this.t / d, y = -h * .55;
    ctx.strokeStyle = ctx.fillStyle = this.info.kleur; ctx.lineCap = "round"; ctx.shadowColor = this.info.kleur; ctx.shadowBlur = 16;
    const stip = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fill(); };
    const ring = (x, y, r, plat = 1) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * plat, 0, 0, 7); ctx.stroke(); };
    if (a === "aanval" && t > .4 && t < .95) {
      const k = (t - .4) / .55; ctx.globalAlpha = 1 - k * k;
      if (this.info.schiet) for (let i = 0; i < 7; i++) stip(w * .35 + zacht(k) * 150 - i * 11, y, 14 - i * 1.8);
      else for (let i = 0; i < 3; i++) { ctx.lineWidth = 14 - i * 5; ctx.beginPath(); ctx.arc(w * .15, y, 105 - i * 9, -1.3 + k, .5 + k * 1.4); ctx.stroke(); }
    }
    if (a === "speciaal") {
      if (t < .5) for (let i = 0; i < 14; i++) { const k = (t * 3 + i / 14) % 1, h2 = i * 2.4; stip(Math.cos(h2) * w * .7 * (1 - k), y + Math.sin(h2) * h * .6 * (1 - k), 5 * k); }
      else { const k = (t - .5) * 2; ctx.globalAlpha = 1 - k; ctx.lineWidth = 10 * (1 - k) + 1; ring(0, -8, 40 + k * 200, .3); ring(0, y, k * 160);
        for (let i = 0; i < 12; i++) { const h2 = i * .524, r = 50 + k * 170; stip(Math.cos(h2) * r, y + Math.sin(h2) * r * .8, 8 * (1 - k)); } }
    }
    if (a === "verdedigen") { ctx.globalAlpha = Math.sin(Math.PI * t) * .8; ctx.lineWidth = 7; ring(0, -h * .5, Math.max(w, h) * .56 + Math.sin(this.t * 14) * 4); }
    if (a === "geraakt" && t < .55) { ctx.globalAlpha = 1 - t / .55; ctx.strokeStyle = "#fe9"; ctx.lineWidth = 8 * (1 - t);
      for (let i = 0; i < 9; i++) { const h2 = i * .7, r = 25 + t * 130; ctx.beginPath(); ctx.moveTo(w * .15 + Math.cos(h2) * r * .5, y + Math.sin(h2) * r * .5); ctx.lineTo(w * .15 + Math.cos(h2) * r, y + Math.sin(h2) * r); ctx.stroke(); } }
    if (a === "winnen" || (a === "verslagen" && t < 1)) for (let i = 0; i < 16; i++) { const k = (t * 1.5 + i * .137) % 1; ctx.globalAlpha = 1 - k; stip(Math.sin(i * 7) * w * .7, a === "winnen" ? -h - 40 + k * 120 : -k * h * .6, a === "winnen" ? 5 : 9); }
  }
}
// Levende kaarten. Gebruik: const k = new Kaart("herfst"); elke frame k.teken(ctx, dt) op 836x1254, teken daarna je helden.

// rand: [sprite, x, y (voeten), grootte]; weer: [soort, kleur, aantal]
const KAARTEN = {
  herfst:   { titel: "Herfstbos", vlag: "#2f6b3f", vuur: "#ffb030", weer: ["blad", "#ffc21f", 45], licht: "#ffe9a0", dier: "uilschutter", vlieg: "sterrenuil",
    rand: [["kasteel",90,230,230],["wachttoren",765,330,230],["palissade",68,590,170],["rietschuilhut",775,720,170],["wachttoren",72,960,220],["palissade",772,1100,180]] },
  sneeuw:   { titel: "IJsvallei", vlag: "#2a5f9e", vuur: "#7fd8ff", weer: ["sneeuw", "#ffffff", 120], licht: "#dff3ff", vlieg: "adelaar",
    rand: [["ijskristaltoren",76,260,230],["kasteel",748,240,220],["kristallantaarn",770,590,210],["ijskristaltoren",66,720,200],["wachttoren",768,960,220],["kristallantaarn",74,1110,200]] },
  canyon:   { titel: "Vuurcanyon", vlag: "#8e2320", vuur: "#ff6a1a", weer: ["vonk", "#ffb347", 60], licht: "#ffb070", vlieg: "vuurdraak",
    rand: [["oven",82,240,200],["sterrenkanon",760,330,200],["hijskraan",80,640,210],["oven",766,720,190],["palissade",70,1020,180],["sterrenkanon",762,1090,210]] },
  moeras:   { titel: "Mistmoeras", vlag: "#1f5c55", vuur: "#9dffb0", weer: ["vuurvlieg", "#e6ff8a", 45], licht: "#c8ffe0", mist: true, vlieg: "bosfee",
    rand: [["wortelbolwerk",84,250,210],["mistbron",758,300,200],["rietschuilhut",78,620,190],["wortelbolwerk",768,740,180],["mistbron",74,1020,200],["rietschuilhut",764,1120,190]] },
  woestijn: { titel: "Zonnezand", vlag: "#1d7f86", vuur: "#ffc850", weer: ["zand", "#fff0c2", 70], licht: "#fff0b8", vlieg: "wolkengriffioen",
    rand: [["zonneschrijn",74,270,240],["kasteel",750,260,220],["hijskraan",752,610,200],["zonneschrijn",64,710,210],["sterrenkanon",74,1060,190],["zonneschrijn",772,1090,220]] },
  nacht:    { titel: "Maanwoud", vlag: "#4b2a7a", vuur: "#c77dff", weer: ["vuurvlieg", "#e2a8ff", 65], licht: "#b9a0ff", mist: true, vlieg: "maanmot",
    rand: [["kristallantaarn",74,270,230],["doornhek",760,300,180],["mistbron",78,640,200],["kristallantaarn",770,700,220],["wortelbolwerk",76,1040,190],["ijskristaltoren",764,1100,220]] },
};
const gloed = (g, x, y, r, kleur, a) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, kleur); v.addColorStop(1, "transparent"); g.globalAlpha = a; g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
class Kaart {
  constructor(naam, bron = n => `kaarten/${n}.webp`, sprite = n => `sprites/${n}.webp`) {
    this.d = KAARTEN[naam]; this.t = 0; this.img = new Image(); this.img.src = bron(naam);
    this.props = this.d.rand.map(([n, x, y, s], i) => { const f = new Figuur(n, x, y, s, sprite(n)); f.tijd = i; f.spiegel = x > 418; return f; });
    this.dier = new Figuur(this.d.vlieg, 0, 0, 150, sprite(this.d.vlieg));
    this.deeltjes = Array.from({ length: this.d.weer[2] }, () => ({ x: Math.random() * 836, y: Math.random() * 1254, r: Math.random(), f: Math.random() * 7 }));
  }
  vlag(g, x, y) {
    g.fillStyle = "#5a3b1e"; g.fillRect(x - 3, y - 92, 6, 98);
    const dir = x < 418 ? 1 : -1, golf = i => Math.sin(this.t * 4 - i * .9 + y) * i * 1.3;
    g.beginPath(); g.moveTo(x, y - 90);
    for (let i = 1; i <= 6; i++) g.lineTo(x + dir * i * 9, y - 90 + golf(i));
    g.lineTo(x + dir * 44, y - 70 + golf(5));
    for (let i = 6; i >= 0; i--) g.lineTo(x + dir * i * 9, y - 52 + golf(i));
    g.fillStyle = this.d.vlag; g.fill(); g.strokeStyle = "#f4c65a"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#f4c65a"; g.beginPath(); g.arc(x, y - 96, 6, 0, 7); g.arc(x + dir * 22, y - 71 + golf(2.5), 7, 0, 7); g.fill();
  }
  vuur(g, x, y) {
    gloed(g, x, y - 14, 75, this.d.vuur, .45 + Math.sin(this.t * 11 + x) * .08);
    g.fillStyle = "#3b332f"; g.beginPath(); g.moveTo(x - 18, y - 8); g.lineTo(x + 18, y - 8); g.lineTo(x + 8, y + 14); g.lineTo(x - 8, y + 14); g.fill();
    g.fillStyle = "#e0b04a"; g.fillRect(x - 20, y - 11, 40, 5);
    for (let i = 0; i < 9; i++) { const k = (this.t * 1.4 + i / 9) % 1; g.globalAlpha = 1 - k; g.fillStyle = k < .3 ? "#fff6c0" : this.d.vuur;
      g.beginPath(); g.arc(x + Math.sin(i * 5 + this.t * 6) * 9 * (1 - k), y - 12 - k * 38, 10 * (1 - k) + 1, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  weer(g, dt, quality=2) {
    const [soort, kleur] = this.d.weer, t = this.t;
    g.fillStyle = g.strokeStyle = kleur;
    for (const [i,p] of this.deeltjes.entries()) {
      const golf = Math.sin(t * 1.5 + p.f);
      if (soort === "blad") { p.y += (35 + p.r * 40) * dt; p.x += (20 + golf * 40) * dt; }
      else if (soort === "sneeuw") { p.y += (30 + p.r * 70) * dt; p.x += golf * 18 * dt; }
      else if (soort === "vonk") { p.y -= (30 + p.r * 70) * dt; p.x += golf * 25 * dt; }
      else if (soort === "zand") { p.x += (130 + p.r * 160) * dt; p.y += golf * 12 * dt; }
      else { p.x += Math.sin(t * .7 + p.f * 3) * 20 * dt; p.y += Math.cos(t * .9 + p.f) * 20 * dt; }
      p.x = (p.x + 836) % 836; p.y = (p.y + 1254) % 1254;
      if(quality===0&&i%3!==0||quality===1&&i%2!==0)continue;
      if (soort === "blad") { g.save(); g.translate(p.x, p.y); g.rotate(t * 2 + p.f); g.beginPath(); g.ellipse(0, 0, 8, 4 * Math.abs(golf) + 1, 0, 0, 7); g.fill(); g.restore(); }
      else if (soort === "zand") { g.globalAlpha = .5; g.fillRect(p.x, p.y, 12 + p.r * 22, 2); }
      else if (soort === "vuurvlieg") { const a = .5 + .5 * Math.sin(t * 3 + p.f * 4); gloed(g, p.x, p.y, 13, kleur, a); g.globalAlpha = a; g.fillStyle = "#fff"; g.fillRect(p.x - 1, p.y - 1, 3, 3); }
      else { g.globalAlpha = .85; g.beginPath(); g.arc(p.x, p.y, 1.5 + p.r * 3, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
  }
  teken(g, dt, atmosphereOnly=false, quality=2) {
    this.t += dt; const t = this.t;
    if (!atmosphereOnly&&this.img.naturalWidth) {
      if (!this.field) {
        const field=this.field=document.createElement('canvas')
        field.width=560;field.height=880
        const ctx=field.getContext('2d')
        ctx.save();ctx.filter='saturate(132%) brightness(112%)'
        ctx.drawImage(this.img,0,0,560,880);ctx.restore()
        // Feather worn paths from the guard towers to both bridge entrances.
        for(const x of [120,440])for(const bottom of [false,true]){
          ctx.save()
          if(bottom){ctx.translate(0,880);ctx.scale(1,-1)}
          const bend=x<280?1:-1
          ctx.lineCap='round';ctx.strokeStyle='#ffdc96'
          ctx.beginPath();ctx.moveTo(x,177);ctx.bezierCurveTo(x+bend*24,244,x-bend*21,303,x,397)
          for(let width=98;width>=44;width-=6){
            ctx.globalAlpha=.026;ctx.lineWidth=width;ctx.stroke()
          }
          for(let i=0;i<38;i++){
            const y=196+i*43%185,side=i%2?1:-1
            ctx.fillStyle=i%3?'#fff5b9':'#402716';ctx.globalAlpha=.26
            ctx.beginPath();ctx.ellipse(x+side*(27+i*13%17)+bend*7*Math.sin((y-176)/35),y,1+i%4,1+i%2,i*.7,0,6.29);ctx.fill()
          }
          ctx.restore()
        }
      }
      g.drawImage(this.field,0,0,836,1254)
    }
    for (let i = 0; i < 3; i++) gloed(g, (i * 330 + t * 18) % 1200 - 180, 200 + i * 430, 260, "#06121f", .2); // wolkschaduwen
    for (const f of []) {
      g.fillStyle = "rgba(20,12,8,.3)"; g.beginPath(); g.ellipse(f.x, f.y - 4, f.grootte * .34, f.grootte * .09, 0, 0, 7); g.fill();
      f.update(dt); f.teken(g); gloed(g, f.x, f.y - f.grootte * .4, f.grootte * .45, this.d.licht, .12 + .08 * Math.sin(t * 2 + f.y));
    }
    for (const x of [30, 806]) { if(!atmosphereOnly){this.vlag(g, x, 420);this.vlag(g, x, 900)} this.vuur(g, x, 140);this.vuur(g, x, 1180); }
    if (this.d.mist) for (let i = 0; i < 7; i++) gloed(g, (i * 260 + t * (12 + i * 3)) % 1100 - 130, 150 + i * 170, 190, "#d8f0ee", .16);
    const k = (t % 14) / 9;
    if (!atmosphereOnly && k < 1) { this.dier.grootte=150; this.dier.x = -100 + k * 1040; this.dier.y = 520 - k * 180 + Math.sin(t * 2) * 30; this.dier.update(dt); this.dier.teken(g); }
    this.weer(g, dt, quality);
    gloed(g, 418, -80, 560, this.d.licht, .2);
    const v = g.createRadialGradient(418, 627, 380, 418, 627, 780); v.addColorStop(0, "transparent"); v.addColorStop(1, atmosphereOnly?"rgba(8,6,20,.19)":"rgba(8,6,20,.45)"); g.fillStyle = v; g.fillRect(0, 0, 836, 1254);
    g.lineWidth = 12; g.strokeStyle = "#5b3b18"; g.strokeRect(6, 6, 824, 1242); g.lineWidth = 4; g.strokeStyle = "#f4c65a"; g.strokeRect(9, 9, 818, 1236);
  }
}

const names=Object.keys(INFO),keys=[null,...names.slice(20,40),...names.slice(0,20),...names.slice(40,52),...Array(12),...names.slice(52,55)]
const figure=(id,x,y,size)=>new Figuur(keys[id],x,y,size,LIVE_DATA[keys[id]])
const arena=i=>new Kaart(Object.keys(KAARTEN)[i],n=>LIVE_DATA[n],n=>LIVE_DATA[n])
return {figure,arena,keys}
})();
