import { useEffect, useMemo, useState } from 'react'
import { Search, ShoppingBag, Wallet, ChevronRight, ArrowLeft, Sparkles, ShieldCheck, X, Menu } from 'lucide-react'
import './style.css'

type Creature = {
  id: string; name: string; latin: string; era: string; type: string
  price: number; power: number; rarity: string; description: string
  image: string; credit: string
}

const creatures: Creature[] = [
  {
    id:'rex', name:'T-Rex', latin:'Tyrannosaurus rex', era:'Bo‘r davri · 68–66 mln yil avval',
    type:'Yirtqich', price:12, power:98, rarity:'LEGENDARY',
    description:'Kuchli jag‘, o‘tkir tishlar va muvozanat uchun uzun dum. DINOVERSE kolleksiyasining eng qudratli yirtqichi.',
    image:'https://commons.wikimedia.org/wiki/Special:FilePath/Tyrannosaurus_from_Hartman.jpg?width=1100',
    credit:'Mariomassone · CC BY-SA 4.0'
  },
  {
    id:'trike', name:'Triceratops', latin:'Triceratops prorsus', era:'Bo‘r davri · 68–66 mln yil avval',
    type:'O‘txo‘r', price:8, power:86, rarity:'EPIC',
    description:'Uchta shoxi va katta suyak qalqoni bilan o‘zini himoya qilgan. Mustahkam va chidamli o‘txo‘r.',
    image:'https://commons.wikimedia.org/wiki/Special:FilePath/Triceratops_prorsus.png?width=1100',
    credit:'Connor Ashbridge · CC BY 4.0'
  },
  {
    id:'brachio', name:'Brachiosaurus', latin:'Brachiosaurus altithorax', era:'Yura davri · 154–150 mln yil avval',
    type:'O‘txo‘r', price:10, power:92, rarity:'EPIC',
    description:'Uzun old oyoqlari va baland bo‘yni bilan daraxtlarning yuqori shoxlaridagi barglarni yegan ulkan sauropod.',
    image:'https://commons.wikimedia.org/wiki/Special:FilePath/Brachiosaurus_NT_new.jpg?width=1100',
    credit:'Nobu Tamura · CC BY-SA'
  },
  {
    id:'raptor', name:'Velociraptor', latin:'Velociraptor mongoliensis', era:'Bo‘r davri · 75–71 mln yil avval',
    type:'Yirtqich', price:6, power:74, rarity:'RARE',
    description:'Kichik, chaqqon va patlar bilan qoplangan dromaeosaur. Tezligi va ov strategiyasi bilan ajralib turadi.',
    image:'https://commons.wikimedia.org/wiki/Special:FilePath/Velociraptor_Restoration.png?width=1100',
    credit:'Fred Wierum · CC BY-SA 4.0'
  }
]

declare global { interface Window { Telegram?: any } }

export default function App() {
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('Barchasi')
  const [selected,setSelected] = useState<Creature|null>(null)
  const [basket,setBasket] = useState<string[]>([])
  const [showBasket,setShowBasket] = useState(false)
  const [notice,setNotice] = useState(false)
  const [imageErrors,setImageErrors] = useState<string[]>([])
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user
  const displayName = user?.first_name || 'Sayohatchi'

  useEffect(()=>{
    const tg=window.Telegram?.WebApp
    tg?.ready?.()
    tg?.expand?.()
    tg?.setHeaderColor?.('#071513')
    tg?.setBackgroundColor?.('#071513')
  },[])

  const visible = useMemo(()=>creatures.filter(c=>{
    const matches = (c.name+' '+c.latin).toLowerCase().includes(query.toLowerCase())
    return matches && (filter==='Barchasi' || c.type===filter)
  }),[query,filter])

  const add = (id:string) => {
    setBasket(old=>old.includes(id)?old:[...old,id])
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success')
  }
  const total = creatures.filter(c=>basket.includes(c.id)).reduce((s,c)=>s+c.price,0)

  return <main className="store">
    <header className="topbar">
      <div className="brand"><span className="brand-mark">D</span><span>DINO<span>VERSE</span></span></div>
      <div className="user-pill"><span className="online"/> {displayName}</div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={13}/> DIGITAL CREATURE COLLECTION</div>
        <h1>Qadimgi dunyo.<br/><em>Yangi egalari.</em></h1>
        <p>DINOVERSE kolleksiyasidan o‘zingga mos mavjudotni tanla. Har bir tur haqida bilib ol va TONdagi katalog narxini ko‘r.</p>
        <div className="hero-stats">
          <div><b>04</b><span>DINOSAURS</span></div>
          <div><b>TON</b><span>PRICE DISPLAY</span></div>
          <div><b>01</b><span>COLLECTION</span></div>
        </div>
      </div>
      <div className="hero-art">
        <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Tyrannosaurus_from_Hartman.jpg?width=1100" alt="Tyrannosaurus rex paleoart"/>
        <div className="hero-glow"/>
        <div className="hero-stamp">GENESIS<br/><b>COLLECTION</b></div>
      </div>
    </section>

    <section className="catalog">
      <div className="section-head">
        <div><div className="eyebrow">DINOVERSE MARKET</div><h2>Mavjudotlar katalogi</h2></div>
        <button className="basket-button" onClick={()=>setShowBasket(true)}><ShoppingBag size={17}/> Savatcha <b>{basket.length}</b></button>
      </div>
      <div className="filters">
        <div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Dinozavr qidirish..."/></div>
        {['Barchasi','Yirtqich','O‘txo‘r'].map(x=><button key={x} className={filter===x?'filter active':'filter'} onClick={()=>setFilter(x)}>{x}</button>)}
      </div>

      <div className="creature-list">
        {visible.map((c,i)=><article className="creature-row" key={c.id}>
          <div className="creature-image">
            {!imageErrors.includes(c.id)
              ? <img src={c.image} alt={c.name} loading={i>1?'lazy':'eager'} onError={()=>setImageErrors(old=>[...old,c.id])}/>
              : <div className="image-fallback"><Sparkles size={24}/><span>{c.name}</span></div>}
            <span className={'rarity '+c.rarity.toLowerCase()}>{c.rarity}</span>
          </div>
          <div className="creature-info">
            <div className="creature-type">{c.type} <span>•</span> {c.era}</div>
            <h3>{c.name}</h3>
            <i>{c.latin}</i>
            <p>{c.description}</p>
            <div className="power-line"><span>QUVVAT</span><div><span style={{width:c.power+'%'}}/></div><b>{c.power}</b></div>
            <small className="credit">Rasm: {c.credit}</small>
          </div>
          <div className="creature-buy">
            <span className="price-label">KATALOG NARXI</span>
            <strong>{c.price} <small>TON</small></strong>
            <button className={basket.includes(c.id)?'add-button added':'add-button'} onClick={()=>add(c.id)}>
              {basket.includes(c.id)?'Tanlandi':'Tanlash'} <ChevronRight size={16}/>
            </button>
            <button className="details-link" onClick={()=>setSelected(c)}>Batafsil ma’lumot</button>
          </div>
        </article>)}
        {visible.length===0 && <div className="empty">Bu nomdagi dinozavr topilmadi.</div>}
      </div>
    </section>

    <footer><div className="brand"><span className="brand-mark">D</span><span>DINO<span>VERSE</span></span></div><p>Qadimgi dunyo yangi sarguzashtlar uchun uyg‘onadi.</p><small>TON narxlari hozircha namuna. Xarid va TON Connect hali ulanmagan.</small></footer>

    {selected && <div className="overlay" onClick={()=>setSelected(null)}><section className="detail-modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setSelected(null)}><X/></button>
      <img src={selected.image} alt={selected.name}/>
      <div className="eyebrow">{selected.rarity} CREATURE</div><h2>{selected.name}</h2><i>{selected.latin}</i><p>{selected.description}</p>
      <div className="detail-price"><span>Namuna katalog narxi</span><b>{selected.price} TON</b></div>
      <button className="add-button wide" onClick={()=>{add(selected.id);setSelected(null)}}>Savatchaga qo‘shish <ChevronRight size={17}/></button>
    </section></div>}

    {showBasket && <div className="overlay" onClick={()=>setShowBasket(false)}><section className="basket-modal" onClick={e=>e.stopPropagation()}>
      <button className="close" onClick={()=>setShowBasket(false)}><X/></button>
      <div className="eyebrow">YOUR COLLECTION</div><h2>Savatcha</h2>
      {basket.length===0?<p>Hozircha hech narsa tanlanmagan.</p>:creatures.filter(c=>basket.includes(c.id)).map(c=><div className="basket-item" key={c.id}><span>{c.name}</span><b>{c.price} TON</b><button onClick={()=>setBasket(old=>old.filter(id=>id!==c.id))}>O‘chirish</button></div>)}
      <div className="basket-total"><span>Jami katalog qiymati</span><b>{total} TON</b></div>
      <div className="payment-note"><Wallet size={18}/> TON orqali to‘lov keyingi bosqichda ulanadi. Hozircha bu faqat katalog savatchasi.</div>
    </section></div>}
  </main>
}
