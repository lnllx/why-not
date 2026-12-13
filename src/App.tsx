
import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { Search, SlidersHorizontal, LocateFixed, Plus, MessageCircle, UserRound, X, ShieldCheck, Navigation, ChevronRight, Moon, Sun, Sunset, Heart, Users, Send, Sparkles } from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';

type Person={id:number,name:string,age:number,photo:string,about:string,kind:'solo'|'duo'|'group',count:number,looking:string,status:string};
type Venue={id:number,name:string,kind:string,lng:number,lat:number,photo:string,people:Person[]};
const venues:Venue[]=[
{id:1,name:'The Barrel',kind:'Bar · Carré d’Or',lng:7.0198,lat:43.5517,photo:'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&q=85',people:[
{id:11,name:'Luna',age:24,photo:'/profiles/luna.jpg',about:'Ici pour boire un verre et rencontrer de nouvelles personnes.',kind:'duo',count:2,looking:'Un verre · Faire connaissance',status:'Avec une invitée'},
{id:12,name:'Maya',age:26,photo:'/profiles/maya.jpg',about:'Partante pour discuter et découvrir de nouvelles adresses.',kind:'solo',count:1,looking:'Discuter · Sortir',status:'Disponible maintenant'}]},
{id:2,name:'Morrison’s',kind:'Pub · Centre-ville',lng:7.0182,lat:43.5527,photo:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=85',people:[
{id:21,name:'Tom & Hugo',age:27,photo:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=85',about:'Deux amis qui cherchent du monde pour passer une bonne soirée.',kind:'duo',count:2,looking:'Boire un verre · Rencontrer un groupe',status:'En duo'},
{id:22,name:'Groupe de Sarah',age:25,photo:'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=400&q=85',about:'Trois amis, il nous reste deux places pour la soirée !',kind:'group',count:3,looking:'Sortir · Faire connaissance',status:'Cherche 2 personnes'}]},
{id:3,name:'La Môme',kind:'Restaurant · Palm Beach',lng:7.0365,lat:43.5451,photo:'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=85',people:[
{id:31,name:'Chloé',age:25,photo:'/profiles/chloe.jpg',about:'Envie de faire de nouvelles connaissances autour d’un dîner.',kind:'solo',count:1,looking:'Dîner · Discussion',status:'Disponible maintenant'}]},
{id:4,name:'Bowling de Cannes',kind:'Bowling · Loisirs',lng:7.0065,lat:43.5582,photo:'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=900&q=85',people:[
{id:41,name:'Les Strikeuses',age:24,photo:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=85',about:'On est trois et on cherche deux personnes pour compléter notre équipe.',kind:'group',count:3,looking:'Bowling · Cherche 2 joueurs',status:'Cherche 2 personnes'},
{id:42,name:'Léa & Camille',age:26,photo:'/profiles/maya.jpg',about:'Deux amies partantes pour un billard après le bowling.',kind:'duo',count:2,looking:'Billard · Bowling',status:'En duo'}]},
{id:5,name:'Plage 3.14',kind:'Plage · Croisette',lng:7.0294,lat:43.5481,photo:'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900&q=85',people:[
{id:51,name:'Adam',age:28,photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=85',about:'Je découvre Cannes, qui me fait visiter ?',kind:'solo',count:1,looking:'Balade · Découverte',status:'Disponible maintenant'}]}
]};
const quickMessages=['Je peux être là dans 10 min !','On match ? 😉','Ça vous dit un verre ?','Vous cherchez toujours du monde ?'];

export default function App(){
const mapNode=useRef<HTMLDivElement|null>(null);
const mapRef=useRef<MapLibreMap|null>(null);
const markers=useRef<Marker[]>([]);
const [active,setActive]=useState<Venue>(venues[0]);
const [profile,setProfile]=useState<Person|null>(null);
const [query,setQuery]=useState('');
const [mode,setMode]=useState<'all'|'solo'|'groups'>('all');
const [status,setStatus]=useState(false);
const [hour]=useState(new Date().getHours());
const [toast,setToast]=useState('');
const [goIrl,setGoIrl]=useState(false);
const night=hour>=19||hour<6;
const dusk=hour>=17&&hour<19;
const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2600)};

useEffect(()=>{
if(!mapNode.current||mapRef.current)return;
const map=new maplibregl.Map({container:mapNode.current,style:'https://demotiles.maplibre.org/style.json',center:[7.022,43.551],zoom:14.8,pitch:55,bearing:-18,antialias:true});
map.addControl(new maplibregl.NavigationControl({showCompass:true}),'bottom-right');
mapRef.current=map;
venues.forEach(v=>{
const el=document.createElement('button');
el.className='map-pin';
el.innerHTML=`<span class="pin-photo" style="background-image:url('${v.photo}')"></span><span class="pin-count">${v.people.length}</span><span class="pin-name">${v.name}</span>`;
el.onclick=()=>{setActive(v);setProfile(null);map.flyTo({center:[v.lng,v.lat],zoom:16.5,pitch:58,duration:1000})};
markers.current.push(new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat([v.lng,v.lat]).addTo(map));
});
return()=>{markers.current.forEach(m=>m.remove());markers.current=[];map.remove();mapRef.current=null};
},[]);

const shown=venues.filter(v=>(v.name+' '+v.kind).toLowerCase().includes(query.toLowerCase()));
const visiblePeople=active.people.filter(p=>mode==='all'||(mode==='solo'?p.kind==='solo':p.kind!=='solo'));

return <div className={`wn-app ${night?'night':dusk?'dusk':'day'}`}>
<div className="map-wrap">
<div ref={mapNode} className="map-canvas"/>
<div className="map-vignette"/>
<header className="map-header">
<div className="brandmark">WHY NOT<span>•</span></div>
<div className="search-pill"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Chercher un lieu, une activité…"/><SlidersHorizontal size={17}/></div>
<button className="round-action" onClick={()=>notify('Position précise masquée · carte de démonstration')}><LocateFixed/></button>
</header>
<div className="map-label label-one">CARRÉ D’OR</div>
<div className="map-label label-two">LA CROISETTE</div>
<div className="live-pill"><i/> LIVE MAP <span>·</span> {venues.reduce((n,v)=>n+v.people.length,0)} annonces fictives</div>
<div className="time-chip">{night?<Moon size={15}/>:dusk?<Sunset size={15}/>:<Sun size={15}/>} {night?'AMBIANCE NOCTURNE':dusk?'GOLDEN HOUR':'EN JOURNÉE'}</div>

<aside className="venue-panel">
<div className="panel-grab"/>
<div className="panel-top"><div><small>À PROXIMITÉ · CANNES</small><h2>{active.name}</h2></div><span className="live-count">{active.people.length} annonces</span></div>
<div className="mode-tabs">
<button className={mode==='all'?'active':''} onClick={()=>setMode('all')}>Tout voir</button>
<button className={mode==='solo'?'active':''} onClick={()=>setMode('solo')}>En solo</button>
<button className={mode==='groups'?'active':''} onClick={()=>setMode('groups')}>Duos & groupes</button>
</div>
<div className="people-list">
{visiblePeople.map(p=><button className="person-row" key={p.id} onClick={()=>setProfile(p)}>
<img src={p.photo} alt="Portrait fictif"/>
<span className="person-info"><b>{p.name}{p.kind!=='solo'?' · '+p.count+' pers.':''}</b><small>{p.looking}</small><em><i/> {p.status}</em></span><ChevronRight size={17}/>
</button>)}
{visiblePeople.length===0&&<p className="empty-note">Aucune annonce dans ce filtre pour le moment.</p>}
</div>
<button className="status-button" onClick={()=>setStatus(true)}><Plus size={17}/> Créer mon annonce</button>
</aside>

<div className="bottom-nav">
<button className="selected"><Navigation/><span>Carte</span></button>
<button onClick={()=>notify('Les connexions seront activées avec les vrais comptes.')}><Heart/><span>Connexions</span></button>
<button onClick={()=>notify('La messagerie réelle sera connectée plus tard.')}><MessageCircle/><span>Messages</span></button>
<button onClick={()=>notify('Profil de démonstration')}><UserRound/><span>Profil</span></button>
</div>
</div>

{profile&&<div className="modal-back" onClick={()=>setProfile(null)}>
<div className="profile-modal social-profile" onClick={e=>e.stopPropagation()}>
<button className="close" onClick={()=>setProfile(null)}><X/></button>
<img className="profile-photo" src={profile.photo} alt="Portrait fictif"/>
<small>ANNONCE FICTIVE · {active.name.toUpperCase()}</small>
<h2>{profile.name}{profile.kind==='solo'?', '+profile.age:''}</h2>
<div className="profile-status">{profile.status}</div>
<p>{profile.about}</p>
<div className="profile-details"><span><Users size={15}/>{profile.count} personne{profile.count>1?'s':''}</span><span><Sparkles size={15}/>{profile.looking}</span></div>
<div className="profile-safety"><ShieldCheck size={16}/> Lieu public · Position exacte non affichée</div>
<button className="connect" onClick={()=>notify('Demande de rejoindre envoyée (simulation).')}><Users size={16}/> Demander à les rejoindre</button>
<button className="message" onClick={()=>notify('Ouverture du message (simulation).')}><MessageCircle size={16}/> Envoyer un message</button>
<div className="quick-title">MESSAGES RAPIDES</div>
{quickMessages.map(m=><button className="quick-message" key={m} onClick={()=>notify('Message prêt à envoyer : '+m)}><Send size={13}/>{m}</button>)}
<button className="go-irl" onClick={()=>{setGoIrl(true);setProfile(null);notify('Go IRL activé en démonstration · profitez du moment !')}}><Heart size={15}/> On se retrouve · Go IRL</button>
</div></div>}

{status&&<div className="modal-back" onClick={()=>setStatus(false)}>
<div className="profile-modal status-modal" onClick={e=>e.stopPropagation()}>
<button className="close" onClick={()=>setStatus(false)}><X/></button>
<small>TA PRÉSENCE SUR LA CARTE</small>
<h2>Tu es partant(e) ?</h2>
<p>Crée une annonce temporaire pour rencontrer des personnes dans un lieu public.</p>
<select><option>The Barrel · Carré d’Or</option><option>Morrison’s · Centre-ville</option><option>Bowling de Cannes</option><option>La Croisette</option></select>
<select><option>Je suis en solo</option><option>Je suis avec un(e) ami(e)</option><option>Nous sommes un groupe</option></select>
<select><option>Ouvert(e) à discuter</option><option>Boire un verre</option><option>Bowling / billard</option><option>Rencontrer un groupe</option></select>
<button className="connect" onClick={()=>{setStatus(false);notify('Annonce fictive activée · elle expirera automatiquement dans la démo.')}}>Publier mon annonce</button>
</div></div>}

{goIrl&&<div className="irl-pill" onClick={()=>setGoIrl(false)}>GO IRL · Rencontre en cours <button>Terminer</button></div>}
{toast&&<div className="toast">{toast}</div>}
</div>
}


   
    
