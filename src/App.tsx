import { useMemo, useState } from 'react';
import { Compass, Plus, MessageCircle, UserRound, MapPin, Globe2, SlidersHorizontal, Heart, Users, Sparkles, X, Send } from 'lucide-react';

type Plan = { id:number; title:string; kind:string; place:string; time:string; people:number; vibe:string; host:string; initials:string; color:string };
const initialPlans: Plan[] = [
  {id:1,title:'One drink, no big plan',kind:'Casual drinks',place:'Le Marais · Paris',time:'Tonight · 20:30',people:3,vibe:'Easygoing',host:'Camille',initials:'C',color:'#c48f9d'},
  {id:2,title:'Looking for people to dance',kind:'Night out',place:'Shoreditch · London',time:'Tonight · 22:00',people:5,vibe:'Energetic',host:'Jordan',initials:'J',color:'#8d9bbf'},
  {id:3,title:'Coffee and explore the city',kind:'Explore',place:'El Born · Barcelona',time:'Tomorrow · 11:00',people:2,vibe:'Curious',host:'Lucía',initials:'L',color:'#b69a78'},
  {id:4,title:'A table for good conversations',kind:'Dinner',place:'Trastevere · Rome',time:'Tonight · 19:45',people:4,vibe:'Friendly',host:'Matteo',initials:'M',color:'#8ca99a'}
];
const copy = {
  en:{eyebrow:'YOUR CITY. YOUR PEOPLE.',headline:'Good nights start with',accent:'“why not?”',sub:'Find people nearby, join a plan, or make one happen. No awkward introductions. Just real life.',discover:'Discover',create:'Create a plan',messages:'Messages',all:'Everything',friends:'Friendship',dating:'Dating',near:'Around the world',join:'Ask to join',joined:'Request sent',empty:'No plans in this filter yet.',city:'Search a city or place',createTitle:'Make something happen',planName:'What are you up for?',where:'Where?',when:'When?',category:'Type of plan',publish:'Publish plan',cancel:'Cancel',notice:'Demo preview · sample profiles and plans',people:'people going',welcome:'You are in the right place.'},
  fr:{eyebrow:'TA VILLE. TES RENCONTRES.',headline:'Les meilleures soirées commencent par',accent:'« pourquoi pas ? »',sub:'Trouve des personnes près de toi, rejoins une sortie ou lance la tienne. Sans pression. Dans la vraie vie.',discover:'Découvrir',create:'Créer une sortie',messages:'Messages',all:'Tout voir',friends:'Amitié',dating:'Rencontres',near:'Partout dans le monde',join:'Demander à rejoindre',joined:'Demande envoyée',empty:'Aucune sortie dans ce filtre pour le moment.',city:'Chercher une ville ou un lieu',createTitle:'Lance quelque chose',planName:'Tu as envie de quoi ?',where:'Où ?',when:'Quand ?',category:'Type de sortie',publish:'Publier la sortie',cancel:'Annuler',notice:'Aperçu démo · profils et sorties fictifs',people:'personnes participent',welcome:'Tu es au bon endroit.'}
};
export default function App(){
  const [lang,setLang]=useState<'en'|'fr'>('en');
  const t=copy[lang];
  const [tab,setTab]=useState('discover');
  const [filter,setFilter]=useState('all');
  const [city,setCity]=useState('');
  const [plans,setPlans]=useState(initialPlans);
  const [sent,setSent]=useState<number[]>([]);
  const [showCreate,setShowCreate]=useState(false);
  const [title,setTitle]=useState('');
  const [place,setPlace]=useState('');
  const [when,setWhen]=useState('Tonight · 20:30');
  const [kind,setKind]=useState('Casual drinks');
  const [toast,setToast]=useState('');
  const visible=useMemo(()=>plans.filter(p=>(filter==='all'||(filter==='friends'&&p.kind!=='Dating')||(filter==='dating'&&p.kind==='Dating'))&&(!city||`${p.place} ${p.title}`.toLowerCase().includes(city.toLowerCase()))),[plans,filter,city]);
  const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2400)};
  const createPlan=()=>{if(!title.trim()||!place.trim()){notify(lang==='fr'?'Ajoute une idée et un lieu.':'Add an idea and a place.');return;}setPlans([{id:Date.now(),title,kind,place,time:when,people:1,vibe:'Open-minded',host:'You',initials:'Y',color:'#c58b9b'},...plans]);setTitle('');setPlace('');setShowCreate(false);setTab('discover');notify(lang==='fr'?'Ta sortie est ajoutée à cet aperçu.':'Your plan was added to this preview.');};
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#" onClick={()=>setTab('discover')}>WHY NOT<span>.</span></a><div className="top-actions"><span className="live-dot"/> <span className="live-label">LIVE SOCIAL</span><button className="lang" onClick={()=>setLang(lang==='en'?'fr':'en')}><Globe2 size={15}/>{lang.toUpperCase()}</button><button className="avatar">A</button></div></header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={13}/>{t.eyebrow}</div><h1>{t.headline}<br/><em>{t.accent}</em></h1><p>{t.sub}</p><div className="hero-meta"><span><Users size={15}/> 18+ community</span><span><Globe2 size={15}/> Worldwide by design</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-core"><span>WHY</span><strong>NOT.</strong><small>MEET · GO · CONNECT</small></div><div className="float-tag tag-one">✦ meet someone new</div><div className="float-tag tag-two">↗ make a plan</div><div className="float-tag tag-three">♡ real life, real people</div></div></section>
      <div className="notice"><span className="notice-dot"/> {t.notice}</div>
      <section className="content">
        <div className="section-head"><div><div className="eyebrow muted">{t.near}</div><h2>{t.welcome}</h2></div><button className="filter-btn" onClick={()=>notify(lang==='fr'?'Filtres avancés bientôt disponibles.':'Advanced filters coming soon.')}><SlidersHorizontal size={16}/> <span>Filters</span></button></div>
        <div className="search-row"><div className="searchbox"><MapPin size={17}/><input value={city} onChange={e=>setCity(e.target.value)} placeholder={t.city}/><button onClick={()=>setCity('')}><X size={15}/></button></div><div className="filters">{[['all',t.all],['friends',t.friends],['dating',t.dating]].map(([v,label])=><button key={v} className={filter===v?'chip active':'chip'} onClick={()=>setFilter(v)}>{label}</button>)}</div></div>
        {tab==='discover'&&<div className="plan-grid">{visible.map(p=><article className="plan-card" key={p.id}><div className="card-top"><span className="kind">{p.kind}</span><button className="heart" onClick={()=>notify('Saved for later')}><Heart size={17}/></button></div><h3>{p.title}</h3><div className="plan-info"><span><MapPin size={14}/>{p.place}</span><span><Sparkles size={14}/>{p.time}</span></div><div className="card-bottom"><div className="host"><span className="host-avatar" style={{background:p.color}}>{p.initials}</span><div><b>{p.host}</b><small>{p.people} {t.people}</small></div></div><button className={sent.includes(p.id)?'join-btn sent':'join-btn'} onClick={()=>{setSent([...sent,p.id]);notify(lang==='fr'?'Demande envoyée (démo).':'Join request sent (demo).')}}>{sent.includes(p.id)?t.joined:t.join}</button></div></article>)}{visible.length===0&&<div className="empty">{t.empty}</div>}</div>}
        {tab==='messages'&&<div className="empty message-empty"><MessageCircle size={28}/><h3>{lang==='fr'?'Tes conversations commenceront ici':'Your conversations will live here'}</h3><p>{lang==='fr'?'Quand une demande sera acceptée, tu pourras discuter ici.':'Once a join request is accepted, you will be able to chat here.'}</p></div>}
      </section>
    </main>
    <nav className="bottom-nav"><button className={tab==='discover'?'selected':''} onClick={()=>setTab('discover')}><Compass/><span>{t.discover}</span></button><button onClick={()=>setShowCreate(true)} className="create-nav"><span className="plus"><Plus/></span><span>{t.create}</span></button><button className={tab==='messages'?'selected':''} onClick={()=>setTab('messages')}><MessageCircle/><span>{t.messages}</span></button><button onClick={()=>notify(lang==='fr'?'Profil bientôt disponible.':'Profile coming soon.')}><UserRound/><span>Profile</span></button></nav>
    {showCreate&&<div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow muted">MAKE IT HAPPEN</div><h2>{t.createTitle}</h2></div><button className="close" onClick={()=>setShowCreate(false)}><X/></button></div><label>{t.planName}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Drinks and good vibes"/></label><label>{t.where}<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="City · neighbourhood · venue"/></label><label>{t.when}<input value={when} onChange={e=>setWhen(e.target.value)}/></label><label>{t.category}<select value={kind} onChange={e=>setKind(e.target.value)}><option>Casual drinks</option><option>Night out</option><option>Dinner</option><option>Explore</option><option>Friendship</option><option>Dating</option></select></label><p className="safety-note">18+ only · Your exact location is never displayed in this demo.</p><div className="modal-actions"><button className="cancel" onClick={()=>setShowCreate(false)}>{t.cancel}</button><button className="primary" onClick={createPlan}>{t.publish}<Send size={15}/></button></div></div></div>}
    {toast&&<div className="toast">{toast}</div>}
    <footer>WHY NOT. <span>·</span> MEET. GO. CONNECT. <span>·</span> BUILT FOR REAL-LIFE CONNECTIONS</footer>
  </div>
}
