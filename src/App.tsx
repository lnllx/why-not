
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Flame, MapPin, CalendarDays, MessageCircle, UserRound,
  Heart, Star, X, Send, Sparkles, Plus, Search, Users
} from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';

const messages = [
  'Je peux être là dans 10 min ! ⚡',
  'On se rejoint ? 😉',
  'Je paie le premier verre 🍸',
  'Vous avez une place pour moi ?',
  'Je suis dans le coin !',
  'On fait connaissance ? ✨',
  'Ça vous dit de sortir ? 🎉'
];

const people = [
  {
    name: 'Luna', age: 24, city: 'À proximité',
    status: 'Disponible ce soir',
    text: 'Un verre, de la musique et de nouvelles rencontres ✨',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900',
    color: 'pink'
  },
  {
    name: 'Maya', age: 26, city: 'Cannes',
    status: 'Envie de sortir',
    text: 'On profite de la soirée ? 💃',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900',
    color: 'orange'
  },
  {
    name: 'Chloé', age: 25, city: 'À proximité',
    status: 'Disponible maintenant',
    text: 'Toujours partante pour une nouvelle aventure 🌴',
    photo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900',
    color: 'purple'
  }
];

const places = [
  { name: 'The Barrel', address: 'Carré d’Or, Cannes', emoji: '🍸', people: 2, coords: [7.0236,43.5527] as [number,number] },
  { name: 'Morrison’s', address: 'Centre-ville, Cannes', emoji: '🍻', people: 3, coords: [7.0198,43.5535] as [number,number] },
  { name: 'La Môme', address: 'Rue Florian, Cannes', emoji: '🥂', people: 2, coords: [7.0261,43.5514] as [number,number] },
  { name: 'Bowling de Cannes', address: 'Cannes', emoji: '🎳', people: 3, coords: [7.0125,43.5652] as [number,number] }
];

type Person = typeof people[number];

export default function App() {
  const [tab, setTab] = useState('Découvrir');
  const [person, setPerson] = useState<Person | null>(null);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [liked, setLiked] = useState<string[]>([]);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    if (tab !== 'Carte' || !mapContainer.current || map.current) return;

    const instance = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [{
          id: 'osm',
          type: 'raster',
          source: 'osm',
          paint: {
            'raster-saturation': -0.3,
            'raster-brightness-min': 0.1,
            'raster-brightness-max': 0.85
          }
        }]
      },
      center: [7.023,43.553],
      zoom: 14.5
    });

    map.current = instance;
    places.forEach(place => {
      const el = document.createElement('button');
      el.className = 'map-pin';
      el.innerHTML = `<span>${place.emoji}</span><b>${place.people}</b>`;
      el.onclick = () => notify(`${place.name} · ${place.people} personnes annoncées (démo)`);
      new maplibregl.Marker({element:el,anchor:'bottom'})
        .setLngLat(place.coords).addTo(instance);
    });

    return () => {
      instance.remove();
      map.current = null;
    };
  }, [tab]);

  const nav = [
    { name: 'Découvrir', icon: Flame },
    { name: 'Carte', icon: MapPin },
    { name: 'Événements', icon: CalendarDays },
    { name: 'Messages', icon: MessageCircle }
  ];

  return (
    <main className="app">
      <header className="header">
        <div className="logo">WHY NOT<span>♥</span></div>
        <div className="header-actions">
          <button onClick={() => notify('Notifications bientôt disponibles')}>♧</button>
          <button onClick={() => notify('Profil bientôt disponible')}><UserRound /></button>
        </div>
      </header>

      <nav className="tabs">
        {nav.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.name}
              className={tab === item.name ? 'tab active' : 'tab'}
              onClick={() => setTab(item.name)}>
              <Icon size={20}/>
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {tab === 'Découvrir' && (
        <section className="discover">
          <div className="welcome">
            <span className="eyebrow"><Sparkles size={14}/> TON PROCHAIN SOUVENIR COMMENCE ICI</span>
            <h1>Et si on<br/><em>sortait ?</em></h1>
            <p>Des gens, des lieux, des rencontres. La soirée t'appartient.</p>
          </div>

          <div className="discover-heading">
            <div>
              <span className="eyebrow">💗 RENCONTRES DU MOMENT</span>
              <h2>À découvrir</h2>
            </div>
            <span className="online">● LIVE</span>
          </div>

          <div className="people-stack">
            {people.map((p, index) => (
              <article className={`person-tile ${p.color}`} key={p.name}>
                <button className="photo-button" onClick={() => {setPerson(p);setMessage('');}}>
                  <img src={p.photo} alt={`Portrait de ${p.name}`}/>
                </button>
                <div className="photo-sticker">{index === 0 ? '🍒' : index === 1 ? '🍹' : '✨'}</div>
                <div className="person-overlay">
                  <span className="person-status">● {p.status}</span>
                  <h3>{p.name}, {p.age} <span>✓</span></h3>
                  <p>{p.city} · {p.text}</p>
                  <div className="person-actions">
                    <button className="nope" onClick={() => notify('On passe au profil suivant !')}>✕</button>
                    <button className="star" onClick={() => notify('Profil ajouté aux favoris ⭐')}>★</button>
                    <button className="like" onClick={() => {setLiked([...liked,p.name]);notify(`Tu as aimé le profil de ${p.name} ♥`);}}>♥</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <section className="map-promo">
            <div className="promo-copy">
              <span className="eyebrow">📍 AUTOUR DE TOI</span>
              <h2>Sortir &<br/>rencontrer</h2>
              <p>Bars, restaurants, soirées… et des gens à rencontrer !</p>
              <button onClick={() => setTab('Carte')}>Voir la carte <span>→</span></button>
            </div>
            <div className="promo-art">
              <span className="bubble b1">🍸</span>
              <span className="bubble b2">🍽️</span>
              <span className="bubble b3">🎵</span>
              <span className="bubble b4">📍</span>
            </div>
          </section>

          <section className="event-promo">
            <span>🎉 CE SOIR, ÇA BOUGE</span>
            <h2>Ne reste pas<br/>sur ton canapé.</h2>
            <button onClick={() => setTab('Événements')}>Découvrir les sorties →</button>
          </section>
        </section>
      )}

      {tab === 'Carte' && (
        <section className="map-page">
          <div className="page-intro">
            <span className="eyebrow">📍 EXPLORE TA VILLE</span>
            <h1>La vie est <em>ici.</em></h1>
            <p>Découvre les lieux et les annonces autour de toi.</p>
          </div>
          <div className="map-search">
            <Search size={18}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Un lieu, une adresse..."/>
          </div>
          <div className="map-frame"><div ref={mapContainer} className="map-container"/></div>
          <div className="places-list">
            <h2>Ça se passe où ?</h2>
            {places.filter(p=>p.name.toLowerCase().includes(search.toLowerCase()) || p.address.toLowerCase().includes(search.toLowerCase())).map(p=>(
              <div className="place-row" key={p.name}>
                <span className="place-emoji">{p.emoji}</span>
                <div><b>{p.name}</b><small>{p.address}</small></div>
                <span className="place-number"><Users size={14}/> {p.people}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'Événements' && (
        <section className="other-page">
          <span className="eyebrow">🎉 LES PLANS DU MOMENT</span>
          <h1>On fait<br/><em>quoi ce soir ?</em></h1>
          <div className="event-card">
            <div className="event-emoji">🍹</div>
            <span>AFTERWORK</span>
            <h2>Un verre & des rencontres</h2>
            <p>Retrouve des personnes qui ont envie de partager un moment.</p>
            <button onClick={()=>notify('Événement de démonstration')}>Découvrir →</button>
          </div>
          <div className="event-card orange-event">
            <div className="event-emoji">🎳</div>
            <span>ACTIVITÉ</span>
            <h2>Bowling entre inconnus</h2>
            <p>Une partie, des rires, et pourquoi pas de nouveaux amis.</p>
            <button onClick={()=>notify('Événement de démonstration')}>Découvrir →</button>
          </div>
          <button className="big-create" onClick={()=>notify('Création d’événement bientôt disponible')}><Plus/> Proposer une sortie</button>
        </section>
      )}

      {tab === 'Messages' && (
        <section className="other-page">
          <span className="eyebrow">💌 LES PREMIERS MOTS</span>
          <h1>Ça commence<br/><em>par un hello.</em></h1>
          <div className="empty-messages">
            <div>💬</div>
            <h2>Ta prochaine rencontre est peut-être ici.</h2>
            <p>Les conversations apparaîtront ici lorsque la messagerie sera activée.</p>
            <button onClick={()=>setTab('Découvrir')}>Découvrir des profils</button>
          </div>
        </section>
      )}

      <footer className="bottom-note">WHY NOT · CE SOIR, TOUT PEUT ARRIVER.</footer>

      {person && (
        <div className="modal-backdrop" onClick={()=>setPerson(null)}>
          <div className="person-modal" onClick={e=>e.stopPropagation()}>
            <button className="close-modal" onClick={()=>setPerson(null)}><X/></button>
            <img className="modal-photo" src={person.photo} alt=""/>
            <div className="modal-body">
              <span className="eyebrow">✨ FAIS LE PREMIER PAS</span>
              <h2>{person.name}, {person.age}</h2>
              <p>{person.text}</p>
              <h3>Tu lui écris quoi ? 💬</h3>
              <div className="message-options">
                {messages.map(m=><button className={message===m?'selected-message':''} key={m} onClick={()=>setMessage(m)}>{m}</button>)}
              </div>
              <button className="send-message" disabled={!message} onClick={()=>{notify('Démo : message non envoyé');setPerson(null);}}><Send size={17}/> Envoyer</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
