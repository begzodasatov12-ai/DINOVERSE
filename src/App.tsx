import { useEffect, useMemo, useState } from 'react'
import { Search, ShoppingBag, Wallet, ChevronRight, X, Sparkles, MessageCircle, Users, Swords, Globe2, PawPrint, Send, Heart, Shield, Zap, Lock } from 'lucide-react'
import './style.css'

type Creature = { id:string; name:string; latin:string; era:string; type:string; price:number; power:number; rarity:string; description:string; wiki:string }
const creatures: Creature[] = [
  ['rex','T-Rex','Tyrannosaurus rex','Bo‘r · 68–66 mln yil','Yirtqich',12,98,'LEGENDARY','Kuchli jag‘ va ulkan tana. O‘z davrining eng mashhur yirtqichlaridan biri.','Tyrannosaurus'],
  ['trike','Triceratops','Triceratops horridus','Bo‘r · 68–66 mln yil','O‘txo‘r',8,86,'EPIC','Uch shoxi va suyak qalqoni bilan himoyalangan.','Triceratops'],
  ['brachio','Brachiosaurus','Brachiosaurus altithorax','Yura · 154–150 mln yil','O‘txo‘r',10,92,'EPIC','Uzun bo‘yni bilan baland daraxt barglariga yetgan ulkan sauropod.','Brachiosaurus'],
  ['raptor','Velociraptor','Velociraptor mongoliensis','Bo‘r · 75–71 mln yil','Yirtqich',6,74,'RARE','Patli, chaqqon va aqlli ovchi.','Velociraptor'],
  ['stego','Stegosaurus','Stegosaurus stenops','Yura · 155–150 mln yil','O‘txo‘r',9,78,'EPIC','Orqasidagi plastinkalar va dumidagi tikanlar bilan ajralib turadi.','Stegosaurus'],
  ['ankylo','Ankylosaurus','Ankylosaurus magniventris','Bo‘r · 68–66 mln yil','O‘txo‘r',11,95,'LEGENDARY','Tana zirhi va og‘ir dum to‘qmog‘i bilan himoyalangan.','Ankylosaurus'],
  ['spino','Spinosaurus','Spinosaurus aegyptiacus','Bo‘r · 99–93 mln yil','Yirtqich',14,97,'LEGENDARY','Yelkasidagi ulkan yelkan va baliqxo‘r hayot tarzi bilan mashhur.','Spinosaurus'],
  ['allos','Allosaurus','Allosaurus fragilis','Yura · 155–145 mln yil','Yirtqich',9,88,'EPIC','Yura davrining yirik va faol yirtqichi.','Allosaurus'],
  ['para','Parasaurolophus','Parasaurolophus walkeri','Bo‘r · 76–73 mln yil','O‘txo‘r',7,65,'RARE','Uzun bosh tojidan tovush chiqarishda foydalangan bo‘lishi mumkin.','Parasaurolophus'],
  ['ptero','Pteranodon','Pteranodon longiceps','Bo‘r · 86–84 mln yil','Uchuvchi',8,72,'RARE','Dinozavr emas, ammo qadimgi osmonning ulkan uchuvchisi.','Pteranodon'],
  ['dilo','Dilophosaurus','Dilophosaurus wetherilli','Yura · 193 mln yil','Yirtqich',7,77,'RARE','Boshidagi juft toj bilan tanilgan erta yura yirtqichi.','Dilophosaurus'],
  ['giga','Giganotosaurus','Giganotosaurus carolinii','Bo‘r · 99 mln yil','Yirtqich',13,96,'LEGENDARY','Janubiy Amerikada yashagan ulkan yirtqich.','Giganotosaurus'],
  ['carcha','Carcharodontosaurus','Carcharodontosaurus saharicus','Bo‘r · 100–94 mln yil','Yirtqich',12,93,'EPIC','Katta tishlari bilan nom olgan yirik yirtqich.','Carcharodontosaurus'],
  ['pachy','Pachycephalosaurus','Pachycephalosaurus wyomingensis','Bo‘r · 70–66 mln yil','O‘txo‘r',6,68,'RARE','Qalin gumbazsimon bosh suyagi bilan mashhur.','Pachycephalosaurus'],
  ['paras','Parasaurolophus','Parasaurolophus tubicen','Bo‘r · 76 mln yil','O‘txo‘r',7,67,'RARE','Uzun tojli o‘txo‘r hadrosaur.','Parasaurolophus'],
  ['carno','Carnotaurus','Carnotaurus sastrei','Bo‘r · 72–69 mln yil','Yirtqich',10,89,'EPIC','Ko‘z ustidagi ikki shoxi va juda qisqa qo‘llari bilan ajraladi.','Carnotaurus'],
  ['theri','Therizinosaurus','Therizinosaurus cheloniformis','Bo‘r · 70 mln yil','O‘txo‘r',11,82,'EPIC','Uzun tirnoqlari bilan g‘ayrioddiy teropod.','Therizinosaurus'],
  ['iguan','Iguanodon','Iguanodon bernissartensis','Bo‘r · 126–122 mln yil','O‘txo‘r',7,73,'RARE','Bosh barmog‘idagi tikan bilan himoyalangan.','Iguanodon'],
  ['dunk','Dunkleosteus','Dunkleosteus terrelli','Devon · 382–358 mln yil','Suv yirtqichi',9,91,'EPIC','Dinozavr emas, qadimgi dengizlarning zirhli baliği.','Dunkleosteus'],
  ['mosas','Mosasaurus','Mosasaurus hoffmannii','Bo‘r · 70–66 mln yil','Suv yirtqichi',12,94,'LEGENDARY','Dinozavr emas, dengizda hukmronlik qilgan ulkan sudralib yuruvchi.','Mosasaurus'],
  ['dipl','Diplodocus','Diplodocus carnegii','Yura · 154–152 mln yil','O‘txo‘r',10,84,'EPIC','Juda uzun bo‘yni va qamchiga o‘xshash dumi bilan mashhur.','Diplodocus'],
  ['argent','Argentinosaurus','Argentinosaurus huinculensis','Bo‘r · 96–92 mln yil','O‘txo‘r',15,99,'LEGENDARY','Eng yirik ma’lum quruqlik hayvonlaridan biri.','Argentinosaurus'],
  ['comp','Compsognathus','Compsognathus longipes','Yura · 150 mln yil','Yirtqich',4,48,'COMMON','Kichik va chaqqon teropod.','Compsognathus'],
  ['ovir','Oviraptor','Oviraptor philoceratops','Bo‘r · 75 mln yil','Yirtqich',6,61,'RARE','Tumshuqqa o‘xshash jag‘li, patli teropod.','Oviraptor'],
  ['styr','Styracosaurus','Styracosaurus albertensis','Bo‘r · 75 mln yil','O‘txo‘r',8,83,'EPIC','Bo‘ynidagi ko‘plab shoxlari bilan ajralib turadi.','Styracosaurus'],
  ['pachy','Pachyrhinosaurus','Pachyrhinosaurus canadensis','Bo‘r · 73–69 mln yil','O‘txo‘r',8,79,'RARE','Shox o‘rnida qalin suyak bo‘rtmasi bo‘lgan.','Pachyrhinosaurus'],
  ['maia','Maiasaura','Maiasaura peeblesorum','Bo‘r · 76 mln yil','O‘txo‘r',7,70,'RARE','Bolalarini parvarish qilgan bo‘lishi bilan mashhur.','Maiasaura'],
  ['gall','Gallimimus','Gallimimus bullatus','Bo‘r · 70 mln yil','Yirtqich',7,80,'RARE','Uzun oyoqli, tez yuguruvchi teropod.','Gallimimus'],
  ['edmo','Edmontosaurus','Edmontosaurus regalis','Bo‘r · 73–66 mln yil','O‘txo‘r',8,76,'RARE','Yirik o‘rdak tumshuqli hadrosaur.','Edmontosaurus'],
  ['styr2','Apatosaurus','Apatosaurus louisae','Yura · 152–151 mln yil','O‘txo‘r',11,90,'EPIC','Og‘ir gavdali, uzun dumli sauropod.','Apatosaurus']
].map(([id,name,latin,era,type,price,power,rarity,description,wiki])=>({id,name,latin,era,type,price,power,rarity,description,wiki})) as Creature[]

function DinoImage({title, className=''}:{title:string;className?:string}) {
  const [src,setSrc]=useState('')
  useEffect(()=>{
    let live=true
    const q=encodeURIComponent(title+' dinosaur life restoration paleoart')
    fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+q+'&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=2048&format=json&origin=*')
      .then(r=>r.json()).then(data=>{
        const page=Object.values(data.query?.pages||{})[0] as any
        const url=page?.imageinfo?.[0]?.thumburl||page?.imageinfo?.[0]?.url
        if(live&&url)setSrc(url)
      }).catch(()=>{})
    return ()=>{live=false}
  },[title])
  return src?<img className={className} src={src} alt={title+' reconstruction'} loading="lazy"/>:<div className={'dino-placeholder '+className}><Sparkles/><span>{title}</span><small>Rasm yuklanmoqda…</small></div>
}

type Tab='world'|'talk'|'owned'|'friends'|'battle'
export default function App(){
 const [tab,setTab]=useState<Tab>('world'),[query,setQuery]=useState(''),[filter,setFilter]=useState('Barchasi')
 const [selected,setSelected]=useState<Creature|null>(null),[basket,setBasket]=useState<string[]>([]),[owned,setOwned]=useState<string[]>([])
 const [chat,setChat]=useState(''),[messages,setMessages]=useState<string[]>(['Salom! Men sening DINOVERSE yo‘ldoshingman. Qaysi dinozavr haqida bilmoqchisan?'])
 const [notice,setNotice]=useState('')
 const user=(window as any).Telegram?.WebApp?.initDataUnsafe?.user
 const displayName=user?.first_name||'Sayohatchi'
 useEffect(()=>{const tg=(window as any).Telegram?.WebApp;tg?.ready?.();tg?.expand?.();tg?.setHeaderColor?.('#07130f');tg?.setBackgroundColor?.('#07130f')},[])
 const visible=useMemo(()=>creatures.filter(c=>(c.name+' '+c.latin).toLowerCase().includes(query.toLowerCase())&&(filter==='Barchasi'||c.type===filter)),[query,filter])
 const total=creatures.filter(c=>basket.includes(c.id)).reduce((s,c)=>s+c.price,0)
 const add=(id:string)=>{setBasket(old=>old.includes(id)?old:[...old,id]);setNotice('Katalog savatchasiga qo‘shildi');setTimeout(()=>setNotice(''),2200)}
 const buy=(id:string)=>{setOwned(old=>old.includes(id)?old:[...old,id]);setBasket(old=>old.filter(x=>x!==id));setNotice('Demo rejim: dinozavr kolleksiyangizga qo‘shildi');setTimeout(()=>setNotice(''),2600);setSelected(null)}
 const sendChat=()=>{if(!chat.trim())return;setMessages(old=>[...old,'Siz: '+chat.trim(),'Dino AI: Qiziqarli savol! Men hozircha demo suhbat rejimidaman. Haqiqiy AI suhbatini ulash uchun alohida server va AI kaliti kerak bo‘ladi.']);setChat('')}
 const nav:[Tab,string,any][]=[['world','Olam',Globe2],['talk','Suhbat',MessageCircle],['owned','Meninglarim',PawPrint],['friends','Do‘stlar',Users],['battle','Jang',Swords]]
 return <main className="app-shell">
  <header className="topbar"><div className="brand"><span className="brand-mark">D</span><span>DINO<span>VERSE</span></span></div><div className="user-pill"><i/> {displayName}</div></header>
  {tab==='world'&&<>
   <section className="world-hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={13}/> THE LOST WORLD · EST. 66M YEARS AGO</div><h1>Qadimgi dunyo.<br/><em>Yangi afsona.</em></h1><p>O‘zingning tarixdan oldingi olamingni kashf et. Dinozavrlarni o‘rgan, kolleksiyangni tuz va sarguzashtga qo‘shil.</p><div className="hero-metrics"><div><b>30+</b><span>JONZOT TURI</span></div><div><b>2K</b><span>YUKORI ANIQLIK</span></div><div><b>05</b><span>OLAM BO‘LIMI</span></div></div></div><div className="hero-visual"><DinoImage title="Tyrannosaurus rex" className="hero-dino"/><div className="hero-chip">01 / ALPHA PREDATOR</div></div></section>
   <section className="catalog"><div className="section-head"><div><div className="eyebrow">DINOVERSE DATABASE</div><h2>Qadimgi mavjudotlar</h2><p className="subline">30 turdan o‘zingga mosini tanla</p></div><button className="basket-button" onClick={()=>setTab('owned')}><ShoppingBag size={17}/> Kolleksiya <b>{owned.length}</b></button></div>
   <div className="filters"><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Dinozavr qidirish..."/></div>{['Barchasi','Yirtqich','O‘txo‘r','Uchuvchi','Suv yirtqichi'].map(x=><button key={x} className={filter===x?'filter active':'filter'} onClick={()=>setFilter(x)}>{x}</button>)}</div>
   <div className="creature-grid">{visible.map(c=><article className="creature-card" key={c.id} onClick={()=>setSelected(c)}><div className="card-image"><DinoImage title={c.wiki}/><span className={'rarity '+c.rarity.toLowerCase()}>{c.rarity}</span><span className="card-type">{c.type}</span></div><div className="card-body"><div className="card-era">{c.era}</div><h3>{c.name}</h3><i>{c.latin}</i><div className="card-power"><span>KUCH</span><div><b style={{width:c.power+'%'}}/></div><strong>{c.power}</strong></div><div className="card-foot"><strong>{c.price} <small>TON</small></strong><button onClick={e=>{e.stopPropagation();add(c.id)}}>{basket.includes(c.id)?'Tanlandi':'Tanlash'} <ChevronRight size={15}/></button></div></div></article>)}</div>
   </section>
  </>}
  {tab==='talk'&&<section className="feature-page"><div className="eyebrow">DINO INTELLIGENCE</div><h1>Dinozavring bilan <em>suhbatlash.</em></h1><p className="feature-lead">Uning fe’l-atvori, davri, ovqatlanishi va qadimgi hayoti haqida so‘ra.</p><div className="chat-window"><div className="chat-head"><div className="avatar"><MessageCircle/></div><div><b>Dino AI</b><small>Virtual suhbat · demo</small></div><span className="online-tag">ONLINE</span></div><div className="chat-messages">{messages.map((m,i)=><div className={m.startsWith('Siz:')?'bubble mine':'bubble'} key={i}>{m}</div>)}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();sendChat()}}><input value={chat} onChange={e=>setChat(e.target.value)} placeholder="Dinozavringdan nimani so‘raysan?"/><button><Send size={17}/></button></form></div><div className="feature-note"><Sparkles size={17}/> Hozircha suhbat demo rejimida. Keyingi bosqichda AI API bilan jonli muloqot ulanadi.</div></section>}
  {tab==='owned'&&<section className="feature-page"><div className="eyebrow">YOUR PRIVATE COLLECTION</div><h1>Mening <em>dinozavrlarim.</em></h1><p className="feature-lead">Senga tegishli mavjudotlar shu yerda ko‘rinadi.</p>{owned.length?<div className="creature-grid">{creatures.filter(c=>owned.includes(c.id)).map(c=><article className="creature-card" key={c.id} onClick={()=>setSelected(c)}><div className="card-image"><DinoImage title={c.wiki}/></div><div className="card-body"><h3>{c.name}</h3><span className="owned-tag"><Shield size={13}/> Kolleksiyangda</span></div></article>)}</div>:<div className="empty-state"><PawPrint size={35}/><h2>Hali dinozavring yo‘q</h2><p>Olamdan birinchi mavjudotingni tanla va kolleksiyangni yarat.</p><button className="primary-btn" onClick={()=>setTab('world')}>Olamni kashf et <ChevronRight size={16}/></button></div>}</section>}
  {tab==='friends'&&<section className="feature-page"><div className="eyebrow">COMMUNITY NETWORK</div><h1>Olamdagi <em>do‘stlaring.</em></h1><p className="feature-lead">Boshqa sayohatchilarni top, ularning kolleksiyalarini ko‘r.</p><div className="empty-state"><Users size={36}/><h2>Do‘stlar olami</h2><p>Do‘st qo‘shish, profil ko‘rish va taklif yuborish uchun foydalanuvchi akkauntlari bazasi kerak.</p><span className="coming-tag">COMMUNITY · KEYINGI BOSQICH</span></div></section>}
  {tab==='battle'&&<section className="feature-page"><div className="eyebrow">ARENA OF THE ANCIENTS</div><h1>Jang <em>maydoni.</em></h1><p className="feature-lead">Dinozavrlaring kuchini sinab ko‘r. G‘alaba strategiya va kuchga bog‘liq.</p><div className="battle-panel"><DinoImage title="Tyrannosaurus rex" className="battle-dino"/><div className="versus">VS</div><div className="arena-lock"><Swords size={32}/><b>ARENA</b><span>Jang tizimi hali ulanmagan</span><small>Onlayn janglar uchun server, o‘yin qoidalari va matchmaking kerak.</small></div></div><button className="primary-btn" onClick={()=>setTab('owned')}>Dinozavr tanlash <ChevronRight size={16}/></button></section>}
  <nav className="bottom-nav">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'nav-item active':'nav-item'} onClick={()=>setTab(id)}><Icon size={19}/><span>{label}</span></button>)}</nav>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><section className="detail-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><DinoImage title={selected.wiki} className="detail-dino"/><div className="eyebrow">{selected.rarity} · {selected.type}</div><h2>{selected.name}</h2><i>{selected.latin}</i><p>{selected.description}</p><div className="detail-price"><span>Namuna katalog narxi</span><b>{selected.price} TON</b></div><button className="add-button wide" onClick={()=>buy(selected.id)}>Demo kolleksiyaga qo‘shish <ChevronRight size={17}/></button><small className="disclaimer">Haqiqiy xarid va TON Connect hali ulanmagan.</small></section></div>}
  {notice&&<div className="toast">{notice}</div>}
 </main>
}
