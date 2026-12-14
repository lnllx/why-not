
import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Flame, MapPin, CalendarDays, MessageCircle, UserRound,
  X, Send, Sparkles, Plus, Search, Users, LocateFixed,
  Navigation, Loader2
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
  id: string;
  name: string;
  address: string;
  emoji: string;
  coords: [number, number];
  kind: string;
  sourceType?: string;
};

type Listing = {
  id: number;
  personId: number;
  placeId: string;
  message: string;
  group?: boolean;
  count: number;
};

type OSMElement = {
  type?: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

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

const peopleById = new Map<number, Person>(people.map(p => [p.id, p]));

const demoPlaces: Place[] = [
  {
    id: 'demo-barrel',
    name: 'The Barrel',
    address: 'Carré d’Or, Cannes',
    emoji: '🍸',
    coords: [7.0236, 43.5527],
    kind: 'Bars'
  },
  {
    id: 'demo-morrisons',
    name: 'Morrison’s',
    address: 'Centre-ville, Cannes',
    emoji: '🍻',
    coords: [7.0198, 43.5535],
    kind: 'Bars'
  },
  {
    id: 'demo-la-mome',
    name: 'La Môme',
    address: 'Rue Florian, Cannes',
    emoji: '🥂',
    coords: [7.0261, 43.5514],
    kind: 'Restaurants'
  },
  {
    id: 'demo-bowling',
    name: 'Bowling de Cannes',
    address: 'Cannes',
    emoji: '🎳',
    coords: [7.0125, 43.5652],
    kind: 'Loisirs'
  },
  {
    id: 'demo-plage-314',
    name: 'Plage 3.14',
    address: 'Croisette, Cannes',
    emoji: '🌊',
    coords: [7.0345, 43.5504],
    kind: 'Nature'
  }
];

const demoListings: Listing[] = [
  {
    id: 1,
    personId: 1,
    placeId: 'demo-barrel',
    message: 'Je cherche du monde pour un verre 🍸',
    count: 1
  },
  {
    id: 2,
    personId: 2,
    placeId: 'demo-morrisons',
    message: 'On cherche du monde pour le billard !',
    count: 2,
    group: true
  },
  {
    id: 3,
    personId: 3,
    placeId: 'demo-la-mome',
    message: 'Envie de faire connaissance ✨',
    count: 1
  },
  {
    id: 4,
    personId: 1,
    placeId: 'demo-bowling',
    message: 'Qui est partant pour une partie ?',
    count: 3,
    group: true
  }
];

const listingsByPlace = new Map<string, Listing[]>();
demoListings.forEach(listing => {
  const list = listingsByPlace.get(listing.placeId) ?? [];
  list.push(listing);
  listingsByPlace.set(listing.placeId, list);
});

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

const categories = [
  { label: 'Tout', emoji: '📍' },
  { label: 'Bars', emoji: '🍸' },
  { label: 'Restaurants', emoji: '🍽️' },
  { label: 'Commerces', emoji: '🛍️' },
  { label: 'Loisirs', emoji: '🎳' },
  { label: 'Tourisme', emoji: '🏛️' },
  { label: 'Nature', emoji: '🌳' }
];

function getCategory(tags: Record<string, string>) {
  const values = Object.values(tags).map(value => value.toLowerCase());

  if (['bar', 'pub', 'nightclub'].some(value => values.includes(value))) return 'Bars';

  if (
    ['restaurant', 'fast_food', 'cafe', 'food_court']
      .some(value => values.includes(value))
  ) return 'Restaurants';

  if (tags.shop) return 'Commerces';

  if (['park', 'beach', 'garden'].some(value => values.includes(value))) return 'Nature';

  if (tags.leisure || tags.sport || tags.amenity === 'cinema') return 'Loisirs';

  if (tags.tourism || tags.historic || tags.amenity === 'museum') return 'Tourisme';

  return 'Tout';
}

function getEmoji(tags: Record<string, string>) {
  if (tags.amenity === 'bar' || tags.amenity === 'pub') return '🍸';
  if (tags.amenity === 'restaurant') return '🍽️';
  if (tags.amenity === 'cafe') return '☕';
  if (tags.shop) return '🛍️';
  if (tags.leisure === 'park') return '🌳';
  if (tags.amenity === 'cinema') return '🎬';
  if (tags.sport === 'bowling') return '🎳';
  if (tags.tourism || tags.historic) return '🏛️';
  if (tags.leisure) return '🎯';
  return '📍';
}

function getName(tags: Record<string, string>) {
  return tags.name || tags.brand || tags.operator || 'Lieu sans nom';
}

function getAddress(tags: Record<string, string>) {
  const street = tags['addr:street'] || '';
  const number = tags['addr:housenumber'] || '';
  const postcode = tags['addr:postcode'] || '';
  const city = tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || '';

  const first = [number, street].filter(Boolean).join(' ');
  const second = [postcode, city].filter(Boolean).join(' ');

  return [first, second].filter(Boolean).join(', ') ||
    tags['addr:full'] ||
    'Adresse non renseignée';
}

function convertOSM(elements: OSMElement[]): Place[] {
  return elements
    .map(item => {
      const tags = item.tags || {};

      // Un node possède ses propres coordonnées GPS.
      // Un way ou une relation peut n'avoir qu'un centre géométrique approximatif.
      const lat = item.lat ?? item.center?.lat;
      const lon = item.lon ?? item.center?.lon;

      if (lat === undefined || lon === undefined) return null;

      return {
        id: `osm-${item.type ?? 'x'}-${item.id}`,
        name: getName(tags),
        address: getAddress(tags),
        emoji: getEmoji(tags),
        coords: [lon, lat] as [number, number],
        kind: getCategory(tags),
        sourceType: item.type
      };
    })
    .filter((place): place is Place => place !== null)
    .filter(place => place.name !== 'Lieu sans nom');
}

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function distanceMeters(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

/**
 * IMPORTANT :
 * Les coordonnées des lieux de démonstration ne sont jamais utilisées
 * pour placer une épingle sur la carte.
 *
 * Un lieu de démonstration n'est conservé que si OpenStreetMap fournit
 * une correspondance de nom à proximité. La position affichée vient alors
 * exclusivement des données OpenStreetMap.
 *
 * Lorsqu'un node existe, il est préféré au centre d'un way ou d'une relation.
 */
function mergePlaces(osm: Place[]): Place[] {
  const used = new Set<string>();

  const verifiedDemo = demoPlaces.flatMap(place => {
    const candidates = osm
      .filter(other =>
        !used.has(other.id) &&
        normalizeName(other.name) === normalizeName(place.name) &&
        distanceMeters(other.coords, place.coords) < 400
      )
      .sort((a, b) => {
        // Préférer les coordonnées d'un node, qui sont un point GPS explicite.
        const priorityA = a.sourceType === 'node' ? 0 : 1;
        const priorityB = b.sourceType === 'node' ? 0 : 1;

        if (priorityA !== priorityB) return priorityA - priorityB;

        return distanceMeters(a.coords, place.coords) -
          distanceMeters(b.coords, place.coords);
      });

    const match = candidates[0];

    // Aucune correspondance fiable : ne pas afficher la position fictive.
    if (!match) return [];

    used.add(match.id);

    return [{
      ...place,
      address: match.address !== 'Adresse non renseignée'
        ? match.address
        : place.address,
      coords: match.coords,
      sourceType: match.sourceType
    }];
  });

  const seen = new Set<string>();

  const others = osm.filter(place => {
    if (used.has(place.id) || seen.has(place.id)) return false;
    seen.add(place.id);
    return true;
  });

  return [...verifiedDemo, ...others];
}

function buildQuery(bounds: maplibregl.LngLatBounds) {
  const box = [
    bounds.getSouth(),
    bounds.getWest(),
    bounds.getNorth(),
    bounds.getEast()
  ].join(',');

  return `
    [out:json][timeout:35];
    (
      nwr["name"]["amenity"](${box});
      nwr["name"]["shop"](${box});
      nwr["name"]["leisure"](${box});
      nwr["name"]["tourism"](${box});
      nwr["name"]["historic"](${box});
      nwr["name"]["sport"](${box});
      nwr["name"]["craft"](${box});
    );
    out center tags;
  `;
}

export default function App() {
  const [tab, setTab] = useState('Découvrir');
  const [person, setPerson] = useState<Person | null>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tout');
  const [showCreate, setShowCreate] = useState(false);
  const [osmPlaces, setOsmPlaces] = useState<Place[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [mapMessage, setMapMessage] = useState(
    'Zoome sur une ville pour découvrir les établissements.'
  );
  const [mapReady, setMapReady] = useState(false);

  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const placeMarkers = useRef<maplibregl.Marker[]>([]);
  const requestId = useRef(0);
  const timer = useRef<number | null>(null);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };

  const allPlaces = useMemo(() => mergePlaces(osmPlaces), [osmPlaces]);

  const placesById = useMemo(
    () => new Map(allPlaces.map(place => [place.id, place])),
    [allPlaces]
  );

  const filteredPlaces = useMemo(
    () =>
      allPlaces.filter(place => {
        const matchesSearch =
          place.name.toLowerCase().includes(search.toLowerCase()) ||
          place.address.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
          activeCategory === 'Tout' || place.kind === activeCategory;

        return matchesSearch && matchesCategory;
      }),
    [allPlaces, search, activeCategory]
  );

  const openListing = (listing: Listing) => {
    setSelectedListing(listing);
    setSelectedPlace(null);
    setPerson(peopleById.get(listing.personId) ?? null);
    setMessage('');
  };

  const selectedListingPlace = selectedListing
    ? placesById.get(selectedListing.placeId)
    : undefined;

  const loadPlaces = async (instance: maplibregl.Map) => {
    if (instance.getZoom() < 12) {
      requestId.current++;
      setOsmPlaces([]);
      setMapMessage('Zoome davantage sur une ville pour charger les établissements.');
      setLoadingPlaces(false);
      return;
    }

    const bounds = instance.getBounds();
    const latSpan = bounds.getNorth() - bounds.getSouth();
    const lonSpan = bounds.getEast() - bounds.getWest();

    if (latSpan > 0.6 || lonSpan > 0.8) {
      requestId.current++;
      setOsmPlaces([]);
      setMapMessage('Zoome un peu plus pour charger les lieux de ce quartier.');
      setLoadingPlaces(false);
      return;
    }

    const id = ++requestId.current;
    setLoadingPlaces(true);
    setMapMessage('Recherche des établissements…');

    const query = buildQuery(bounds);
    const servers = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://overpass.nchc.org.tw/api/interpreter'
    ];

    let elements: OSMElement[] | null = null;
    let lastError = 'Les serveurs de données sont momentanément indisponibles.';

    for (const server of servers) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 45000);

      try {
        const response = await fetch(server, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal
        });

        const body = await response.text();

        if (!response.ok) {
          lastError = `Serveur temporairement indisponible (${response.status}).`;
          continue;
        }

        let data: { elements?: OSMElement[]; remark?: string };

        try {
          data = JSON.parse(body);
        } catch {
          lastError = 'Le serveur a renvoyé une réponse illisible.';
          continue;
        }

        if (data.remark) {
          lastError = 'Le serveur cartographique est temporairement surchargé.';
          continue;
        }

        if (!Array.isArray(data.elements)) {
          lastError = 'La réponse du serveur ne contient pas de lieux.';
          continue;
        }

        elements = data.elements;
        break;
      } catch {
        lastError = 'Impossible de joindre le serveur cartographique.';
      } finally {
        window.clearTimeout(timeout);
      }
    }

    if (id !== requestId.current) return;

    if (elements === null) {
      // Ne pas conserver les anciennes épingles si la nouvelle recherche échoue.
      setOsmPlaces([]);
      setLoadingPlaces(false);
      setMapMessage(lastError);
      return;
    }

    const places = convertOSM(elements);
    setOsmPlaces(places);
    setLoadingPlaces(false);

    setMapMessage(
      places.length > 0
        ? `${places.length} établissements trouvés dans cette zone.`
        : 'Aucun établissement nommé trouvé dans cette zone. Essaie un autre quartier.'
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
          source: 'osm'
        }]
      },
      center: [7.023, 43.553],
      zoom: 14,
      minZoom: 4,
      maxZoom: 19
    });

    map.current = instance;

    instance.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );

    instance.on('load', () => {
      setMapReady(true);
      loadPlaces(instance);
    });

    instance.on('moveend', () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
      }

      timer.current = window.setTimeout(() => {
        loadPlaces(instance);
      }, 900);
    });

    return () => {
      requestId.current++;

      if (timer.current !== null) {
        window.clearTimeout(timer.current);
      }

      placeMarkers.current.forEach(marker => marker.remove());
      placeMarkers.current = [];

      instance.remove();
      map.current = null;
      setMapReady(false);
    };
  }, [tab]);

  useEffect(() => {
    const instance = map.current;

    if (!mapReady || tab !== 'Carte' || !instance) return;

    placeMarkers.current.forEach(marker => marker.remove());
    placeMarkers.current = [];

    filteredPlaces.forEach(place => {
      const listings = listingsByPlace.get(place.id) ?? [];

      const wrap = document.createElement('div');
      wrap.className = 'map-marker-wrap';
      if (listings.length > 0) wrap.style.zIndex = '2';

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

      if (listings.length > 0) {
        const total = listings.reduce((sum, item) => sum + item.count, 0);

        const uniquePeople = Array.from(
          new Set(listings.map(item => item.personId))
        )
          .map(id => peopleById.get(id))
          .filter((p): p is Person => p !== undefined);

        const row = document.createElement('span');
        row.className = 'place-pin-people';

        uniquePeople.slice(0, 3).forEach(p => {
          const avatar = document.createElement('img');
          avatar.className = 'place-pin-avatar';
          avatar.src = p.photo;
          avatar.alt = `Profil de démonstration de ${p.name}`;
          row.append(avatar);
        });

        const count = document.createElement('span');
        count.className = 'place-pin-count';
        count.textContent = total > 1 ? `${total} personnes` : '1 personne';
        row.append(count);

        el.append(row);
      }

      el.addEventListener('click', () => setSelectedPlace(place));
      wrap.append(el);

      const marker = new maplibregl.Marker({
        element: wrap,
        // Le point GPS correspond au centre de la bulle.
        anchor: 'center'
      })
        .setLngLat(place.coords)
        .addTo(instance);

      placeMarkers.current.push(marker);
    });

    return () => {
      placeMarkers.current.forEach(marker => marker.remove());
      placeMarkers.current = [];
    };
  }, [mapReady, tab, filteredPlaces]);

  const nav = [
    { name: 'Découvrir', icon: Flame },
    { name: 'Carte', icon: MapPin },
    { name: 'Événements', icon: CalendarDays },
    { name: 'Messages', icon: MessageCircle }
  ];

  const selectedPlaceListings = selectedPlace
    ? listingsByPlace.get(selectedPlace.id) ?? []
    : [];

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
                    <button className="like" onClick={() => notify(`Tu as aimé le profil de ${p.name} ♥`)}>♥</button>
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
              onChange={event => setSearch(event.target.value)}
              placeholder="Rechercher un établissement..."
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <X size={16} />
              </button>
            )}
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
                position => map.current?.flyTo({
                  center: [
                    position.coords.longitude,
                    position.coords.latitude
                  ],
                  zoom: 15
                }),
                () => notify('Position non accessible. Vérifie les autorisations.')
              );
            }}>
              <LocateFixed size={20} />
            </button>
          </div>

          <div className="map-status">
            {loadingPlaces ? <Loader2 size={16} /> : <Navigation size={16} />}
            <span>{mapMessage}</span>
          </div>

          {selectedPlace && (
            <div className="selected-announcement">
              <button className="close-modal" onClick={() => setSelectedPlace(null)}>
                <X size={18} />
              </button>

              <span className="eyebrow">📍 ÉTABLISSEMENT</span>
              <h3>{selectedPlace.emoji} {selectedPlace.name}</h3>
              <p>{selectedPlace.address}</p>
              <small>{selectedPlace.kind}</small>

              <h3>Personnes sur WHY NOT</h3>

              {selectedPlaceListings.map(listing => {
                const p = peopleById.get(listing.personId);
                if (!p) return null;

                return (
                  <button
                    className="listing-card"
                    key={listing.id}
                    onClick={() => openListing(listing)}
                  >
                    <img src={p.photo} alt="" />
                    <div className="listing-copy">
                      <strong>
                        {listing.group ? `${p.name} + ${listing.count}` : p.name}
                      </strong>
                      <span>{listing.message}</span>
                      <small>Profil de démonstration</small>
                    </div>
                  </button>
                );
              })}

              {selectedPlaceListings.length === 0 && (
                <p>Aucun profil de démonstration associé à ce lieu.</p>
              )}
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

            {filteredPlaces.slice(0, 40).map(place => (
              <button
                className="listing-card"
                key={place.id}
                onClick={() => {
                  setSelectedPlace(place);
                  map.current?.flyTo({
                    center: place.coords,
                    zoom: 17
                  });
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

            {filteredPlaces.length === 0 && (
              <p className="no-results">Aucun lieu dans cette recherche.</p>
            )}
          </div>

          <button className="big-create" onClick={() => setShowCreate(true)}>
            <Plus /> Créer une annonce
          </button>

          <p className="osm-credit">
            Données cartographiques © OpenStreetMap contributors
          </p>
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

      <footer className="bottom-note">
        WHY NOT · CE SOIR, TOUT PEUT ARRIVER.
      </footer>

      {person && (
        <div className="modal-backdrop" onClick={() => {
          setPerson(null);
          setSelectedListing(null);
        }}>
          <div className="person-modal" onClick={event => event.stopPropagation()}>
            <button className="close-modal" onClick={() => {
              setPerson(null);
              setSelectedListing(null);
            }}>
              <X />
            </button>

            <img className="modal-photo" src={person.photo} alt="" />

            <div className="modal-body">
              <span className="eyebrow">✨ PROFIL DE DÉMONSTRATION</span>
              <h2>{person.name}, {person.age}</h2>
              <span className="modal-status">● {person.status}</span>
              <p>{person.text}</p>

              {selectedListing && selectedListingPlace && (
                <div className="selected-announcement">
                  <strong>{selectedListingPlace.emoji} {selectedListingPlace.name}</strong>
                  <p>{selectedListing.message}</p>
                  <small>{selectedListingPlace.address}</small>
                  {selectedListing.group && (
                    <span className="group-badge">
                      <Users size={13} /> Groupe de démonstration
                    </span>
                  )}
                </div>
              )}

              <h3>Tu lui écris quoi ? 💬</h3>

              <div className="message-options">
                {messages.map(item => (
                  <button
                    className={message === item ? 'selected-message' : ''}
                    key={item}
                    onClick={() => setMessage(item)}
                  >
                    {item}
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
          <div className="person-modal create-modal" onClick={event => event.stopPropagation()}>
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
