
import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { Search, SlidersHorizontal, LocateFixed, Plus, MessageCircle, UserRound, X, Users, ShieldCheck, Navigation, ChevronRight, Moon, Sun, Sunset, Heart } from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';

type Venue = {
  id:number;
  name:string;
  kind:string;
  people:{name:string;age:number;initial:string;about:string;group?:string}[];
  lng:number;
  lat:number;
  photo:string;
};

const venues:Venue[]=[
 {id:1,name:'The Barrel',kind:'Bar · Carré d’Or',lng:7.0198,lat:43.5517,photo:'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&q=85',people:[{name:'Luna',age:24,initial:'L',about:'Ouverte à discuter et rencontrer du monde.'},{name:'Elisa',age:26,initial:'E',about:'Avec une amie, partantes pour un verre.'}]},
 {id:2,name:'Morrison’s',kind:'Pub · Centre-ville',lng:7.0182,lat:43.5527,photo:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=85',people:[{name:'Thomas & Hugo',age:27,initial:'T',about:'Deux amis, ouverts à rencontrer un autre groupe.',group:'2 personnes'}]},
 {id:3,name:'La Môme',kind:'Restaurant · Palm Beach',lng:7.0365,lat:43.5451,photo:'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=85',people:[{name:'Chloé',age:25,initial:'C',about:'Envie de faire de nouvelles connaissances.'}]},
 {id:4,name:'Le Roof',kind:'Rooftop · Centre',lng:7.0218,lat:43.5504,photo:'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&q=85',people:[{name:'Adam',age:28,initial:'A',about:'Disponible pour discuter autour d’un verre.'}]},
 {id:5,name:'Plage 3.14',kind:'Plage · Croisette',lng:7.0294,lat:43.5481,photo:'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900&q=85',people:[{name:'Sarah',age:23,initial:'S',about:'Je découvre Cannes, qui me fait visiter ?'}]}
];

export default function App(){
 const mapNode=useRef<HTMLDivElement|null>(null);
 const mapRef=useRef<MapLibreMap|null>(null);
 const markers=useRef<Marker[]>([]);
 const [active,setActive]=useState<Venue>(venues[0]);
 const [profile,setProfile]=useState<Venue['people'][number]|null>(null);
 const [query,setQuery]=useState('');
 const [mode,setMode]=useState<'all'|'friends'|'dating'>('all');
 const [status,setStatus]=useState(false);
 const [hour]=useState(new Date().getHours());
 const [toast,setToast]=useState('');

 const night=hour>=19||hour<6;
 const dusk=hour>=17&&hour<19;

 const notify=(s:string)=>{
   setToast(s);
   window.setTimeout(()=>setToast(''),2400);
 };

 useEffect(()=>{
   if(!mapNode.current||mapRef.current)return;

   const map=new maplibregl.Map({
     container:mapNode.current,
     style:'https://demotiles.maplibre.org/style.json',
     center:[7.022,43.551],
     zoom:14.8,
     pitch:55,
     bearing:-18,
     antialias:true,
     attributionControl:true
   });

   map.addControl(new maplibregl.NavigationControl({showCompass:true}),'bottom-right');
   mapRef.current=map;

   venues.forEach(v=>{
     const el=document.createElement('button');
     el.className='map-pin';
     el.innerHTML=`<span class="pin-photo" style="background-image:url('${v.photo}')"></span><span class="pin-count">${v.people.length}</span><span class="pin-name">${v.name}</span>`;

     el.onclick=()=>{
       setActive(v);
       setProfile(null);
       map.flyTo({
         center:[v.lng,v.lat],
         zoom:16.5,
         pitch:58,
         duration:1100
       });
     };

     const marker=new maplibregl.Marker({element:el,anchor:'bottom'})
       .setLngLat([v.lng,v.lat])
       .addTo(map);

     markers.current.push(marker);
   });

   return()=>{
     markers.current.forEach(m=>m.remove());
     markers.current=[];
     map.remove();
     mapRef.current=null;
   };
 },[]);

 const locate=(v:Venue)=>{
   setActive(v);
   mapRef.current?.flyTo({
     center:[v.lng,v.lat],
     zoom:16.5,
     pitch:58,
     duration:1000
   });
 };

 const shown=venues.filter(v=>
   (v.name+' '+v.kind).toLowerCase().includes(query.toLowerCase())
 );

 return <div className={`wn-app ${night?'night':dusk?'dusk':'day'}`}>
  <div className="map-wrap">
   <div ref={mapNode} className="map-canvas"/>
   <div className="map-vignette"/>

   <header className="map-header">
    <div className="brandmark">WHY NOT<span>•</span></div>
    <div className="search-pill">
     <Search size={17}/>
     <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Chercher un bar, un lieu, une personne…"/>
     <SlidersHorizontal size={17}/>
    </div>
    <button className="round-action" onClick={()=>notify('Centrage de la carte : position de démonstration')}>
     <LocateFixed/>
    </button>
   </header>

   <div className="map-label label-one">CARRÉ D’OR</div>
   <div className="map-label label-two">LA CROISETTE</div>

   <div className="live-pill">
    <i/> EN DIRECT <span>·</span> {venues.reduce((n,v)=>n+v.people.length,0)} personnes ouvertes aux rencontres
   </div>

   <div className="time-chip">
    {night?<Moon size={15}/>:dusk?<Sunset size={15}/>:<Sun size={15}/>}
    {night?'AMBIANCE NOCTURNE':dusk?'GOLDEN HOUR':'EN JOURNÉE'}
   </div>

   <aside className="venue-panel">
    <div className="panel-grab"/>
    <div className="panel-top">
     <div><small>À PROXIMITÉ · CANNES</small><h2>La ville est vivante.</h2></div>
     <span className="live-count">{venues.length} lieux</span>
    </div>

    <div className="mode-tabs">
     <button className={mode==='all'?'active':''} onClick={()=>setMode('all')}>Tout voir</button>
     <button className={mode==='friends'?'active':''} onClick={()=>setMode('friends')}>Amitié</button>
     <button className={mode==='dating'?'active':''} onClick={()=>setMode('dating')}>Rencontres</button>
    </div>

    <div className="venue-list">
     {shown.map(v=><button className={`venue-row ${active.id===v.id?'chosen':''}`} key={v.id} onClick={()=>locate(v)}>
      <img src={v.photo}/>
      <span className="venue-info">
       <b>{v.name}</b>
       <small>{v.kind}</small>
       <em><i/> {v.people.length} {v.people.length>1?'personnes':'personne'} disponible{v.people.length>1?'s':''}</em>
      </span>
      <span className="venue-arrow"><ChevronRight/></span>
     </button>)}
    </div>

    <button className="status-button" onClick={()=>setStatus(true)}>
     <Plus size={17}/> Activer ma disponibilité
    </button>
   </aside>

   <div className="bottom-nav">
    <button className="selected"><Navigation/><span>Carte</span></button>
    <button onClick={()=>notify('Les connexions seront activées avec les vrais comptes.')}><Heart/><span>Connexions</span></button>
    <button onClick={()=>notify('La messagerie arrive dans la prochaine étape.')}><MessageCircle/><span>Messages</span></button>
    <button onClick={()=>notify('Profil de démonstration')}><UserRound/><span>Profil</span></button>
   </div>
  </div>

  {profile&&<div className="modal-back" onClick={()=>setProfile(null)}>
   <div className="profile-modal" onClick={e=>e.stopPropagation()}>
    <button className="close" onClick={()=>setProfile(null)}><X/></button>
    <div className="profile-avatar">{profile.initial}</div>
    <small>DISPONIBLE MAINTENANT · {active.name}</small>
    <h2>{profile.name}, {profile.age}</h2>
    <p>{profile.about}</p>
    <div className="profile-safety"><ShieldCheck size={16}/> Ton profil et ta photo seront visibles avant toute acceptation.</div>
    <button className="connect" onClick={()=>{setProfile(null);notify('Demande de connexion simulée.')}}>Demander à rejoindre</button>
    <button className="message" onClick={()=>{setProfile(null);notify('Message de démonstration.')}}>Envoyer un message</button>
   </div>
  </div>}

  {status&&<div className="modal-back" onClick={()=>setStatus(false)}>
   <div className="profile-modal status-modal" onClick={e=>e.stopPropagation()}>
    <button className="close" onClick={()=>setStatus(false)}><X/></button>
    <small>TA PRÉSENCE SUR LA CARTE</small>
    <h2>Tu es partant(e) ?</h2>
    <p>Choisis un lieu public et une intention. Tu peux te rendre invisible à tout moment.</p>
    <select><option>The Barrel · Carré d’Or</option><option>Morrison’s · Centre-ville</option><option>La Croisette</option></select>
    <select><option>Ouvert(e) à discuter</option><option>Envie de boire un verre</option><option>Rencontrer un groupe</option><option>Rencontres amoureuses</option></select>
    <button className="connect" onClick={()=>{setStatus(false);notify('Disponibilité de démonstration activée.')}}>Apparaître sur la carte</button>
   </div>
  </div>}

  {toast&&<div className="toast">{toast}</div>}
 </div>
}


