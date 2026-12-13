

import { useMemo, useState } from 'react';
import { Search, MapPin, Clock3, Users, Heart, Plus, Globe2, X, CalendarDays, Euro, ShieldCheck, MessageCircle, Compass, UserRound, Sparkles } from 'lucide-react';

type Event = {
  id:number; title:string; city:string; district:string; date:string; time:string; duration:string;
  price:string; spots:number; joined:number; category:string; mood:string; description:string;
  host:string; initials:string; color:string; image:string;
};

const initialEvents:Event[]=[
 {id:1,title:'Sunset sur la Croisette',city:'Cannes',district:'La Croisette',date:'Aujourd’hui',time:'18:30',duration:'2 h',price:'Gratuit à 15 €',spots:6,joined:3,category:'Détente',mood:'Amitié',description:'On se retrouve au bord de mer pour profiter du coucher de soleil, faire quelques photos et prendre un verre si le cœur nous en dit. Ambiance simple et sans pression.',host:'Emma',initials:'E',color:'#f4c2a1',image:'sunset'},
 {id:2,title:'Découverte du Suquet',city:'Cannes',district:'Le Suquet',date:'Demain',time:'11:00',duration:'2 h 30',price:'Gratuit',spots:5,joined:2,category:'Découverte',mood:'Amitié',description:'Petite balade dans les ruelles du vieux Cannes, points de vue, marché et pause café. Parfait pour découvrir la ville et faire connaissance.',host:'Lucas',initials:'L',color:'#c9c1ef',image:'oldtown'},
 {id:3,title:'Apéro entre voyageurs',city:'Nice',district:'Vieux-Nice',date:'Aujourd’hui',time:'20:00',duration:'2 h',price:'15 à 25 €',spots:8,joined:5,category:'Apéro',mood:'Rencontres',description:'Un apéro convivial pour rencontrer des locaux et des voyageurs. Chacun commande ce qu’il souhaite, on vient comme on est.',host:'Inès',initials:'I',color:'#b8d7c8',image:'cafe'},
 {id:4,title:'Beach volley & baignade',city:'Antibes',district:'Plage de la Salis',date:'Samedi',time:'15:00',duration:'2 h',price:'Gratuit',spots:8,joined:4,category:'Sport',mood:'Amitié',description:'Une partie tranquille de beach volley, baignade et détente. Débutants bienvenus : le but est surtout de passer un bon moment.',host:'Noah',initials:'N',color:'#f0d18c',image:'beach'},
 {id:5,title:'Dîner italien en petit groupe',city:'Paris',district:'Le Marais',date:'Vendredi',time:'19:45',duration:'2 h 30',price:'25 à 40 €',spots:6,joined:3,category:'Dîner',mood:'Rencontres',description:'On partage une table dans une adresse italienne du quartier. Petit groupe pour discuter tranquillement et faire de nouvelles connaissances.',host:'Sarah',initials:'S',color:'#edb6c8',image:'dinner'},
 {id:6,title:'Balade photo à Barcelone',city:'Barcelone',district:'El Born',date:'Dimanche',time:'10:30',duration:'2 h',price:'Gratuit',spots:5,joined:2,category:'Découverte',mood:'Amitié',description:'On explore les petites rues, les façades colorées et les coins photogéniques du quartier. Smartphone ou appareil photo, tout le monde est bienvenu.',host:'Marta',initials:'M',color:'#b8c9ec',image:'barcelona'},
];

const images:Record<string,string>={
 sunset:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000&q=85',
 oldtown:'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1000&q=85',
 cafe:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&q=85',
 beach:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1000&q=85',
 dinner:'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000&q=85',
 barcelona:'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1000&q=85'
};

export default function App(){
 const [lang,setLang]=useState<'fr'|'en'>('fr');
 const [city,setCity]=useState('Toutes les villes');
 const [search,setSearch]=useState('');
 const [category,setCategory]=useState('Tout');
 const [mood,setMood]=useState('Tout');
 const [events,setEvents]=useState(initialEvents);
 const [selected,setSelected]=useState<Event|null>(null);
 const [joined,setJoined]=useState<number[]>([]);
 const [saved,setSaved]=useState<number[]>([]);
 const [showCreate,setShowCreate]=useState(false);
 const [title,setTitle]=useState(''); const [newCity,setNewCity]=useState('Cannes');
 const [district,setDistrict]=useState(''); const [newDate,setNewDate]=useState('Demain');
 const [newTime,setNewTime]=useState('18:30'); const [newPrice,setNewPrice]=useState('Gratuit');
 const [newCategory,setNewCategory]=useState('Détente'); const [description,setDescription]=useState('');
 const [toast,setToast]=useState('');
 const fr=lang==='fr';
 const t=(a:string,b:string)=>fr?a:b;
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2400)};
 const cities=['Toutes les villes','Cannes','Nice','Antibes','Paris','Barcelone','Londres','Rome'];
 const categories=['Tout','Apéro','Dîner','Détente','Découverte','Sport','Sortie'];
 const filtered=useMemo(()=>events.filter(e=>(city==='Toutes les villes'||e.city===city)&& (category==='Tout'||e.category===category)&& (mood==='Tout'||e.mood===mood)&&(`${e.title} ${e.city} ${e.district}`.toLowerCase().includes(search.toLowerCase()))),[events,city,category,mood,search]);
 const publish=()=>{
  if(!title.trim()||!newCity.trim()||!description.trim()){notify(t('Ajoute un titre, une ville et une description.','Add a title, city and description.'));return}
  const e:Event={id:Date.now(),title,city:newCity,district:district||newCity,date:newDate,time:newTime,duration:'2 h',price:newPrice,spots:6,joined:1,category:newCategory,mood:'Amitié',description,host:'Toi',initials:'T',color:'#d8c6f2',image:'cafe'};
  setEvents([e,...events]);setShowCreate(false);setTitle('');setDistrict('');setDescription('');setCity(newCity);setCategory('Tout');notify(t('Ta sortie a été ajoutée à la maquette.','Your plan was added to the preview.'));
 };
 const requestJoin=(e:Event)=>{if(joined.includes(e.id))return;setJoined([...joined,e.id]);notify(t('Demande envoyée dans cette démo.','Request sent in this demo.'))};
 return <div className="app">
  <header className="topbar"><button className="brand" onClick={()=>setSelected(null)}>WHY NOT<span>•</span></button><nav><button className="navactive"><Compass size={17}/>{t('Découvrir','Discover')}</button><button onClick={()=>notify(t('Les messages seront activés dans une prochaine version.','Messaging will be added in a future version.'))}><MessageCircle size={17}/>{t('Messages','Messages')}</button></nav><div className="topright"><span className="global"><Globe2 size={15}/> {t('PARTOUT DANS LE MONDE','AROUND THE WORLD')}</span><button className="language" onClick={()=>setLang(fr?'en':'fr')}>{fr?'FR':'EN'}⌄</button><button className="profile" onClick={()=>notify(t('Profil bientôt disponible.','Profile coming soon.'))}><UserRound size={17}/></button></div></header>
  <main>
   <section className="intro"><div className="introcopy"><div className="eyebrow"><Sparkles size={14}/>{t('DES RENCONTRES, DES VRAIES','REAL PEOPLE, REAL PLANS')}</div><h1>{t('Et si on','What if we')} <em>{t('sortait ?','went out?')}</em></h1><p>{t('Trouve des personnes avec qui partager un moment, dans ta ville ou à l’autre bout du monde.','Find people to share a moment with, in your city or anywhere in the world.')}</p><button className="createbtn" onClick={()=>setShowCreate(true)}><Plus size={18}/>{t('Proposer une sortie','Create a plan')}</button></div><div className="introvisual"><div className="visualphoto"/><div className="visualnote"><span>✦</span><b>{t('Moins de scroll.','Less scrolling.')}</b><small>{t('Plus de moments vécus.','More moments lived.')}</small></div><div className="visualstamp">WHY<br/>NOT?</div></div></section>
   <section className="finder"><div className="finderlabel"><span>{t('TROUVE TON PROCHAIN PLAN','FIND YOUR NEXT PLAN')}</span><small>{t('Choisis une ville et laisse-toi inspirer.','Pick a city and get inspired.')}</small></div><div className="searchbox"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Une sortie, un quartier, une ville…','A plan, neighbourhood or city…')}/></div><div className="cityselect"><MapPin size={17}/><select value={city} onChange={e=>setCity(e.target.value)}>{cities.map(c=><option key={c}>{c}</option>)}</select></div></section>
   <section className="listing"><div className="listhead"><div><div className="eyebrow">{t('À DÉCOUVRIR','EXPLORE')}</div><h2>{t('Des idées pour se retrouver','Ideas worth meeting for')}</h2></div><span className="count">{filtered.length} {t('sorties','plans')}</span></div>
    <div className="filters"><div className="categoryfilters">{categories.map(c=><button key={c} className={category===c?'chosen':''} onClick={()=>setCategory(c)}>{c==='Tout'?t('Tout','All'):c}</button>)}</div><div className="moodfilters"><button className={mood==='Tout'?'chosen':''} onClick={()=>setMood('Tout')}>{t('Toutes ambiances','All moods')}</button><button className={mood==='Amitié'?'chosen':''} onClick={()=>setMood('Amitié')}>{t('Amitié','Friendship')}</button><button className={mood==='Rencontres'?'chosen':''} onClick={()=>setMood('Rencontres')}>{t('Rencontres','Dating')}</button></div></div>
    <div className="eventgrid">{filtered.map(e=><article className="eventcard" key={e.id} onClick={()=>setSelected(e)}><div className="eventimage" style={{backgroundImage:`url(${images[e.image]||images.cafe})`}}><span className="eventcategory">{e.category}</span><button className={'save '+(saved.includes(e.id)?'isaved':'')} onClick={ev=>{ev.stopPropagation();setSaved(saved.includes(e.id)?saved.filter(x=>x!==e.id):[...saved,e.id])}}><Heart size={17} fill={saved.includes(e.id)?'currentColor':'none'}/></button></div><div className="eventbody"><div className="eventdate"><CalendarDays size={14}/>{e.date} · {e.time}</div><h3>{e.title}</h3><div className="eventplace"><MapPin size={14}/>{e.district}, {e.city}</div><p>{e.description}</p><div className="eventmeta"><span><Clock3 size={14}/>{e.duration}</span><span><Euro size={14}/>{e.price}</span><span><Users size={14}/>{e.joined}/{e.spots}</span></div><div className="eventfoot"><span className="host"><i style={{background:e.color}}>{e.initials}</i><span><b>{e.host}</b><small>{t('Organisateur','Host')}</small></span></span><button className="details" onClick={ev=>{ev.stopPropagation();setSelected(e)}}>{t('Voir la sortie','View plan')} →</button></div></div></article>)}</div>
    {filtered.length===0&&<div className="noresults">{t('Aucune sortie ne correspond. Essaie une autre ville ou un autre filtre.','No plans found. Try another city or filter.')}</div>}
   </section>
   <section className="safety"><ShieldCheck size={22}/><div><b>{t('Les rencontres, en confiance.','Meet with confidence.')}</b><p>{t('WHY NOT est pensé pour les adultes : profils, demandes d’accès, signalement et partage prudent du lieu de rendez-vous.','WHY NOT is designed for adults, with profiles, join requests, reporting and careful sharing of meetup locations.')}</p></div></section>
  </main>
  <footer><b>WHY NOT<span>•</span></b><span>{t('Le monde est plus sympa en vrai.','The world is better in person.')}</span><span>18+</span></footer>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><div className="detailimage" style={{backgroundImage:`url(${images[selected.image]||images.cafe})`}}/><div className="detailcontent"><div className="eyebrow">{selected.category} · {selected.mood}</div><h2>{selected.title}</h2><p className="detailplace"><MapPin size={16}/>{selected.district}, {selected.city}</p><p>{selected.description}</p><div className="detailstats"><span><CalendarDays/>{selected.date} à {selected.time}</span><span><Clock3/>{selected.duration}</span><span><Euro/>{selected.price}</span><span><Users/>{selected.joined} {t('participants','participants')} · {selected.spots-selected.joined} {t('places restantes','spots left')}</span></div><div className="hostline"><i style={{background:selected.color}}>{selected.initials}</i><div><b>{selected.host}</b><small>{t('Organisateur de la sortie','Plan organiser')}</small></div></div><div className="secure"><ShieldCheck size={17}/>{t('Le lieu précis peut être partagé après acceptation.','Exact meeting point can be shared after approval.')}</div><button className="request" onClick={()=>requestJoin(selected)}>{joined.includes(selected.id)?t('Demande envoyée','Request sent'):t('Demander à rejoindre','Request to join')}</button></div></div></div>}
  {showCreate&&<div className="overlay" onClick={()=>setShowCreate(false)}><div className="createpanel" onClick={e=>e.stopPropagation()}><div className="panelhead"><div><div className="eyebrow">{t('À TOI DE PROPOSER','YOUR TURN')}</div><h2>{t('Créer une sortie','Create a plan')}</h2></div><button className="close" onClick={()=>setShowCreate(false)}><X/></button></div><label>{t('Titre de la sortie','Plan title')}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder={t('Ex. Apéro au bord de mer','e.g. Seaside drinks')}/></label><div className="twofields"><label>{t('Ville','City')}<input value={newCity} onChange={e=>setNewCity(e.target.value)}/></label><label>{t('Quartier / lieu','Area / place')}<input value={district} onChange={e=>setDistrict(e.target.value)}/></label></div><div className="twofields"><label>{t('Jour','Day')}<select value={newDate} onChange={e=>setNewDate(e.target.value)}><option>Aujourd’hui</option><option>Demain</option><option>Samedi</option><option>Dimanche</option><option>Today</option><option>Tomorrow</option></select></label><label>{t('Heure','Time')}<input value={newTime} onChange={e=>setNewTime(e.target.value)}/></label></div><div className="twofields"><label>{t('Budget indicatif','Estimated budget')}<input value={newPrice} onChange={e=>setNewPrice(e.target.value)}/></label><label>{t('Type','Category')}<select value={newCategory} onChange={e=>setNewCategory(e.target.value)}>{['Détente','Apéro','Dîner','Découverte','Sport','Sortie'].map(x=><option>{x}</option>)}</select></label></div><label>{t('Décris l’ambiance et le programme','Describe the vibe and plan')}<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder={t('Qu’est-ce qu’on va faire ? Pour qui ? Quelle ambiance ?','What will you do? Who is it for? What is the vibe?')}/></label><p className="formhint">18+ · {t('Ne publie pas ton adresse exacte.','Do not publish your exact address.')}</p><button className="request" onClick={publish}>{t('Publier la sortie','Publish plan')}</button></div></div>}
  {toast&&<div className="toast">{toast}</div>}
 </div>
}
