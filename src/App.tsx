
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Flame, MapPin, CalendarDays, MessageCircle, UserRound,
  Heart, Star, X, Send, Sparkles, Plus, Search, Users,
  LocateFixed, ShieldCheck
} from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';

type Person = {
  id: number;
  name: string;
  age: number;
  city: string;
  status: string;
  text: string;
  photo: string;
  color: string;
};

type Place = {
  id: number;
  name: string;
  address: string;
  emoji: string;
  people: number;
  coords: [number, number];
  announcement: string;
  kind: string;
};

const messages = [
  'Je peux être là dans 10 min ! ⚡',
  'On se rejoint ? 😉',
  'Je paie le premier verre 🍸',
  'Vous avez une place pour moi ?',
  'Je suis dans le coin !',
  'On fait connaissance ? ✨',
  'Ça vous dit de sortir ? 🎉',
  'Je vous retrouve là-bas !'
];

const people: Person[] = [
  {
    id: 1,
    name: 'Luna',
    age: 24,
    city: 'Cannes',
    status: 'Disponible maintenant',
    text: 'Un verre, de la musique et de nouvelles rencontres ✨',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800',
    color: 'pink'
  },
  {
    id: 2,
    name: 'Maya',
    age: 26,
    city: 'Cannes',
    status: 'Envie de sortir',
    text: 'On profite de la soirée ? 💃',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
    color: 'orange'
  },
  {
    id: 3,
    name: 'Chloé',
    age: 25,
    city: 'Cannes',
    status: 'Disponible ce soir',
    text: 'Toujours partante pour une nouvelle aventure 🌴',
    photo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800',
    color: 'purple'
  }
];

const places: Place[] = [
  {
    id: 1,
    name: 'The Barrel',
    address: 'Carré d’Or, Cannes',
    emoji: '🍸',
    people: 2,
    coords: [7.0236, 43.5527],
    announcement: 'On cherche du monde pour un verre !',
    kind: 'BAR'
  },
  {
    id: 2,
    name: 'Morrison’s',
    address: 'Centre-ville, Cannes',
    emoji: '🍻',
    people: 3,
    coords: [7.0198, 43.5535],
    announcement: 'On cherche des joueurs pour le billard.',
    kind: 'PUB'
  },
  {
    id: 3,
    name: 'La Môme',
    address: 'Rue Florian, Cannes',
    emoji: '🥂',
    people: 2,
    coords: [7.0261, 43.5514],
    announcement: 'Envie de faire de nouvelles rencontres.',
    kind: 'RESTAURANT'
  },
  {
    id: 4,
    name: 'Bowling de Cannes',
    address: 'Cannes',
    emoji: '🎳',
    people: 3,
    coords: [7.0125, 43.5652],
    announcement: 'Il nous manque deux personnes !',
    kind: 'ACTIVITÉ'
  },
  {
    id: 5,
    name: 'Plage 3.14',
    address: 'Croisette, Cannes',
    emoji: '🌊',
    people: 1,
    coords: [7.0345, 43.5504],
    announcement: 'Petit moment plage ?',
    kind: 'PLAGE'
  }
];

type SocialListing = {
  id: number;
  person: Person;
  place: Place;
  message: string;
  group?: boolean;
  count: number;
};

const listings: SocialListing[] = [
  {
    id: 1,
    person: people[0],
    place: places[0],
    message: 'Je cherche du monde pour un verre 🍸',
    count: 1
  },
  {
    id: 2,
    person: people[1],
    place: places[1],
    message: 'On cherche du monde pour le billard !',
    count: 2,
    group: true
  },
  {
    id: 3,
    person: people[2],
    place: places[2],
    message: 'Envie de faire connaissance ✨',
    count: 1
  },
  {
    id: 4,
    person: people[0],
    place: places[3],
    message: 'Qui est partant pour une partie ?',
    count: 3,
    group: true
  }
];

export default function App() {
  const [tab, setTab] = useState('Découvrir');
  const [person, setPerson] = useState<Person | null>(null);
  const [selectedListing, setSelectedListing] = useState<SocialListing | null>(null);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tout');
  const [showCreate, setShowCreate] = useState(false);
  const [liked, setLiked] = useState<number[]>([]);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };

  const openListing = (listing: SocialListing) => {
    setSelectedListing(listing);
    setPerson(listing.person);
    setMessage('');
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
            'raster-saturation': -0.35,
            'raster-contrast': 0.12,
            'raster-brightness-min': 0.12,
            'raster-brightness-max': 0.82
          }
        }]
      },
      center: [7.023, 43.553],
      zoom: 14.5,
      pitch: 25
    });

    map.current = instance;

    instance.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    instance.on('load', () => {
      // Marqueurs des vrais lieux de démonstration
      places.forEach(place => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'map-place-pin';
        el.innerHTML = `
          <span class="place-pin-emoji">${place.emoji}</span>
          <span class="place-pin-name">${place.name}</span>
          <span class="place-pin-count">${place.people} personnes</span>
        `;
        el.addEventListener('click', () => {
          setSearch(place.name);
          setSelectedListing(null);
          notify(`${place.name} · ${place.announcement}`);
        });

        new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat(place.coords)
          .addTo(instance);
      });

      // Marqueurs des annonces sociales : photo + prénom + message
      listings.forEach((listing, index) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = listing.group
          ? 'map-person-pin map-group-pin'
          : 'map-person-pin';

        const avatar = document.createElement('img');
        avatar.src = listing.person.photo;
        avatar.alt = `Profil de ${listing.person.name}`;

        const info = document.createElement('span');
        info.className = 'map-person-info';

        const name = document.createElement('strong');
        name.textContent = listing.group
          ? `${listing.person.name} + ${listing.count}`
          : listing.person.name;

        const activity = document.createElement('small');
        activity.textContent = listing.group ? 'Groupe ouvert' : 'Disponible';

        info.append(name, activity);
        el.append(avatar, info);

        el.addEventListener('click', () => openListing(listing));

        // Décalage léger pour éviter de superposer les photos au lieu
        const offsets: [number, number][] = [
          [0.00025, 0.00015],
          [-0.0003, 0.0002],
          [0.00025, -0.0002],
          [-0.00025, -0.0002]
        ];

        const offset = offsets[index % offsets.length];

        new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat([
            listing.place.coords[0] + offset[0],
            listing.place.coords[1] + offset[1]
          ])
          .addTo(instance);
      });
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

  const filteredPlaces = places.filter(place => {
    const matches =
      place.name.toLowerCase().includes(search.toLowerCase()) ||
      place.address.toLowerCase().includes(search.toLowerCase());

    return matches;
  });

  return (
    <main className="app">
      <header className="header">
        <div className="logo">WHY NOT<span>♥</span></div>
        <div className="header-actions">
          <button onClick={() => notify('Notifications bientôt disponibles')}>♧</button>
          <button onClick={() => notify('Profil bientôt disponible')}>
            <UserRound />
          </button>
        </div>
      </header>

      <nav className="tabs">
        {nav.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={tab === item.name ? 'tab active' : 'tab'}
              onClick={() => setTab(item.name)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {tab === 'Découvrir' && (
        <section className="discover">
          <div className="welcome">
            <span className="eyebrow">
              <Sparkles size={14} /> TON PROCHAIN SOUVENIR COMMENCE ICI
            </span>
            <h1>Et si on<br /><em>sortait ?</em></h1>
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
            {people.map(p => (
              <article className={`person-tile ${p.color}`} key={p.id}>
                <button
                  className="photo-button"
                  onClick={() => {
                    setPerson(p);
                    setSelectedListing(null);
                    setMessage('');
                  }}
                >
                  <img src={p.photo} alt={`Portrait de ${p.name}`} />
                </button>
                <div className="photo-sticker">✨</div>
                <div className="person-overlay">
                  <span className="person-status">● {p.status}</span>
                  <h3>{p.name}, {p.age} <span>✓</span></h3>
                  <p>{p.city} · {p.text}</p>
                  <div className="person-actions">
                    <button className="nope" onClick={() => notify('On passe au profil suivant !')}>✕</button>
                    <button className="star" onClick={() => notify('Profil ajouté aux favoris ⭐')}>★</button>
                    <button
                      className="like"
                      onClick={() => {
                        setLiked([...liked, p.id]);
                        notify(`Tu as aimé le profil de ${p.name} ♥`);
                      }}
                    >♥</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <section className="map-promo">
            <div className="promo-copy">
              <span className="eyebrow">📍 AUTOUR DE TOI</span>
              <h2>Sortir &<br />rencontrer</h2>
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
            <h2>Ne reste pas<br />sur ton canapé.</h2>
            <button onClick={() => setTab('Événements')}>Découvrir les sorties →</button>
          </section>
        </section>
      )}

      {tab === 'Carte' && (
        <section className="map-page">
          <div className="page-intro">
            <span className="eyebrow">📍 EXPLORE TA VILLE</span>
            <h1>La vie est <em>ici.</em></h1>
            <p>Les lieux, les personnes et les sorties autour de toi.</p>
          </div>

          <div className="map-search">
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Un lieu, une adresse..."
            />
          </div>

          <div className="map-filter-row">
            {['Tout', 'Solo', 'Groupes'].map(item => (
              <button
                key={item}
                className={filter === item ? 'map-filter active' : 'map-filter'}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="map-legend">
            <span><i className="legend-place" /> Lieux</span>
            <span><i className="legend-person" /> Personnes</span>
            <span><i className="legend-group" /> Groupes</span>
          </div>

          <div className="map-frame">
            <div ref={mapContainer} className="map-container" />
            <button
              className="map-locate"
              onClick={() => {
                if (!navigator.geolocation) {
                  notify('Géolocalisation indisponible');
                  return;
                }
                navigator.geolocation.getCurrentPosition(
                  pos => map.current?.flyTo({
                    center: [pos.coords.longitude, pos.coords.latitude],
                    zoom: 15
                  }),
                  () => notify('Position non accessible')
                );
              }}
            >
              <LocateFixed size={20} />
            </button>
          </div>

          <div className="live-listings">
            <div className="listing-heading">
              <div>
                <span className="eyebrow">💗 LES ANNONCES AUTOUR DE TOI</span>
                <h2>Qui sort maintenant ?</h2>
              </div>
              <span className="online">● LIVE</span>
            </div>

            {listings
              .filter(item => {
                const matchesPlace =
                  item.place.name.toLowerCase().includes(search.toLowerCase()) ||
                  item.place.address.toLowerCase().includes(search.toLowerCase());

                const matchesFilter =
                  filter === 'Tout' ||
                  (filter === 'Solo' && !item.group) ||
                  (filter === 'Groupes' && item.group);

                return matchesPlace && matchesFilter;
              })
              .map(item => (
                <button
                  className="listing-card"
                  key={item.id}
                  onClick={() => openListing(item)}
                >
                  <img src={item.person.photo} alt="" />
                  <div className="listing-copy">
                    <span className="listing-place">
                      {item.place.emoji} {item.place.name}
                    </span>
                    <strong>
                      {item.group
                        ? `${item.person.name} et son groupe`
                        : `${item.person.name}, ${item.person.age}`}
                    </strong>
                    <span>{item.message}</span>
                    <small>{item.place.address}</small>
                  </div>
                  <span className="listing-arrow">›</span>
                </button>
              ))}

            {filteredPlaces.length === 0 && (
              <p className="no-results">Aucun lieu trouvé.</p>
            )}
          </div>

          <button className="big-create" onClick={() => setShowCreate(true)}>
            <Plus /> Créer une annonce
          </button>
        </section>
      )}

      {tab === 'Événements' && (
        <section className="other-page">
          <span className="eyebrow">🎉 LES PLANS DU MOMENT</span>
          <h1>On fait<br /><em>quoi ce soir ?</em></h1>
          <div className="event-card">
            <div className="event-emoji">🍹</div>
            <span>AFTERWORK</span>
            <h2>Un verre & des rencontres</h2>
            <p>Retrouve des personnes qui ont envie de partager un moment.</p>
            <button onClick={() => notify('Événement de démonstration')}>Découvrir →</button>
          </div>
          <div className="event-card orange-event">
            <div className="event-emoji">🎳</div>
            <span>ACTIVITÉ</span>
            <h2>Bowling entre inconnus</h2>
            <p>Une partie, des rires, et pourquoi pas de nouveaux amis.</p>
            <button onClick={() => notify('Événement de démonstration')}>Découvrir →</button>
          </div>
          <button className="big-create" onClick={() => setShowCreate(true)}>
            <Plus /> Proposer une sortie
          </button>
        </section>
      )}

      {tab === 'Messages' && (
        <section className="other-page">
          <span className="eyebrow">💌 LES PREMIERS MOTS</span>
          <h1>Ça commence<br /><em>par un hello.</em></h1>
          <div className="empty-messages">
            <div>💬</div>
            <h2>Ta prochaine rencontre est peut-être ici.</h2>
            <p>Les conversations apparaîtront ici lorsque la messagerie sera activée.</p>
            <button onClick={() => setTab('Découvrir')}>Découvrir des profils</button>
          </div>
        </section>
      )}

      <footer className="bottom-note">WHY NOT · CE SOIR, TOUT PEUT ARRIVER.</footer>

      {person && (
        <div className="modal-backdrop" onClick={() => {
          setPerson(null);
          setSelectedListing(null);
        }}>
          <div className="person-modal" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => {
              setPerson(null);
              setSelectedListing(null);
            }}>
              <X />
            </button>
            <img className="modal-photo" src={person.photo} alt="" />
            <div className="modal-body">
              <span className="eyebrow">✨ FAIS LE PREMIER PAS</span>
              <h2>{person.name}, {person.age}</h2>
              <span className="modal-status">● {person.status}</span>
              <p>{person.text}</p>

              {selectedListing && (
                <div className="selected-announcement">
                  <strong>{selectedListing.place.emoji} {selectedListing.place.name}</strong>
                  <p>{selectedListing.message}</p>
                  <small>{selectedListing.place.address}</small>
                  {selectedListing.group && (
                    <span className="group-badge">
                      <Users size={13} /> Groupe ouvert
                    </span>
                  )}
                </div>
              )}

              <h3>Tu lui écris quoi ? 💬</h3>
              <div className="message-options">
                {messages.map(m => (
                  <button
                    className={message === m ? 'selected-message' : ''}
                    key={m}
                    onClick={() => setMessage(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                className="send-message"
                disabled={!message}
                onClick={() => {
                  notify('Démo : message non envoyé');
                  setPerson(null);
                  setSelectedListing(null);
                }}
              >
                <Send size={17} /> Envoyer
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="person-modal create-modal" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setShowCreate(false)}>
              <X />
            </button>
            <div className="modal-body">
              <span className="eyebrow">🎉 TON MOMENT, TES RENCONTRES</span>
              <h2>On sort ?</h2>
              <p>Crée une annonce temporaire pour rencontrer des personnes dans la vraie vie.</p>
              <input placeholder="Qu'est-ce qu'on fait ?" />
              <input placeholder="Dans quel lieu public ?" />
              <button className="send-message" onClick={() => {
                setShowCreate(false);
                notify('Démo : annonce non publiée');
              }}>
                <Sparkles size={18} /> Créer mon annonce
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
