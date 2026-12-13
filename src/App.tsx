
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Flame, MapPin, CalendarDays, MessageCircle, UserRound,
  X, Send, Sparkles, Plus, Search, Users,
  LocateFixed, Navigation, Loader2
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

type OSMPlace = {
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

type SocialListing = {
  id: number;
  person: Person;
  place: Place;
  message: string;
  group?: boolean;
  count: number;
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
    id: 1, name: 'Luna', age: 24, city: 'Cannes',
    status: 'Disponible maintenant',
    text: 'Un verre, de la musique et de nouvelles rencontres ✨',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800',
    color: 'pink'
  },
  {
    id: 2, name: 'Maya', age: 26, city: 'Cannes',
    status: 'Envie de sortir',
    text: 'On profite de la soirée ? 💃',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
    color: 'orange'
  },
  {
    id: 3, name: 'Chloé', age: 25, city: 'Cannes',
    status: 'Disponible ce soir',
    text: 'Toujours partante pour une nouvelle aventure 🌴',
    photo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800',
    color: 'purple'
  }
];

const demoPlaces: Place[] = [
  {
    id: 1, name: 'The Barrel', address: 'Carré d’Or, Cannes',
    emoji: '🍸', people: 2, coords: [7.0236, 43.5527],
    announcement: 'On cherche du monde pour un verre !',
    kind: 'BAR'
  },
  {
    id: 2, name: 'Morrison’s', address: 'Centre-ville, Cannes',
    emoji: '🍻', people: 3, coords: [7.0198, 43.5535],
    announcement: 'On cherche des joueurs pour le billard.',
    kind: 'PUB'
  },
  {
    id: 3, name: 'La Môme', address: 'Rue Florian, Cannes',
    emoji: '🥂', people: 2, coords: [7.0261, 43.5514],
    announcement: 'Envie de faire de nouvelles rencontres.',
    kind: 'RESTAURANT'
  }
];

const demoListings: SocialListing[] = [
  {
    id: 1, person: people[0], place: demoPlaces[0],
    message: 'Je cherche du monde pour un verre 🍸', count: 1
  },
  {
    id: 2, person: people[1], place: demoPlaces[1],
    message: 'On cherche du monde pour le billard !',
    count: 2, group: true
  },
  {
    id: 3, person: people[2], place: demoPlaces[2],
    message: 'Envie de faire connaissance ✨', count: 1
  }
];

const categories = [
  { label: 'Tout', emoji: '📍', keys: [] },
  { label: 'Bars', emoji: '🍸', keys: ['bar', 'pub', 'nightclub'] },
  { label: 'Restaurants', emoji: '🍽️', keys: ['restaurant', 'fast_food', 'cafe', 'food_court'] },
  { label: 'Commerces', emoji: '🛍️', keys: ['supermarket', 'clothes', 'mall', 'shop'] },
  { label: 'Loisirs', emoji: '🎳', keys: ['leisure', 'sports_centre', 'bowling_alley', 'cinema'] },
  { label: 'Tourisme', emoji: '🏛️', keys: ['museum', 'attraction', 'viewpoint', 'hotel'] },
  { label: 'Nature', emoji: '🌳', keys: ['park', 'beach', 'garden'] }
];

function getCategory(tags: Record<string, string>) {
  const values = Object.values(tags).map(v => v.toLowerCase());

  if (values.some(v => ['bar', 'pub', 'nightclub'].includes(v))) return 'Bars';
  if (values.some(v => ['restaurant', 'fast_food', 'cafe', 'food_court'].includes(v))) return 'Restaurants';
  if (tags.shop) return 'Commerces';
  if (values.some(v => ['park', 'beach', 'garden'].includes(v))) return 'Nature';
  if (tags.leisure || tags.sport || tags.amenity === 'cinema') return 'Loisirs';
  if (tags.tourism || tags.historic || tags.museum) return 'Tourisme';
  return 'Autres';
}

function getEmoji(tags: Record<string, string>) {
  const values = Object.values(tags).map(v => v.toLowerCase());

  if (values.some(v => ['bar', 'pub', 'nightclub'].includes(v))) return '🍸';
  if (values.some(v => ['restaurant', 'fast_food', 'food_court'].includes(v))) return '🍽️';
  if (tags.amenity === 'cafe') return '☕';
  if (tags.shop) return '🛍️';
  if (values.some(v => ['park', 'garden'].includes(v))) return '🌳';
  if (values.some(v => ['beach'].includes(v))) return '🏖️';
  if (tags.amenity === 'cinema') return '🎬';
  if (tags.sport === 'bowling') return '🎳';
  if (tags.tourism || tags.historic) return '🏛️';
  if (tags.leisure) return '🎯';
  if (tags.amenity === 'hotel' || tags.tourism === 'hotel') return '🏨';
  return '📍';
}

function getAddress(tags: Record<string, string>) {
  const street = tags['addr:street'] || '';
  const number = tags['addr:housenumber'] || '';
  const postcode = tags['addr:postcode'] || '';
  const city = tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || '';

  const first = [number, street].filter(Boolean).join(' ');
  const second = [postcode, city].filter(Boolean).join(' ');

  return [first, second].filter(Boolean).join(', ') || tags['addr:full'] || 'Adresse non renseignée';
}

function getPlaceName(tags: Record<string, string>) {
  return tags.name || tags.brand || tags.operator || tags.amenity || tags.shop || tags.leisure || 'Lieu sans nom';
}

function getOverpassQuery(bounds: maplibregl.LngLatBounds) {
  const south = bounds.getSouth();
  const west = bounds.getWest();
  const north = bounds.getNorth();
  const east = bounds.getEast();

  const box = `${south},${west},${north},${east}`;

  return `
    [out:json][timeout:25];
    (
      node["name"]["amenity"](${box});
      way["name"]["amenity"](${box});
      relation["name"]["amenity"](${box});

      node["name"]["shop"](${box});
      way["name"]["shop"](${box});
      relation["name"]["shop"](${box});

      node["name"]["leisure"](${box});
      way["name"]["leisure"](${box});

      node["name"]["tourism"](${box});
      way["name"]["tourism"](${box});

      node["name"]["historic"](${box});
      way["name"]["historic"](${box});

      node["name"]["sport"](${box});
      way["name"]["sport"](${box});
    );
    out center tags;
  `;
}

export default function App() {
  const [tab, setTab] = useState('Découvrir');
  const [person, setPerson] = useState<Person | null>(null);
  const [selectedListing, setSelectedListing] = useState<SocialListing | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tout');
  const [showCreate, setShowCreate] = useState(false);
  const [liked, setLiked] = useState<number[]>([]);
  const [osmPlaces, setOsmPlaces] = useState<Place[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [mapMessage, setMapMessage] = useState('Zoome sur une ville pour découvrir les établissements.');
  const [activeCategory, setActiveCategory] = useState('Tout');

  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const placeMarkers = useRef<maplibregl.Marker[]>([]);
  const personMarkers = useRef<maplibregl.Marker[]>([]);
  const requestId = useRef(0);
  const searchTimer = useRef<number | null>(null);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };

  const openListing = (listing: SocialListing) => {
    setSelectedListing(listing);
    setSelectedPlace(null);
    setPerson(listing.person);
    setMessage('');
  };

  const loadPlaces = async (instance: maplibregl.Map) => {
    if (instance.getZoom() < 11) {
      setMapMessage('Zoome sur une ville pour découvrir ses établissements.');
      setOsmPlaces([]);
      setLoadingPlaces(false);
      return;
    }

    const bounds = instance.getBounds();
    const latSpan = bounds.getNorth() - bounds.getSouth();
    const lonSpan = bounds.getEast() - bounds.getWest();

    // Limite la taille des zones interrogées pour éviter les requêtes massives.
    if (latSpan > 0.8 || lonSpan > 1.2) {
      setMapMessage('Zoome un peu plus pour charger les établissements.');
      return;
    }

    const currentRequest = ++requestId.current;
    setLoadingPlaces(true);
    setMapMessage('Recherche des établissements autour de toi…');

    const query = getOverpassQuery(bounds);
    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];

    let result: OSMPlace[] | null = null;

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`
        });

        if (!response.ok) continue;

        const data = await response.json();
        result = data.elements || [];
        break;
      } catch {
        // On essaie le serveur de secours.
      }
    }

    if (currentRequest !== requestId.current) return;

    if (!result) {
      setLoadingPlaces(false);
      setMapMessage('Recherche momentanément indisponible. Réessaie dans un instant.');
      return;
    }

    const converted: Place[] = result
      .map(item => {
        const tags = item.tags || {};
        const lat = item.lat ?? item.center?.lat;
        const lon = item.lon ?? item.center?.lon;

        if (lat === undefined || lon === undefined) return null;

        return {
          id: item.id,
          name: getPlaceName(tags),
          address: getAddress(tags),
          emoji: getEmoji(tags),
          people: 0,
          coords: [lon, lat] as [number, number],
          announcement: '',
          kind: getCategory(tags).toUpperCase()
        };
      })
      .filter((place): place is Place => place !== null)
      .filter(place => place.name !== 'Lieu sans nom')
      .slice(0, 100);

    setOsmPlaces(converted);
    setLoadingPlaces(false);
    setMapMessage(
      converted.length
        ? `${converted.length} établissements trouvés dans cette zone.`
        : 'Aucun établissement trouvé dans cette zone.'
    );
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
            'raster-saturation': -0.25,
            'raster-contrast': 0.08,
            'raster-brightness-min': 0.08,
            'raster-brightness-max': 0.95
          }
        }]
      },
      center: [2.35, 46.6],
      zoom: 5.5,
      minZoom: 4,
      maxZoom: 19
    });

    map.current = instance;

    instance.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    instance.on('load', () => {
      loadPlaces(instance);
    });

    instance.on('moveend', () => {
      if (searchTimer.current) window.clearTimeout(searchTimer.current);
      searchTimer.current = window.setTimeout(() => {
        loadPlaces(instance);
      }, 700);
    });

    return () => {
      if (searchTimer.current) window.clearTimeout(searchTimer.current);
      placeMarkers.current.forEach(marker => marker.remove());
      personMarkers.current.forEach(marker => marker.remove());
      instance.remove();
      map.current = null;
    };
  }, [tab]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || !instance.isStyleLoaded()) return;

    placeMarkers.current.forEach(marker => marker.remove());
    placeMarkers.current = [];

    const visiblePlaces = osmPlaces.filter(place => {
      const query = search.trim().toLowerCase();
      const matchesSearch = !query ||
        place.name.toLowerCase().includes(query) ||
        place.address.toLowerCase().includes(query);

      const category = getCategoryFromKind(place.kind);
      const matchesCategory = activeCategory === 'Tout' || category === activeCategory;

      return matchesSearch && matchesCategory;
    });

    visiblePlaces.forEach(place => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'map-place-pin';

      const emoji = document.createElement('span');
      emoji.className = 'place-pin-emoji';
      emoji.textContent = place.emoji;

      const name = document.createElement('span');
      name.className = 'place-pin-name';
      name.textContent = place.name;

      el.append(emoji, name);

      el.addEventListener('click', () => {
        setSelectedPlace(place);
        setSelectedListing(null);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat(place.coords)
        .addTo(instance);

      placeMarkers.current.push(marker);
    });
  }, [osmPlaces, search, activeCategory, tab]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || !instance.isStyleLoaded()) return;

    personMarkers.current.forEach(marker => marker.remove());
    personMarkers.current = [];

    demoListings.forEach((listing, index) => {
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
      activity.textContent = 'Démo';

      info.append(name, activity);
      el.append(avatar, info);

      el.addEventListener('click', () => openListing(listing));

      const offset: [number, number][] = [
        [0.00025, 0.00015],
        [-0.0003, 0.0002],
        [0.00025, -0.0002]
      ][index % 3];

      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([
          listing.place.coords[0] + offset[0],
          listing.place.coords[1] + offset[1]
        ])
        .addTo(instance);

      personMarkers.current.push(marker);
    });
  }, [tab]);

  const getCategoryFromKind = (kind: string) => {
    const value = kind.toLowerCase();
    if (value === 'bars') return 'Bars';
    if (value === 'restaurants') return 'Restaurants';
    if (value === 'commerces') return 'Commerces';
    if (value === 'nature') return 'Nature';
    if (value === 'loisirs') return 'Loisirs';
    if (value === 'tourisme') return 'Tourisme';
    return 'Autres';
  };

  const nav = [
    { name: 'Découvrir', icon: Flame },
    { name: 'Carte', icon: MapPin },
    { name: 'Événements', icon: CalendarDays },
    { name: 'Messages', icon: MessageCircle }
  ];

  const filteredPlaces = osmPlaces.filter(place => {
    const query = search.toLowerCase();
    return place.name.toLowerCase().includes(query) ||
      place.address.toLowerCase().includes(query);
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
            <span className="online">● DÉMO</span>
          </div>

          <div className="people-stack">
            {people.map(p => (
              <article className={`person-tile ${p.color}`} key={p.id}>
                <button className="photo-button" onClick={() => {
                  setPerson(p);
                  setSelectedListing(null);
                  setSelectedPlace(null);
                  setMessage('');
                }}>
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
                    <button className="like" onClick={() => {
                      setLiked([...liked, p.id]);
                      notify(`Tu as aimé le profil de ${p.name} ♥`);
                    }}>♥</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <section className="map-promo">
            <div className="promo-copy">
              <span className="eyebrow">📍 PARTOUT EN FRANCE</span>
              <h2>Sortir &<br />rencontrer</h2>
              <p>Explore les lieux autour de toi et découvre ta ville.</p>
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
            <span className="eyebrow">📍 EXPLORE LA FRANCE</span>
            <h1>La vie est <em>ici.</em></h1>
            <p>Découvre les établissements autour de toi, ville après ville.</p>
          </div>

          <div className="map-search">
            <Search size={18} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un établissement..."
            />
            {search && <button onClick={() => setSearch('')} aria-label="Effacer"><X size={16} /></button>}
          </div>

          <div className="map-filter-row">
            {categories.map(category => (
              <button
                key={category.label}
                className={activeCategory === category.label ? 'map-filter active' : 'map-filter'}
                onClick={() => setActiveCategory(category.label)}
              >
                {category.emoji} {category.label}
              </button>
            ))}
          </div>

          <div className="map-legend">
            <span><i className="legend-place" /> Établissements</span>
            <span><i className="legend-person" /> Profils de démo</span>
          </div>

          <div className="map-frame">
            <div ref={mapContainer} className="map-container" />
            <button className="map-locate" onClick={() => {
              if (!navigator.geolocation) {
                notify('Géolocalisation indisponible');
                return;
              }
              navigator.geolocation.getCurrentPosition(
                pos => map.current?.flyTo({
                  center: [pos.coords.longitude, pos.coords.latitude],
                  zoom: 14
                }),
                () => notify('Position non accessible. Vérifie les autorisations.')
              );
            }}>
              <LocateFixed size={20} />
            </button>
          </div>

          <div className="map-status">
            {loadingPlaces ? <Loader2 size={15} /> : <Navigation size={15} />}
            <span>{mapMessage}</span>
          </div>

          {selectedPlace && (
            <div className="selected-announcement">
              <button className="close-modal" onClick={() => setSelectedPlace(null)}><X size={18} /></button>
              <span className="eyebrow">📍 ÉTABLISSEMENT OPENSTREETMAP</span>
              <h3>{selectedPlace.emoji} {selectedPlace.name}</h3>
              <p>{selectedPlace.address}</p>
              <small>{selectedPlace.kind}</small>
              <button className="send-message" onClick={() => {
                map.current?.flyTo({ center: selectedPlace.coords, zoom: 17 });
              }}>
                <Navigation size={16} /> Voir sur la carte
              </button>
            </div>
          )}

          <div className="live-listings">
            <div className="listing-heading">
              <div>
                <span className="eyebrow">📍 ÉTABLISSEMENTS TROUVÉS</span>
                <h2>{filteredPlaces.length} lieux affichés</h2>
              </div>
              <span className="online">● OSM</span>
            </div>

            {filteredPlaces.slice(0, 30).map(place => (
              <button
                className="listing-card"
                key={place.id}
                onClick={() => {
                  setSelectedPlace(place);
                  map.current?.flyTo({ center: place.coords, zoom: 16 });
                }}
              >
                <span className="place-list-emoji">{place.emoji}</span>
                <div className="listing-copy">
                  <span className="listing-place">{place.kind}</span>
                  <strong>{place.name}</strong>
                  <small>{place.address}</small>
                </div>
                <span className="listing-arrow">›</span>
              </button>
            ))}

            {!loadingPlaces && filteredPlaces.length === 0 && (
              <p className="no-results">
                {mapMessage}
              </p>
            )}
          </div>

          <button className="big-create" onClick={() => setShowCreate(true)}>
            <Plus /> Créer une annonce
          </button>

          <p className="osm-credit">Données cartographiques © OpenStreetMap contributors</p>
        </section>
      )}

      {tab === 'Événements' && (
        <section className="other-page">
          <span className="eyebrow">🎉 LES PLANS DU MOMENT</span>
          <h1>On fait<br /><em>quoi ce soir ?</em></h1>
          <div className="event-card">
            <div className="event-emoji">🍹</div>
            <span>AFTERWORK · DÉMO</span>
            <h2>Un verre & des rencontres</h2>
            <p>Retrouve des personnes qui ont envie de partager un moment.</p>
            <button onClick={() => notify('Événement de démonstration')}>Découvrir →</button>
          </div>
          <div className="event-card orange-event">
            <div className="event-emoji">🎳</div>
            <span>ACTIVITÉ · DÉMO</span>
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
            <p>La messagerie sera activée avec les vrais comptes utilisateurs.</p>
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
            }}><X /></button>
            <img className="modal-photo" src={person.photo} alt="" />
            <div className="modal-body">
              <span className="eyebrow">✨ PROFIL DE DÉMONSTRATION</span>
              <h2>{person.name}, {person.age}</h2>
              <span className="modal-status">● {person.status}</span>
              <p>{person.text}</p>

              {selectedListing && (
                <div className="selected-announcement">
                  <strong>{selectedListing.place.emoji} {selectedListing.place.name}</strong>
                  <p>{selectedListing.message}</p>
                  <small>{selectedListing.place.address}</small>
                  {selectedListing.group && (
                    <span className="group-badge"><Users size={13} /> Groupe de démonstration</span>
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
                  >{m}</button>
                ))}
              </div>
              <button className="send-message" disabled={!message} onClick={() => {
                notify('Démo : message non envoyé');
                setPerson(null);
                setSelectedListing(null);
              }}>
                <Send size={17} /> Envoyer
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="person-modal create-modal" onClick={e => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setShowCreate(false)}><X /></button>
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
