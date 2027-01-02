function rrPrivacy(){
 const d=document.createElement('dialog')
 d.style.cssText='max-width:min(86vw,440px);max-height:76vh;overflow:auto;background:#102338;color:#f8eed5;padding:20px;border:1px solid #d2ae66;border-radius:20px;font:16px/1.45 system-ui'
 d.innerHTML='<h2>River Rush · Timsapp</h2><p>Privacy & support · 02-01-2027</p><p>De game bewaart je levels, decks, scores en voorkeuren lokaal tot je ze wist. Timsapp ontvangt of deelt deze gegevens niet. Er zijn geen accounts, advertenties, aankopen of analysetrackers.</p><p>Voor gesproken tekst gebruikt de game alleen een lokale systeemstem. Apparaatback-ups vallen onder je systeeminstellingen.</p><p>Mail je ons, dan gebruiken we je adres en bericht voor je vraag. We verwijderen ze na afhandeling tenzij bewaring verplicht is. Je kunt ons om inzage, correctie of verwijdering vragen.</p><p>Privacy<br>privacy@timsapp.nl</p><p>Hulp<br>support@timsapp.nl<br>help@timsapp.nl</p><p lang="en">Progress, decks and settings stay on your device until cleared. No advertising, tracking, accounts or purchases. Support emails are used to answer your request and deleted after handling unless retention is required.</p><button>Sluiten / Close</button> <button>Gegevens wissen / Reset</button>'
 const nav=document.createElement('nav')
 nav.innerHTML='<a href="#privacy">Privacybeleid</a> · <a href="#support">Spelhulp</a>'
 const article=document.createElement('article')
 d.querySelector('h2').after(nav,article)
 nav.querySelectorAll('a').forEach((a,i)=>{
   a.style.cssText='color:#ffda8a;display:inline-block;padding:12px 0'
   a.onclick=e=>{e.preventDefault();article.id=i?'support':'privacy';article.innerHTML=rrPages[i];article.scrollIntoView()}
 })
 const [close,reset]=d.querySelectorAll('button')
 for(const b of [close,reset])b.style.cssText='min-height:44px;background:#ffe1a0;color:#141421;border:0;border-radius:12px;padding:10px;margin:4px;font-weight:bold'
 close.onclick=()=>d.close()
 reset.onclick=()=>{if(confirm('Alle voortgang, decks en instellingen wissen? Delete all progress, decks and settings?')){localStorage.clear();location.reload()}}
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal()
}
