

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Search, SlidersHorizontal, LocateFixed, Plus,
  MessageCircle, UserRound, X, ShieldCheck,
  Navigation, ChevronRight, Moon, Sun, Sunset,
  Heart, Users, Send, Sparkles
} from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';

type Profile = {
  name: string;
  age: number;
  photo: string;
  status: string;
  description: string;
};

type Venue = {
  id: number;
  name: string;
  category: string;
  address: string;
  coordinates: [number, number];
  people: number;
  profiles: Profile[];
};

const venues: Venue[] = [
  {
    id: 1,
    name: 'The Barrel',
    category: 'Bar',
    address: 'Carré d’Or, Cannes',
    coordinates: [7.0236, 43.5527],
    people: 2,
    profiles: [
      {
        name: 'Luna',
        age: 24,
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500',
        status: 'Disponible maintenant',
        description: 'Un verre, une discussion et de nouvelles rencontres.'
      },
      {
        name: 'Maya',
        age: 26,
        photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500',
        status: 'Avec Luna',
        description: 'On profite de la soirée, venez nous rejoindre !'
      }
    ]
  },
  {
    id: 2,
    name: 'Morrison’s',
    category: 'Pub',
    address: 'Centre-ville, Cannes',
    coordinates: [7.0198, 43.5535],
    people: 1,
    profiles: [
      {
        name: 'Tom & Hugo',
        age: 27,
        photo: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=500',
        status: 'Cherchent du monde',
        description: 'Une partie de billard ?'
      }
    ]
  },
  {
    id: 3,
    name: 'La Môme',
    category: 'Restaurant',
    address: 'Rue Florian, Cannes',
    coordinates: [7.0261, 43.5514],
    people: 2,
    profiles: [
      {
        name: 'Sarah',
        age: 25,
        photo: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=500',
        status: 'Ouverte aux rencontres',
        description: 'Envie de rencontrer de nouvelles personnes.'
      }
    ]
  },
  {
    id: 4,
    name: 'Bowling de Cannes',
    category: 'Activité',
    address: 'Cannes',
    coordinates: [7.0125, 43.5652],
    people: 3,
    profiles: [
      {
        name: 'Les Strikeuses',
        age: 24,
        photo: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=500',
        status: 'Cherchent 2 personnes',
        description: 'On cherche deux personnes pour jouer au billard après !'
      }
    ]
  },
  {
    id: 5,
    name: 'Plage 3.14',
    category: 'Plage',
    address: 'Boulevard de la Croisette, Cannes',
    coordinates: [7.0345, 43.5504],
    people: 1,
    profiles: [
      {
        name: 'Chloé',
        age: 25,
        photo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500',
        status: 'Disponible maintenant',
        description: 'Petit moment plage et bonne humeur.'
      }
    ]
  }
];

function App() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  const [selected, setSelected] = useState<Venue | null>(venues[0]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [filter, setFilter] = useState('Tout');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showSafety, setShowSafety] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const mapInstance = new maplibregl.Map({
      container: mapContainer.current,
      // Fond cartographique OpenStreetMap via tuiles raster publiques.
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: [
              'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
              'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
            ],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm',
            paint: {
              'raster-saturation': -0.85,
              'raster-contrast': 0.25,
              'raster-brightness-min': 0.05,
              'raster-brightness-max': 0.65
            }
          }
        ]
      },
      center: [7.023, 43.553],
      zoom: 14.5,
      pitch: 45,
      bearing: -15,
      maxPitch: 60
    });

    map.current = mapInstance;

    venues.forEach((venue) => {
      const element = document.createElement('button');
      element.className = 'why-marker';
      element.innerHTML = `
        <span class="marker-pulse"></span>
        <span class="marker-count">${venue.people}</span>
        <span class="marker-name">${venue.name}</span>
      `;
      element.type = 'button';
      element.addEventListener('click', () => setSelected(venue));

      new maplibregl.Marker({
        element,
        anchor: 'bottom'
      })
        .setLngLat(venue.coordinates)
        .addTo(mapInstance);
    });

    return () => {
      mapInstance.remove();
      map.current = null;
    };
  }, []);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };

  const filteredVenues = venues.filter((venue) => {
    const matchesSearch =
      venue.name.toLowerCase().includes(search.toLowerCase()) ||
      venue.address.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'Tout' ||
      (filter === 'Solo' && venue.profiles.length === 1) ||
      (filter === 'Groupes' && venue.people > 1);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-symbol">W</span>
          <div>
            <strong>WHY NOT</strong>
            <small>ON N'A JAMAIS ÉTÉ AUSSI PROCHES.</small>
          </div>
        </div>

        <div className="live-indicator">
          <span /> LIVE
        </div>

        <button className="icon-button" onClick={() => setShowSafety(true)}>
          <ShieldCheck size={19} />
        </button>
      </header>

      <section className="map-section">
        <div ref={mapContainer} className="map-container" />

        <div className="map-overlay-top">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Un lieu, une adresse..."
            />
            <SlidersHorizontal size={18} />
          </div>

          <div className="filter-row">
            {['Tout', 'Solo', 'Groupes'].map((item) => (
              <button
                key={item}
                className={filter === item ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <button
          className="locate-button"
          onClick={() => {
            if (!navigator.geolocation) {
              notify('Géolocalisation indisponible');
              return;
            }

            navigator.geolocation.getCurrentPosition(
              (position) => {
                map.current?.flyTo({
                  center: [
                    position.coords.longitude,
                    position.coords.latitude
                  ],
                  zoom: 15
                });
              },
              () => notify('Position non accessible')
            );
          }}
        >
          <LocateFixed size={21} />
        </button>

        <div className="map-caption">
          <span className="live-dot" />
          <span>{filteredVenues.length} lieux à découvrir</span>
        </div>
      </section>

      <section className="bottom-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">AUTOUR DE TOI</span>
            <h2>La vie se passe ici.</h2>
          </div>
          <button className="add-button" onClick={() => setShowCreate(true)}>
            <Plus size={19} /> Créer
          </button>
        </div>

        <div className="venue-list">
          {filteredVenues.map((venue) => (
            <button
              className={
                selected?.id === venue.id
                  ? 'venue-card selected'
                  : 'venue-card'
              }
              key={venue.id}
              onClick={() => {
                setSelected(venue);
                map.current?.flyTo({
                  center: venue.coordinates,
                  zoom: 16,
                  pitch: 45,
                  duration: 900
                });
              }}
            >
              <div className="venue-icon">
                {venue.category === 'Bar' ? '🍸' :
                  venue.category === 'Plage' ? '🌊' :
                    venue.category === 'Activité' ? '🎳' :
                      venue.category === 'Pub' ? '🍻' : '🍽️'}
              </div>

              <div className="venue-info">
                <strong>{venue.name}</strong>
                <span>{venue.address}</span>
                <small>{venue.profiles[0]?.status}</small>
              </div>

              <div className="venue-people">
                <Users size={15} />
                {venue.people}
                <ChevronRight size={16} />
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="selected-panel">
            <div className="selected-heading">
              <div>
                <span className="eyebrow">SUR PLACE</span>
                <h3>{selected.name}</h3>
                <p>{selected.address}</p>
              </div>
              <button className="icon-button" onClick={() => setSelected(null)}>
                <X size={19} />
              </button>
            </div>

            <div className="profile-list">
              {selected.profiles.map((person) => (
                <button
                  className="person-card"
                  key={person.name}
                  onClick={() => setProfile(person)}
                >
                  <img src={person.photo} alt="" />
                  <div>
                    <strong>{person.name}, {person.age}</strong>
                    <span>{person.status}</span>
                    <small>{person.description}</small>
                  </div>
                  <MessageCircle size={19} />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <nav className="bottom-nav">
        <button className="nav-active"><Navigation size={20} />Carte</button>
        <button onClick={() => notify('Messagerie bientôt disponible')}>
          <MessageCircle size={20} />Messages
        </button>
        <button onClick={() => notify('Ton profil arrive bientôt')}>
          <UserRound size={20} />Profil
        </button>
      </nav>

      {profile && (
        <div className="modal-backdrop" onClick={() => setProfile(null)}>
          <div className="profile-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setProfile(null)}>
              <X />
            </button>
            <img className="profile-cover" src={profile.photo} alt="" />
            <div className="profile-content">
              <span className="eyebrow">WHY NOT MEET?</span>
              <h2>{profile.name}, {profile.age}</h2>
              <p>{profile.description}</p>
              <div className="status-pill">{profile.status}</div>
              <button
                className="primary-button"
                onClick={() => {
                  notify('Demande de rencontre simulée');
                  setProfile(null);
                }}
              >
                <Heart size={18} /> Demander à rejoindre
              </button>
              <button
                className="secondary-button"
                onClick={() => notify('Conversation bientôt disponible')}
              >
                <MessageCircle size={18} /> Envoyer un message
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCreate(false)}>
              <X />
            </button>
            <span className="eyebrow">LANCE LE MOUVEMENT</span>
            <h2>Tu fais quoi ce soir ?</h2>
            <p>Crée une annonce temporaire pour rencontrer du monde.</p>
            <input placeholder="Ton activité (ex : prendre un verre)" />
            <input placeholder="Lieu public souhaité" />
            <button
              className="primary-button"
              onClick={() => {
                setShowCreate(false);
                notify('Démo : annonce non publiée');
              }}
            >
              <Sparkles size={18} /> Continuer
            </button>
          </div>
        </div>
      )}

      {showSafety && (
        <div className="modal-backdrop" onClick={() => setShowSafety(false)}>
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowSafety(false)}>
              <X />
            </button>
            <ShieldCheck size={35} />
            <h2>Ta sécurité avant tout.</h2>
            <p>
              La carte affiche des lieux publics. Cette démonstration n'envoie
              pas ta position GPS à d'autres utilisateurs.
            </p>
            <button className="primary-button" onClick={() => setShowSafety(false)}>
              J'ai compris
            </button>
          </div>
        </div>
      )}

      {toast && <div className="toast-message">{toast}</div>}
    </main>
  );
}

export default App;
