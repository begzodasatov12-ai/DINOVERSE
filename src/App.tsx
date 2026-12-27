import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Sky, Stars, Html, OrbitControls, useGLTF, useAnimations } from '@react-three/drei'
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Compass, FlaskConical, Swords, Bot, Map, Users, Backpack, MessageCircle, X, Zap, Globe2 } from 'lucide-react'

type Dino = { id: string; name: string; kind: string; color: string; x: number; z: number; power: number; note: string }
const dinos: Dino[] = [
  { id:'rex', name:'REX', kind:'Tyrannosaurus', color:'#b77b45', x:-4, z:-5, power:96, note:'Kuchli va hududini himoya qiluvchi yirtqich.' },
  { id:'trika', name:'TRIKA', kind:'Triceratops', color:'#91a56b', x:4, z:-5, power:78, note:'Mustahkam himoya va kuchli zarba.' },
  { id:'spino', name:'SPINO', kind:'Spinosaurus', color:'#4c9c9a', x:5, z:4, power:88, note:'Suv bo‘yida yashashga moslashgan.' },
  { id:'raptor', name:'RAPTOR', kind:'Velociraptor', color:'#c5a65c', x:-5, z:4, power:66, note:'Tezkor, ziyrak va chaqqon.' }
]

const DINO_ASSETS: Record<string,string> = {
  rex: 'https://mint.gg/api/moving-packs/free/tyrannosaurus-rex',
  raptor: 'https://mint.gg/api/moving-packs/free/velociraptor',
  spino: 'https://mint.gg/free-3d-models/download/spinosaurus.glb',
  trika: 'https://mint.gg/free-3d-models/download/triceratops.glb'
}

class ModelBoundary extends Component<{ children:React.ReactNode; fallback:React.ReactNode },{ failed:boolean }> {
  state={failed:false}
  static getDerivedStateFromError(){ return {failed:true} }
  render(){ return this.state.failed ? this.props.fallback : this.props.children }
}

function DinoFallback({ d, onPick }: { d:Dino; onPick:(d:Dino)=>void }) {
  const tall=d.id==='rex'?1.35:d.id==='spino'?1.2:.85
  return <group position={[d.x,0,d.z]} onClick={(e)=>{e.stopPropagation();onPick(d)}}>
    <mesh position={[0,tall*.62,0]} castShadow><sphereGeometry args={[tall*.62,20,14]}/><meshStandardMaterial color={d.color} roughness={.88}/></mesh>
    <mesh position={[0,tall*.72,-tall*.72]} rotation={[.12,0,0]} castShadow><coneGeometry args={[tall*.2,tall*1.35,12]}/><meshStandardMaterial color={d.color}/></mesh>
    <mesh position={[0,tall*.9,tall*.48]} castShadow><sphereGeometry args={[tall*.28,16,12]}/><meshStandardMaterial color={d.color}/></mesh>
    {[-.34,.34].map((x)=><mesh key={x} position={[x,tall*.22,0]} castShadow><capsuleGeometry args={[tall*.12,tall*.48,5,8]}/><meshStandardMaterial color={d.color}/></mesh>)}
    <mesh position={[0,tall*.62,tall*.96]}><sphereGeometry args={[.07,8,8]}/><meshBasicMaterial color="#111b16"/></mesh>
  </group>
}

function DinoModel({ d, onPick }: { d:Dino; onPick:(d:Dino)=>void }) {
  const ref = useRef<THREE.Group>(null)
  const [hover,setHover] = useState(false)
  const url = DINO_ASSETS[d.id] || DINO_ASSETS.rex
  const gltf = useGLTF(url)
  const model = useMemo(()=>gltf.scene.clone(true),[gltf.scene])
  const { actions, names } = useAnimations(gltf.animations, ref)
  const bounds = useMemo(()=>{
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    return { size, center, minY: box.min.y }
  },[model])
  useEffect(()=>{
    const preferred = names.find(n=>/idle|walk/i.test(n)) || names[0]
    if(preferred) actions[preferred]?.reset().fadeIn(.25).play()
    return ()=>{ Object.values(actions).forEach(a=>a?.fadeOut(.15)) }
  },[actions,names])
  useFrame((state)=>{
    if(!ref.current) return
    const t=state.clock.elapsedTime, phase=d.x*.7+d.z*.4
    ref.current.position.set(d.x+Math.sin(t*.12+phase)*.7,0,d.z+Math.cos(t*.12+phase)*.55)
    ref.current.rotation.y=Math.atan2(Math.cos(t*.12+phase),-Math.sin(t*.12+phase))
  })
  const targetHeight = d.id==='rex'?2.8:d.id==='spino'?2.55:d.id==='trika'?1.65:1.45
  const scale = targetHeight / Math.max(bounds.size.y,0.01)
  return <group ref={ref} position={[d.x,0,d.z]} onClick={(e)=>{e.stopPropagation();onPick(d)}} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
    <group scale={scale} position={[-bounds.center.x*scale,-bounds.minY*scale,-bounds.center.z*scale]}>
      <primitive object={model} />
    </group>
    {hover && <Html position={[0,targetHeight+0.35,0]} center distanceFactor={12}><div className="world-label">{d.name}<small>{d.kind}</small></div></Html>}
  </group>
}
function World({ onPick, move }: { onPick:(d:Dino)=>void; move:THREE.Vector2 }) {
  const player = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3(0,0,0))
  const destination = useRef<THREE.Vector3|null>(null)
  const controls = useRef<any>(null)
  const trees = useMemo(()=>Array.from({length:42},(_,i)=>{ const angle=i*2.399, radius=11+(i%6)*1.8; return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,s:.72+(i%5)*.13} }),[])
  useFrame((_,dt)=>{
    if(player.current){
      const p=player.current.position
      if(move.length()>0.08){ p.x += move.x*dt*4.2; p.z += move.y*dt*4.2; destination.current=null; player.current.rotation.y=Math.atan2(move.x,move.y) }
      else if(destination.current) {
        const dx=destination.current.x-p.x, dz=destination.current.z-p.z, distance=Math.hypot(dx,dz)
        if(distance<0.25) destination.current=null
        else { p.x += dx/distance*dt*3.2; p.z += dz/distance*dt*3.2; player.current.rotation.y=Math.atan2(dx,dz) }
      }
      p.x=THREE.MathUtils.clamp(p.x,-22,22); p.z=THREE.MathUtils.clamp(p.z,-22,22)
      const nextTarget=new THREE.Vector3(p.x,p.y,p.z), delta=nextTarget.clone().sub(target.current)
      if(controls.current){ controls.current.target.copy(nextTarget); camera.position.add(delta); controls.current.update() }
      target.current.copy(nextTarget)
    }
  })
  return <>
    <Sky sunPosition={[30,12,10]} turbidity={7} rayleigh={1.5}/>
    <Stars radius={90} depth={35} count={700} factor={2} fade />
    <ambientLight intensity={1.1}/>
    <directionalLight position={[12,18,8]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]}/>
    <fog attach="fog" args={['#a8c9a9',34,72]}/>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow onClick={(e)=>{e.stopPropagation();destination.current=new THREE.Vector3(e.point.x,0,e.point.z)}}><planeGeometry args={[100,100]}/><meshStandardMaterial color="#568b5d" roughness={1}/></mesh>
    <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={4} maxDistance={13} minPolarAngle={0.25} maxPolarAngle={Math.PI/2.05} />
    <mesh rotation={[-Math.PI/2,0,0]} position={[3,.015,2]}><circleGeometry args={[5.5,48]}/><meshStandardMaterial color="#4d9eaa" roughness={.28}/></mesh>
    <mesh position={[3,.05,2]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[5.5,6.2,48]}/><meshStandardMaterial color="#b7c58a"/></mesh>
    {trees.map((t,i)=><group key={i} position={[t.x,0,t.z]} scale={t.s}><mesh position={[0,.75,0]} castShadow><cylinderGeometry args={[.16,.25,1.5,7]}/><meshStandardMaterial color="#59452e"/></mesh><mesh position={[0,2,0]} castShadow><coneGeometry args={[1.15,2.7,7]}/><meshStandardMaterial color={i%3===0?'#315e3c':'#39764a'}/></mesh></group>)}
    <group position={[-13,0,-12]}><mesh position={[0,1.2,0]}><cylinderGeometry args={[1.5,2,2.4,8]}/><meshStandardMaterial color="#b8c7bb" metalness={.45}/></mesh><mesh position={[0,2.6,0]}><sphereGeometry args={[.8,16,12]}/><meshStandardMaterial color="#4cc4b4" emissive="#1c7069" emissiveIntensity={.7}/></mesh><Html position={[0,3.8,0]} center><div className="poi-label">EVOLUTION LAB</div></Html></group>
    <group position={[13,0,-12]}><mesh position={[0,1.5,0]}><cylinderGeometry args={[3,3,3,12]}/><meshStandardMaterial color="#4b5961" metalness={.5}/></mesh><mesh position={[0,3.2,0]}><torusGeometry args={[2.1,.16,8,32]}/><meshStandardMaterial color="#d69a50" emissive="#7b411d" emissiveIntensity={.5}/></mesh><Html position={[0,4.2,0]} center><div className="poi-label">BATTLE ARENA</div></Html></group>
    {dinos.map(d=><ModelBoundary key={d.id} fallback={<DinoFallback d={d} onPick={onPick}/>}><Suspense fallback={<DinoFallback d={d} onPick={onPick}/>}><DinoModel d={d} onPick={onPick}/></Suspense></ModelBoundary>)}
    <group ref={player} position={[0,0,0]}>
      <mesh castShadow position={[0,.98,0]} scale={[.48,.62,.3]}><capsuleGeometry args={[.45,.7,6,12]}/><meshStandardMaterial color="#263e55" roughness={.7}/></mesh>
      <mesh castShadow position={[0,1.68,0]}><sphereGeometry args={[.29,18,14]}/><meshStandardMaterial color="#c99570" roughness={.8}/></mesh>
      <mesh castShadow position={[0,1.92,-.015]}><sphereGeometry args={[.3,16,10,0,Math.PI*2,0,Math.PI*.48]}/><meshStandardMaterial color="#24323b" roughness={.9}/></mesh>
      <mesh castShadow position={[-.52,1.05,0]} rotation={[0,0,-.16]}><capsuleGeometry args={[.12,.55,5,8]}/><meshStandardMaterial color="#c99570"/></mesh>
      <mesh castShadow position={[.52,1.05,0]} rotation={[0,0,.16]}><capsuleGeometry args={[.12,.55,5,8]}/><meshStandardMaterial color="#c99570"/></mesh>
      <mesh castShadow position={[-.2,.35,0]}><capsuleGeometry args={[.14,.55,5,8]}/><meshStandardMaterial color="#283b4c"/></mesh>
      <mesh castShadow position={[.2,.35,0]}><capsuleGeometry args={[.14,.55,5,8]}/><meshStandardMaterial color="#283b4c"/></mesh>
      <mesh position={[0,1.72,.26]}><sphereGeometry args={[.045,8,8]}/><meshBasicMaterial color="#172b2b"/></mesh>
      <mesh position={[.1,1.72,.24]}><sphereGeometry args={[.045,8,8]}/><meshBasicMaterial color="#172b2b"/></mesh>
      <mesh position={[0,2.02,0]}><torusGeometry args={[.22,.045,8,16]}/><meshStandardMaterial color="#67dfc2" emissive="#1a6658" emissiveIntensity={.5}/></mesh>
    </group>
    <Suspense fallback={null}><Environment preset="forest"/></Suspense>
  </>
}

export default function App(){
  const [picked,setPicked]=useState<Dino|null>(null)
  const [move,setMove]=useState(new THREE.Vector2())
  const [panel,setPanel]=useState('')
  const [dragging,setDragging]=useState(false)
  const name=window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Sayohatchi'
  const updateJoy=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/(r.width/2),y=(e.clientY-(r.top+r.height/2))/(r.height/2);setMove(new THREE.Vector2(THREE.MathUtils.clamp(x,-1,1),THREE.MathUtils.clamp(y,-1,1)))}
  const stopJoy=()=>{setDragging(false);setMove(new THREE.Vector2())}
  useEffect(()=>{if(!dragging)return;const up=()=>stopJoy();window.addEventListener('pointerup',up);return()=>window.removeEventListener('pointerup',up)},[dragging])
  return <main className="app-shell">
    <Canvas shadows camera={{position:[0,10,14],fov:48}} dpr={[1,1.5]}><World onPick={setPicked} move={move}/></Canvas>
    <header className="topbar"><div className="brand"><Globe2 size={19}/><span>DINO<span className="mint">VERSE</span></span></div><div className="player-chip"><span className="online-dot"/> {name} <b>LVL 1</b></div></header>
    <div className="coordinates">SECTOR 01 · JUNGLE VALLEY <span>● WORLD ONLINE · V0.2</span></div>
    <div className="right-tools"><button onClick={()=>setPanel('map')} aria-label="Xarita"><Map/></button><button onClick={()=>setPanel('friends')} aria-label="Do‘stlar"><Users/></button><button onClick={()=>setPanel('inventory')} aria-label="Inventar"><Backpack/></button></div>
    <div className="bottom-nav"><button onClick={()=>setPanel('lab')}><FlaskConical/><span>LAB</span></button><button onClick={()=>setPanel('arena')}><Swords/><span>ARENA</span></button><button onClick={()=>setPanel('robots')}><Bot/><span>ROBOTS</span></button><button onClick={()=>setPanel('chat')}><MessageCircle/><span>CHAT</span></button></div>
    <div className="joystick-zone" onPointerDown={e=>{setDragging(true);(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);updateJoy(e)}} onPointerMove={e=>dragging&&updateJoy(e)} onPointerUp={stopJoy} onPointerCancel={stopJoy}><div className="joy-base"><div className="joy-knob" style={{transform:`translate(${move.x*23}px,${move.y*23}px)`}}/></div><small>MOVE</small></div>
    <div className="action-buttons"><button className="jump" onClick={()=>setPanel('action')}><Zap size={19}/></button><button className="run" onPointerDown={()=>setMove(new THREE.Vector2(0,-1))} onPointerUp={()=>setMove(new THREE.Vector2())}>RUN</button></div>
    <div className="hint">Joystick bilan yuring · Sayyora bo‘ylab dinozavrlarni tanlang</div>
    {picked && <div className="dino-card"><button className="close" onClick={()=>setPicked(null)}><X size={17}/></button><div className="dino-kicker">WILD CREATURE · DISCOVERED</div><h2>{picked.name}</h2><div className="dino-kind">{picked.kind}</div><p>{picked.note}</p><div className="power"><span>POWER</span><b>{picked.power}/100</b></div><button className="primary" onClick={()=>setPanel('chat')}>MULOQOTNI BOSHLASH</button></div>}
    {panel && <div className="modal-backdrop" onClick={()=>setPanel('')}><section className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setPanel('')}><X/></button><div className="dino-kicker">DINOVERSE SYSTEM</div><h2>{({lab:'Evolution Laboratory',arena:'Battle Arena',robots:'Robot District',chat:'World Chat',map:'Planet Map',friends:'Friends',inventory:'Inventory',action:'Action'} as Record<string,string>)[panel]}</h2><p>{({lab:'Bu yerda kelajakda yangi fantastik mavjudotlar yaratish va genetik tajribalar o‘tkazish mumkin bo‘ladi.',arena:'PVP jang maydoni. Multiplayer janglar keyingi server bosqichida ulanadi.',robots:'Robot yasash, tayyor robotlarni xarid qilish va o‘yinchilar bilan almashish hududi.',chat:'Sayyora aholisi bilan suhbat. Jonli chat server integratsiyasidan keyin ulanadi.',map:'Jungle Valley · Crystal Lake · Dino City · Evolution Lab · Battle Island · Robot District',friends:'Do‘stlar va sayyoradagi boshqa sayohatchilar.',inventory:'Hozircha inventar prototip rejimida.',action:'Harakat va o‘zaro aloqa funksiyalari keyingi bosqichlarda kengayadi.'} as Record<string,string>)[panel]}</p><div className="modal-tag">PROTOTYPE MODULE · COMING ONLINE</div></section></div>}
    <div className="crosshair"><Compass size={15}/></div>
  </main>
}
