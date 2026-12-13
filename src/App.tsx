
import {useMemo,useState} from 'react';
import {Compass,MapPin,MessageCircle,UserRound,Plus,Globe2,Search,Heart,Users,Clock3,Sparkles,X,Send,ArrowUpRight} from 'lucide-react';

type Plan={id:number,title:string,city:string,area:string,time:string,kind:string,count:number,host:string,initials:string,color:string};

const seed:Plan[]=[
{id:1,title:'Sunset drinks & new faces',city:'Paris, France',area:'Le Marais',time:'Ce soir · 20:30',kind:'Verres',count:3,host:'Camille',initials:'C',color:'#f5a6b8'},
{id:2,title:'Let’s dance till late',city:'London, UK',area:'Shoreditch',time:'Ce soir · 22:00',kind:'Sortie',count:5,host:'Jordan',initials:'J',color:'#b8a5ff'},
{id:3,title:'Café, balade & découverte',city:'Barcelona, Spain',area:'El Born',time:'Demain · 11:00',kind:'Découverte',count:2,host:'Lucía',initials:'L',color:'#ffc77d'},
{id:4,title:'Dîner et belles rencontres',city:'Rome, Italy',area:'Trastevere',time:'Ce soir · 19:45',kind:'Dîner',count:4,host:'Matteo',initials:'M',color:'#9bd8c2'}];

export default function App(){
const [lang,setLang]=useState<'fr'|'en'>('fr'),[tab,setTab]=useState('discover'),[filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[plans,setPlans]=useState(seed),[sent,setSent]=useState<number[]>([]),[liked,setLiked]=useState<number[]>([]),[modal,setModal]=useState(false),[idea,setIdea]=useState(''),[place,setPlace]=useState(''),[time,setTime]=useState('Ce soir · 20:30'),[kind,setKind]=useState('Verres'),[toast,setToast]=useState('');

const fr=lang==='fr';
const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2200)};

const shown=useMemo(()=>plans.filter(p=>(!query||`${p.city} ${p.area} ${p.title}`.toLowerCase().includes(query.toLowerCase()))&&(filter==='all'||(filter==='friends'&&p.kind!=='Dating')||(filter==='dating'&&p.kind==='Dating'))),[plans,query,filter]);

const publish=()=>{
if(!idea.trim()||!place.trim()){notify(fr?'Ajoute une idée et une ville.':'Add an idea and a city.');return}
setPlans([{id:Date.now(),title:idea,city:place,area:place.split(',')[0],time,kind,count:1,host:'Toi',initials:'T',color:'#f5a6b8'},...plans]);
setIdea('');setPlace('');setModal(false);setTab('discover');
notify(fr?'Sortie ajoutée à cet aperçu.':'Plan added to preview.')
};

return <div className="wn">
<header>
<a className="logo" onClick={()=>setTab('discover')}>WHY NOT<span>.</span></a>
<div className="right">
<span className="world"><Globe2 size={14}/> WORLDWIDE</span>
<button className="lang" onClick={()=>setLang(fr?'en':'fr')}>{lang.toUpperCase()}⌄</button>
<button className="avatar">A</button>
</div>
</header>

<main>
<section className="hero">
<div>
<div className="kicker">✳ {fr?'TA PROCHAINE HISTOIRE COMMENCE ICI':'YOUR NEXT STORY STARTS HERE'}</div>
<h1>{fr?'Et si on disait':'Make room for'}<br/><em>{fr?'« pourquoi pas ? »':'“why not?”'}</em></h1>
<p>{fr?'Rencontre du monde, trouve ta tribu et transforme les « peut-être » en sorties. Où que tu sois.':'Meet people, find your people, and turn “maybe” into plans. Wherever you are.'}</p>
<div className="actions">
<button className="primary" onClick={()=>document.getElementById('discover')?.scrollIntoView({behavior:'smooth'})}>{fr?'Découvrir':'Discover'} <ArrowUpRight size={16}/></button>
<button className="secondary" onClick={()=>setModal(true)}><Plus size={16}/>{fr?'Créer une sortie':'Create a plan'}</button>
</div>
<div className="meta"><span>● 18+ community</span><span><Globe2 size={14}/> One world, many plans</span></div>
</div>

<div className="visual">
<div className="pinkblob"/><div className="purpleblob"/><div className="orangeblob"/>
<div className="burst"><b>WHY<br/>NOT<span>!</span></b><small>MEET · GO · CONNECT</small></div>
<div className="float f1">✦ SAY YES TO LIFE</div>
<div className="float f2">YOUR CITY IS YOUR PLAYGROUND ↗</div>
<div className="floatcard fc1">🌸 <b>Paris tonight?</b><small>3 people · 20:30</small></div>
<div className="floatcard fc2">💜 <b>Let’s go dancing!</b><small>London · 22:00</small></div>
</div>
</section>

<div className="notice">● {fr?'APERÇU · PERSONNES ET SORTIES FICTIVES':'PREVIEW · SAMPLE PEOPLE AND PLANS'}</div>

<section id="discover" className="discover">
<div className="sectionhead">
<div><small>{fr?'ÇA SE PASSE PARTOUT DANS LE MONDE':'HAPPENING AROUND THE WORLD'}</small><h2>{fr?'Des sorties qui donnent envie':'Plans worth saying yes to'} ✨</h2></div>
<button className="filter" onClick={()=>notify('Filtres supplémentaires bientôt')}>☷</button>
</div>

<div className="searchrow">
<label><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={fr?'Chercher une ville dans le monde':'Search any city in the world'}/><MapPin size={16}/></label>
<div className="chips">
{[['all',fr?'Pour toi':'For you'],['friends',fr?'Amitié':'Friendship'],['dating',fr?'Rencontres':'Dating']].map(([v,l])=><button className={filter===v?'active':''} onClick={()=>setFilter(v)} key={v}>{l}</button>)}
</div>
</div>

{tab==='discover'?<div className="grid">
{shown.map((p,i)=><article className="plan" key={p.id}>
<div className="planhead"><span className={'tag tag'+i%4}>{p.kind}</span><button className={liked.includes(p.id)?'heart liked':'heart'} onClick={()=>setLiked(liked.includes(p.id)?liked.filter(x=>x!==p.id):[...liked,p.id])}><Heart size={17} fill={liked.includes(p.id)?'currentColor':'none'}/></button></div>
<h3>{p.title} <span>✳</span></h3>
<p><MapPin size={14}/>{p.area} · {p.city}</p>
<p><Clock3 size={14}/>{p.time}</p>
<div className="planbottom">
<div className="host"><i style={{background:p.color}}>{p.initials}</i><span><b>{p.host}</b><small><Users size={11}/> {p.count} {fr?'participants':'going'}</small></span></div>
<button className="join" onClick={()=>{setSent([...sent,p.id]);notify(fr?'Demande envoyée (aperçu).':'Request sent (preview).')}}>{sent.includes(p.id)?(fr?'Envoyée':'Sent'):(fr?'Rejoindre':'Join')} ↗</button>
</div>
</article>)}
{shown.length===0&&<div className="empty">{fr?'Aucune sortie trouvée.':'No plans found.'}</div>}
</div>:<div className="empty"><MessageCircle/><h3>{fr?'Tes conversations commenceront ici':'Your conversations start here'}</h3></div>}
</section>

<section className="cta">
<div><small>DON’T OVERTHINK IT</small><h2>{fr?'La vie se passe en vrai.':'Life happens offline.'}</h2><p>{fr?'Une rencontre, une sortie, une histoire. Pourquoi pas ?':'A new face, a spontaneous plan, a story to tell. Why not?'}</p></div>
<button className="primary" onClick={()=>setModal(true)}>{fr?'Créer une sortie':'Create a plan'} <Plus size={16}/></button>
</section>
</main>

<nav className="mobile">
<button className={tab==='discover'?'selected':''} onClick={()=>setTab('discover')}><Compass/><span>{fr?'Découvrir':'Discover'}</span></button>
<button onClick={()=>setModal(true)}><Plus/><span>{fr?'Créer':'Create'}</span></button>
<button className={tab==='messages'?'selected':''} onClick={()=>setTab('messages')}><MessageCircle/><span>{fr?'Messages':'Chats'}</span></button>
<button onClick={()=>notify('Profil bientôt disponible')}><UserRound/><span>{fr?'Profil':'Profile'}</span></button>
</nav>

{modal&&<div className="backdrop" onClick={()=>setModal(false)}>
<div className="modal" onClick={e=>e.stopPropagation()}>
<div className="modalhead"><div><small>MAKE IT HAPPEN ✳</small><h2>{fr?'Lance une sortie':'Make a plan happen'}</h2></div><button onClick={()=>setModal(false)}><X/></button></div>
<label>{fr?'Tu as envie de quoi ?':'What are you in the mood for?'}<input value={idea} onChange={e=>setIdea(e.target.value)} placeholder="Boire un verre, visiter la ville…"/></label>
<label>{fr?'Ville et lieu':'City and place'}<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="City, country · neighbourhood"/></label>
<label>{fr?'Quand ?':'When?'}<input value={time} onChange={e=>setTime(e.target.value)}/></label>
<label>{fr?'Type de sortie':'Plan type'}<select value={kind} onChange={e=>setKind(e.target.value)}><option>Verres</option><option>Sortie</option><option>Dîner</option><option>Découverte</option><option>Amitié</option><option>Dating</option></select></label>
<p className="safety">18+ · Position publique approximative uniquement. Démo.</p>
<div className="modalactions"><button onClick={()=>setModal(false)}>{fr?'Annuler':'Cancel'}</button><button className="primary" onClick={publish}>{fr?'Publier':'Publish'} <Send size={14}/></button></div>
</div>
</div>}

{toast&&<div className="toast">{toast}</div>}
<footer><b>WHY NOT<span>.</span></b><span>MEET. GO. CONNECT.</span><span>REAL-LIFE CONNECTIONS</span></footer>
</div>
}
