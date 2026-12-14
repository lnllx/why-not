import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Flame, MapPin, CalendarDays, MessageCircle, UserRound,
  X, Send, Sparkles, Plus, Search, Users, LocateFixed,
  Navigation, Loader2, Music2, Heart, ArrowLeft, Bell,
  Star, Check, Clock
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

type ProfileDetails = {
  relationship: string;
  lookingFor: string;
  interests: string[];
  artists: string[];
  lastSong: string;
  lastArtist: string;
  mood: string;
  drink: string;
  languages: string[];
  funFacts: string[];
  icebreaker: string;
};

type Place = {
  id: string;
  name: string;
  address: string;
  emoji: string;
  coords: [number, number];
  kind: string;
  sourceType?: string;
  isDemo?: boolean;
  locationVerified?: boolean;
};

type Listing = {
  id: number;
  personId: number;
  placeId: string;
  message: string;
  group?: boolean;
  count: number;
  expiresAt?: number;
};

type OSMElement = {
  type?: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

type ChatMessage = {
  id: number;
  fromMe: boolean;
  text: string;
  time: string;
};

type DemoConversation = {
  id: number;
  personId: number;
  name: string;
  subtitle: string;
  preview: string;
  time: string;
  unread: number;
  messages: ChatMessage[];
};

type AppNotification = {
  id: number;
  text: string;
  time: string;
  read: boolean;
};

const people: Person[] = [
  {
    id: 1,
    name: 'Luna',
    age: 24,
    city: 'Cannes',
    status: 'Disponible maintenant',
    text: 'Un verre, de la musique et de nouvelles rencontres ✨',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
    color: 'pink'
  },
  {
    id: 2,
    name: 'Maya',
    age: 26,
    city: 'Cannes',
    status: 'Envie de sortir',
    text: 'On profite de la soirée ? 💃',
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=85',
    color: 'orange'
  },
  {
    id: 3,
    name: 'Chloé',
    age: 25,
    city: 'Cannes',
    status: 'Disponible ce soir',
    text: 'Toujours partante pour une nouvelle aventure 🌴',
    photo: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=85',
    color: 'purple'
  }
];

const chatOnlyPeople: Person[] = [
  {
    id: 4,
    name: 'Sarah',
    age: 26,
    city: 'Cannes',
    status: 'À La Môme ce soir',
    text: 'Un bon dîner, un verre et de belles rencontres 🥂',
    photo: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900&q=85',
    color: 'pink'
  },
  {
    id: 5,
    name: 'Toi',
    age: 25,
    city: 'Cannes',
    status: 'Disponible maintenant',
    text: 'Partant pour faire de nouvelles rencontres ✨',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&q=85',
    color: 'pink'
  }
];

const peopleById = new Map<number, Person>(
  [...people, ...chatOnlyPeople].map(p => [p.id, p])
);

const profileDetails: Record<number, ProfileDetails> = {
  1: {
    relationship: 'Célibataire',
    lookingFor: 'Je laisse la vie faire ✨',
    interests: ['Voyages ✈️', 'Musique 🎶', 'Plage 🏖️', 'Danse 💃', 'Cocktails 🍸'],
    artists: ['Dua Lipa', 'David Guetta', 'The Weeknd'],
    lastSong: 'Houdini',
    lastArtist: 'Dua Lipa',
    mood: 'Envie de sortir et de rencontrer du monde',
    drink: 'Un bon spritz 🍹',
    languages: ['Français', 'Anglais'],
    funFacts: [
      'Mon plaisir coupable : danser dans ma cuisine.',
      'Mon rendez-vous idéal : un verre face à la mer.',
      'Je peux parler de voyages pendant des heures.'
    ],
    icebreaker: 'Tu connais un endroit sympa pour écouter de la musique à Cannes ?'
  },
  2: {
    relationship: 'Célibataire',
    lookingFor: 'Faire de belles rencontres 💗',
    interests: ['Restaurants 🍝', 'Mode 👗', 'Voyages 🌍', 'Concerts 🎤', 'Sport 🏄‍♀️'],
    artists: ['Angèle', 'Bad Bunny', 'Aya Nakamura'],
    lastSong: 'La Fama',
    lastArtist: 'Rosalía',
    mood: 'Partante pour une soirée improvisée',
    drink: 'Un mojito 🍃',
    languages: ['Français', 'Anglais', 'Espagnol'],
    funFacts: [
      'Je choisis toujours le dessert en premier.',
      'Mon prochain voyage : les Baléares.',
      'Je suis imbattable au blind test.'
    ],
    icebreaker: 'Tu es plutôt soirée dansante ou terrasse au bord de mer ?'
  },
  3: {
    relationship: 'Célibataire',
    lookingFor: 'Ouverte aux rencontres',
    interests: ['Soleil ☀️', 'Gastronomie 🍽️', 'Photographie 📸', 'Nature 🌿', 'Apéros 🥂'],
    artists: ['Jungle', 'Calvin Harris', 'Charlotte Cardin'],
    lastSong: 'Ain’t Nobody',
    lastArtist: 'Jungle',
    mood: 'Envie de profiter de la soirée',
    drink: 'Un verre de rosé bien frais',
    languages: ['Français', 'Anglais'],
    funFacts: [
      'Je ne dis jamais non à une glace.',
      'J’adore découvrir des petits restaurants.',
      'Je préfère les plans improvisés.'
    ],
    icebreaker: 'Tu as une bonne adresse de glacier dans le coin ?'
  },
  4: {
    relationship: 'Célibataire',
    lookingFor: 'Je laisse la vie faire ✨',
    interests: ['Restaurants 🍝', 'Voyages ✈️', 'Musique 🎧', 'Coucher de soleil 🌅', 'Mode 👠'],
    artists: ['David Guetta', 'Bad Bunny', 'Angèle'],
    lastSong: 'Unholy',
    lastArtist: 'Sam Smith',
    mood: 'Un dîner qui se prolonge autour d’un verre',
    drink: 'Un espresso martini ☕',
    languages: ['Français', 'Anglais', 'Italien'],
    funFacts: [
      'Mon plaisir coupable : les frites à minuit.',
      'Mon rendez-vous idéal : un verre face à la mer.',
      'Mon prochain voyage : l’Italie 🇮🇹.'
    ],
    icebreaker: 'Tu connais un joli bar pour continuer la soirée ?'
  }
};

const demoPlaces: Place[] = [
  {
    id: 'demo-barrel',
    name: 'The Barrel',
    address: 'Position de démonstration — adresse non vérifiée',
    emoji: '🍸',
    coords: [7.0236, 43.5527],
    kind: 'Bars',
    isDemo: true,
    locationVerified: false
  },
  {
    id: 'demo-morrisons',
    name: 'Morrison’s',
    address: 'Position de démonstration — adresse non vérifiée',
    emoji: '🍻',
    coords: [7.0198, 43.5535],
    kind: 'Bars',
    isDemo: true,
    locationVerified: false
  },
  {
    id: 'demo-la-mome',
    name: 'La Môme',
    address: 'Position de démonstration — adresse non vérifiée',
    emoji: '🥂',
    coords: [7.0261, 43.5514],
    kind: 'Restaurants',
    isDemo: true,
    locationVerified: false
  },
  {
    id: 'demo-bowling',
    name: 'Bowling de Cannes',
    address: 'Position de démonstration — adresse non vérifiée',
    emoji: '🎳',
    coords: [7.0125, 43.5652],
    kind: 'Loisirs',
    isDemo: true,
    locationVerified: false
  },
  {
    id: 'demo-plage-314',
    name: 'Plage 3.14',
    address: 'Position de démonstration — adresse non vérifiée',
    emoji: '🌊',
    coords: [7.0345, 43.5504],
    kind: 'Nature',
    isDemo: true,
    locationVerified: false
  }
];

const initialListings: Listing[] = [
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

const quickMessages = [
  'Je peux être là dans 10 min ! ⚡',
  'On se rejoint ? 😉',
  'Je paie le premier verre 🍸',
  'Vous avez une place pour moi ?',
  'Je suis dans le coin !',
  'On fait connaissance ? ✨',
  'Ça vous dit de sortir ? 🎉',
  'Je vous retrouve là-bas !'
];

const initialConversations: DemoConversation[] = [
  {
    id: 1,
    personId: 1,
    name: 'Luna',
    subtitle: 'The Barrel · En ligne',
    preview: 'Ouiii, pas de souci ! On t’attend 😘',
    time: '21:18',
    unread: 1,
    messages: [
      { id: 1, fromMe: false, text: 'Salut ! Vous êtes toujours au Morrison’s ? 😊', time: '21:15' },
      { id: 2, fromMe: true, text: 'Je paie mon verre et je vous rejoins ! 🍸', time: '21:17' },
      { id: 3, fromMe: false, text: 'Ouiii, pas de souci ! On t’attend 😘', time: '21:18' }
    ]
  },
  {
    id: 2,
    personId: 3,
    name: 'Chloé & Emma',
    subtitle: 'En soirée · En ligne',
    preview: 'Hâte de vous rencontrer ! 😍',
    time: '21:24',
    unread: 2,
    messages: [
      { id: 1, fromMe: true, text: 'Salut ! Je suis avec mon ami, on peut vous rejoindre ? C’est quoi vos plans de ce soir ? 😊', time: '21:19' },
      { id: 2, fromMe: false, text: 'Coucou !! On finit notre dernier verre, vous pouvez nous rejoindre !', time: '21:21' },
      { id: 3, fromMe: false, text: 'Ou alors on peut se retrouver au glacier de la Croisette dans 20 min ! 🍦', time: '21:22' },
      { id: 4, fromMe: true, text: 'Trop bonne idée !! On arrive 😍 Hâte de vous rencontrer !', time: '21:24' }
    ]
  },
  {
    id: 3,
    personId: 4,
    name: 'Sarah',
    subtitle: 'La Môme · En ligne',
    preview: 'Mon amie nous rejoint aussi !',
    time: '21:31',
    unread: 0,
    messages: [
      { id: 1, fromMe: true, text: 'Salut ! J’ai vu que tu étais à La Môme 😊 Tu as quelque chose de prévu après ton repas ?', time: '21:28' },
      { id: 2, fromMe: false, text: 'Coucou ! Rejoins-moi au bar, on fera connaissance là-bas 😉', time: '21:30' },
      { id: 3, fromMe: false, text: 'Mon amie nous rejoint aussi !', time: '21:31' }
    ]
  }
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
  if (['restaurant', 'fast_food', 'cafe', 'food_court'].some(value => values.includes(value))) return 'Restaurants';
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

      if (item.type !== 'node') return null;

      const lat = item.lat;
      const lon = item.lon;

      if (
        lat === undefined ||
        lon === undefined ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) return null;

      return {
        id: `osm-${item.type}-${item.id}`,
        name: getName(tags),
        address: getAddress(tags),
        emoji: getEmoji(tags),
        coords: [lon, lat] as [number, number],
        kind: getCategory(tags),
        sourceType: item.type,
        isDemo: false,
        locationVerified: false
      };
    })
    .filter((place): place is Place => place !== null)
    .filter(place => place.name !== 'Lieu sans nom');
}

function mergePlaces(osm: Place[]): Place[] {
  const uniqueOSM = new Map<string, Place>();
  osm.forEach(place => uniqueOSM.set(place.id, place));
  return [...demoPlaces, ...Array.from(uniqueOSM.values())];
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
      node["name"]["amenity"](${box});
      node["name"]["shop"](${box});
      node["name"]["leisure"](${box});
      node["name"]["tourism"](${box});
      node["name"]["historic"](${box});
      node["name"]["sport"](${box});
      node["name"]["craft"](${box});
    );
    out body;
  `;
}

const chatStyles: Record<string, React.CSSProperties> = {
  page: { padding: '4px 0 25px' },
  conversation: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '13px 12px', marginBottom: 9, border: '1px solid #87406f',
    borderRadius: 18, background: 'linear-gradient(125deg,#4a1646,#2d1036)',
    color: 'white', textAlign: 'left'
  },
  avatar: {
    width: 57, height: 57, borderRadius: '50%', objectFit: 'cover',
    border: '2px solid #ff72aa', flexShrink: 0
  },
  chatPanel: {
    overflow: 'hidden', borderRadius: 22, border: '1px solid #914781',
    background: '#2d1036', marginTop: 10
  },
  chatHeader: {
    display: 'flex', alignItems: 'center', gap: 10, padding: 13,
    background: '#45113f', borderBottom: '1px solid #87406f'
  },
  chatMessages: {
    display: 'flex', flexDirection: 'column', gap: 11, padding: 14,
    minHeight: 290, maxHeight: 430, overflowY: 'auto'
  },
  bubbleReceived: {
    alignSelf: 'flex-start', maxWidth: '87%', padding: '11px 13px',
    borderRadius: '17px 17px 17px 5px', background: '#71305D',
    color: '#fff', fontSize: 13, lineHeight: 1.45, whiteSpace: 'pre-wrap'
  },
  bubbleSent: {
    alignSelf: 'flex-end', maxWidth: '87%', padding: '11px 13px',
    borderRadius: '17px 17px 5px 17px',
    background: 'linear-gradient(120deg,#f13b83,#a83fe0)',
    color: '#fff', fontSize: 13, lineHeight: 1.45, whiteSpace: 'pre-wrap'
  },
  time: {
    display: 'block', marginTop: 5, fontSize: 9, opacity: .7, textAlign: 'right'
  },
  composer: {
    display: 'flex', gap: 8, alignItems: 'center', padding: 11,
    borderTop: '1px solid #70416C', background: '#351033'
  },
  input: {
    flex: 1, minWidth: 0, padding: '12px 14px', border: '1px solid #87406f',
    borderRadius: 25, background: '#200821', color: 'white', outline: 'none'
  },
  send: {
    width: 43, height: 43, flexShrink: 0, display: 'grid', placeItems: 'center',
    border: 0, borderRadius: '50%',
    background: 'linear-gradient(120deg,#ff3c89,#a83fe0)', color: 'white'
  },
  profileSection: {
    padding: 13, borderRadius: 15, background: '#491344', marginTop: 12
  },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 9 },
  chip: {
    display: 'inline-block', padding: '7px 10px', borderRadius: 20,
    background: '#71305D', color: '#fff0f8', fontSize: 11, fontWeight: 700
  }
};

export default function App() {
  const [tab, setTab] = useState('Découvrir');
  const [person, setPerson] = useState<Person | null>(null);
  const [profileOnly, setProfileOnly] = useState(false);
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
  const [conversations, setConversations] = useState<DemoConversation[]>(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [chatDraft, setChatDraft] = useState('');

  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: 1, text: 'Bienvenue sur la démo WHY NOT ! ✨', time: 'À l’instant', read: false },
    { id: 2, text: 'Luna est disponible au The Barrel 🍸', time: 'Récemment', read: false }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [createMessage, setCreateMessage] = useState('');
  const [createPlaceId, setCreatePlaceId] = useState(demoPlaces[0].id);
  const [createDuration, setCreateDuration] = useState('30');
  const [createGroup, setCreateGroup] = useState(false);
  const [createCount, setCreateCount] = useState('2');

  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const placeMarkers = useRef<maplibregl.Marker[]>([]);
  const requestId = useRef(0);
  const timer = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2800);
  };

  const addNotification = (text: string) => {
    setNotifications(current => [
      { id: Date.now(), text, time: 'À l’instant', read: false },
      ...current
    ]);
  };

  const listingsByPlace = useMemo(() => {
    const result = new Map<string, Listing[]>();
    listings.forEach(listing => {
      const list = result.get(listing.placeId) ?? [];
      list.push(listing);
      result.set(listing.placeId, list);
    });
    return result;
  }, [listings]);

  const allPlaces = useMemo(() => mergePlaces(osmPlaces), [osmPlaces]);

  const placesById = useMemo(
    () => new Map(allPlaces.map(place => [place.id, place])),
    [allPlaces]
  );

  const filteredPlaces = useMemo(
    () => allPlaces.filter(place => {
      const matchesSearch =
        place.name.toLowerCase().includes(search.toLowerCase()) ||
        place.address.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === 'Tout' || place.kind === activeCategory;

      return matchesSearch && matchesCategory;
    }),
    [allPlaces, search, activeCategory]
  );

  const activeConversation = conversations.find(
    conversation => conversation.id === activeConversationId
  ) ?? null;

  const unreadNotifications = notifications.filter(item => !item.read).length;

  const openListing = (listing: Listing) => {
    setSelectedListing(listing);
    setSelectedPlace(null);
    setPerson(peopleById.get(listing.personId) ?? null);
    setProfileOnly(false);
    setMessage('');
  };

  const openProfile = (personId: number) => {
    const selectedPerson = peopleById.get(personId);
    if (!selectedPerson) return;
    setPerson(selectedPerson);
    setProfileOnly(true);
    setSelectedListing(null);
    setMessage('');
  };

  const closePersonModal = () => {
    setPerson(null);
    setSelectedListing(null);
    setProfileOnly(false);
  };

  const openConversation = (conversationId: number) => {
    setActiveConversationId(conversationId);
    setConversations(current =>
      current.map(conversation =>
        conversation.id === conversationId
          ? { ...conversation, unread: 0 }
          : conversation
      )
    );
  };

  const startConversation = (personId: number, firstMessage: string) => {
    const target = peopleById.get(personId);
    if (!target) return;

    const existing = conversations.find(item => item.personId === personId);
    const now = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    if (existing) {
      setConversations(current => current.map(item =>
        item.id === existing.id
          ? {
              ...item,
              preview: firstMessage,
              time: now,
              messages: [
                ...item.messages,
                { id: Date.now(), fromMe: true, text: firstMessage, time: now }
              ]
            }
          : item
      ));
      setActiveConversationId(existing.id);
    } else {
      const newId = Date.now();
      const conversation: DemoConversation = {
        id: newId,
        personId,
        name: target.name,
        subtitle: `${target.city} · Démo`,
        preview: firstMessage,
        time: now,
        unread: 0,
        messages: [
          { id: newId + 1, fromMe: true, text: firstMessage, time: now }
        ]
      };
      setConversations(current => [conversation, ...current]);
      setActiveConversationId(newId);
    }

    setPerson(null);
    setSelectedListing(null);
    setProfileOnly(false);
    setTab('Messages');
    addNotification(`Ton message à ${target.name} a été ajouté à la démo 💌`);
    notify('Conversation créée dans la démo 💬');
  };

  const sendChatMessage = () => {
    if (!chatDraft.trim() || !activeConversationId) return;

    const text = chatDraft.trim();
    const now = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    setConversations(current =>
      current.map(conversation =>
        conversation.id === activeConversationId
          ? {
              ...conversation,
              preview: text,
              time: now,
              messages: [
                ...conversation.messages,
                { id: Date.now(), fromMe: true, text, time: now }
              ]
            }
          : conversation
      )
    );

    setChatDraft('');
    notify('Message ajouté à la conversation de démonstration');
  };

  const toggleFavorite = (personId: number) => {
    const target = peopleById.get(personId);
    const alreadyFavorite = favorites.includes(personId);

    setFavorites(current =>
      alreadyFavorite
        ? current.filter(id => id !== personId)
        : [...current, personId]
    );

    if (target) {
      notify(alreadyFavorite
        ? `${target.name} retiré(e) des favoris`
        : `${target.name} ajouté(e) aux favoris ⭐`);
    }
  };

  const publishListing = () => {
    if (!createMessage.trim()) {
      notify('Écris ce que tu souhaites faire 😊');
      return;
    }

    const place = placesById.get(createPlaceId);
    if (!place) {
      notify('Choisis un établissement');
      return;
    }

    const duration = Number(createDuration);
    const newListing: Listing = {
      id: Date.now(),
      personId: 5,
      placeId: createPlaceId,
      message: createMessage.trim(),
      group: createGroup,
      count: createGroup ? Math.max(2, Number(createCount) || 2) : 1,
      expiresAt: Date.now() + duration * 60 * 1000
    };

    setListings(current => [newListing, ...current]);
    addNotification(`Ta sortie est publiée à ${place.name} 📍`);
    setCreateMessage('');
    setCreatePlaceId(demoPlaces[0].id);
    setCreateDuration('30');
    setCreateGroup(false);
    setCreateCount('2');
    setShowCreate(false);
    setSelectedPlace(place);
    setTab('Carte');
    notify('Ton annonce est visible sur la carte de démonstration ✨');
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setListings(current => {
        const active = current.filter(item => !item.expiresAt || item.expiresAt > now);
        return active.length === current.length ? current : active;
      });
    }, 15000);

    return () => window.clearInterval(interval);
  }, []);

  const selectedListingPlace = selectedListing
    ? placesById.get(selectedListing.placeId)
    : undefined;

  const loadPlaces = async (instance: maplibregl.Map) => {
    if (instance.getZoom() < 12) {
      requestId.current++;
      setMapMessage('Zoome davantage sur une ville pour charger les établissements.');
      setLoadingPlaces(false);
      return;
    }

    const bounds = instance.getBounds();
    const latSpan = bounds.getNorth() - bounds.getSouth();
    const lonSpan = bounds.getEast() - bounds.getWest();

    if (latSpan > 0.6 || lonSpan > 0.8) {
      requestId.current++;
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

        if (!response.ok) {
          lastError = `Serveur temporairement indisponible (${response.status}).`;
          continue;
        }

        const body = await response.text();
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
      setLoadingPlaces(false);
      setMapMessage(`${lastError} Les derniers résultats disponibles sont conservés.`);
      return;
    }

    const places = convertOSM(elements);
    setOsmPlaces(places);
    setLoadingPlaces(false);

    setMapMessage(
      places.length > 0
        ? `${places.length} établissements OSM trouvés. Les adresses peuvent être incomplètes.`
        : 'Aucun établissement OSM avec un point précis trouvé dans cette zone. Les lieux de démonstration restent séparés.'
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
        layers: [{ id: 'osm', type: 'raster', source: 'osm' }]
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
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => loadPlaces(instance), 900);
    });

    return () => {
      requestId.current++;
      if (timer.current !== null) window.clearTimeout(timer.current);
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
      const placeListings = listingsByPlace.get(place.id) ?? [];

      const wrap = document.createElement('div');
      wrap.className = 'map-marker-wrap';
      if (placeListings.length > 0) wrap.style.zIndex = '2';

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

      if (place.isDemo) {
        const demoLabel = document.createElement('span');
        demoLabel.className = 'place-pin-count';
        demoLabel.textContent = 'DÉMO · POSITION APPROXIMATIVE';
        el.append(demoLabel);
      }

      if (placeListings.length > 0) {
        const total = placeListings.reduce((sum, item) => sum + item.count, 0);
        const uniquePeople = Array.from(new Set(placeListings.map(item => item.personId)))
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

      const marker = new maplibregl.Marker({ element: wrap, anchor: 'bottom' })
        .setLngLat(place.coords)
        .addTo(instance);

      placeMarkers.current.push(marker);
    });

    return () => {
      placeMarkers.current.forEach(marker => marker.remove());
      placeMarkers.current = [];
    };
  }, [mapReady, tab, filteredPlaces, listingsByPlace]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, activeConversationId]);

  const nav = [
    { name: 'Découvrir', icon: Flame },
    { name: 'Carte', icon: MapPin },
    { name: 'Événements', icon: CalendarDays },
    { name: 'Messages', icon: MessageCircle }
  ];

  const selectedPlaceListings = selectedPlace
    ? listingsByPlace.get(selectedPlace.id) ?? []
    : [];

  const activePerson = person;
  const activeProfile = activePerson ? profileDetails[activePerson.id] : undefined;

  return (
    <main className="app">
      <header className="header">
        <div className="logo">WHY NOT<span>♥</span></div>
        <div className="header-actions">
          <button
            onClick={() => setShowNotifications(current => !current)}
            aria-label="Notifications"
            style={{ position: 'relative' }}
          >
            <Bell size={19} />
            {unreadNotifications > 0 && (
              <span style={{
                position: 'absolute', top: -3, right: -3, minWidth: 17,
                height: 17, padding: '0 4px', borderRadius: 20,
                background: '#ff3c89', color: 'white', fontSize: 9,
                fontWeight: 900, display: 'grid', placeItems: 'center'
              }}>
                {unreadNotifications}
              </span>
            )}
          </button>
          <button onClick={() => openProfile(5)} aria-label="Mon profil">
            <UserRound />
          </button>
        </div>
      </header>

      {showNotifications && (
        <div style={{
          position: 'absolute', zIndex: 30, top: 67, right: 12,
          width: 'min(330px, calc(100% - 24px))', padding: 14,
          borderRadius: 18, border: '1px solid #a34a91',
          background: '#321033', boxShadow: '0 12px 35px #0009'
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 10
          }}>
            <strong>Notifications</strong>
            <button
              onClick={() => setShowNotifications(false)}
              style={{ border: 0, background: 'transparent', color: 'white' }}
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
          </div>
          {notifications.map(item => (
            <div key={item.id} style={{
              padding: '10px 0',
              borderTop: '1px solid #70416c',
              color: item.read ? '#c8a9c1' : '#fff',
              fontSize: 12
            }}>
              <div>{item.text}</div>
              <small style={{ color: '#c18bb4' }}>{item.time}</small>
            </div>
          ))}
          <button
            onClick={() => setNotifications(current =>
              current.map(item => ({ ...item, read: true }))
            )}
            style={{
              width: '100%', marginTop: 8, padding: 10, border: 0,
              borderRadius: 20, color: '#511043', background: '#fff0f8',
              fontWeight: 800
            }}
          >
            Tout marquer comme lu
          </button>
        </div>
      )}

      <nav className="tabs">
        {nav.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              className={tab === item.name ? 'tab active' : 'tab'}
              onClick={() => {
                setTab(item.name);
                setActiveConversationId(null);
                setShowNotifications(false);
              }}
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

          {favorites.length > 0 && (
            <div style={{
              margin: '0 0 14px', padding: 12, borderRadius: 15,
              background: '#491344', border: '1px solid #87406f'
            }}>
              <strong style={{ fontSize: 12 }}>⭐ Mes favoris ({favorites.length})</strong>
              <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: 9 }}>
                {favorites.map(id => {
                  const favorite = peopleById.get(id);
                  if (!favorite) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => openProfile(id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '6px 9px', borderRadius: 20,
                        border: '1px solid #a34a91', background: '#321033',
                        color: 'white', whiteSpace: 'nowrap', fontSize: 11
                      }}
                    >
                      <img src={favorite.photo} alt="" style={{
                        width: 25, height: 25, borderRadius: '50%', objectFit: 'cover'
                      }} />
                      {favorite.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="people-stack">
            {people.map(p => (
              <article className={`person-tile ${p.color}`} key={p.id}>
                <button className="photo-button" onClick={() => {
                  setPerson(p);
                  setSelectedListing(null);
                  setSelectedPlace(null);
                  setProfileOnly(false);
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
                    <button
                      className="star"
                      onClick={() => toggleFavorite(p.id)}
                      aria-label="Ajouter aux favoris"
                    >
                      {favorites.includes(p.id) ? '★' : '☆'}
                    </button>
                    <button className="like" onClick={() => {
                      setPerson(p);
                      setSelectedListing(null);
                      setProfileOnly(false);
                      setMessage('On fait connaissance ? ✨');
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
                  center: [position.coords.longitude, position.coords.latitude],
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
              <p>
                {selectedPlace.isDemo
                  ? 'Position de démonstration — adresse et coordonnées non vérifiées.'
                  : selectedPlace.address}
              </p>
              {!selectedPlace.isDemo && selectedPlace.address === 'Adresse non renseignée' && (
                <small>Adresse non disponible dans les données OpenStreetMap.</small>
              )}
              {selectedPlace.isDemo && (
                <small>Ce lieu est fictif et sert uniquement à illustrer les profils de démonstration.</small>
              )}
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
                      <strong>{listing.group ? `${p.name} + ${listing.count - 1}` : p.name}</strong>
                      <span>{listing.message}</span>
                      <small>
                        {listing.expiresAt
                          ? `Expire dans ${Math.max(1, Math.ceil((listing.expiresAt - Date.now()) / 60000))} min`
                          : 'Profil de démonstration'}
                      </small>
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
                  map.current?.flyTo({ center: place.coords, zoom: 17 });
                }}
              >
                <span className="place-list-emoji">{place.emoji}</span>
                <div className="listing-copy">
                  <span className="listing-place">{place.kind}</span>
                  <strong>{place.name}</strong>
                  <small>
                    {place.isDemo
                      ? 'Position de démonstration — non vérifiée'
                      : place.address}
                  </small>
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
            <button onClick={() => {
              setCreateMessage('Partant(e) pour un verre et des rencontres 🍹');
              setCreatePlaceId('demo-barrel');
              setShowCreate(true);
            }}>Proposer de rejoindre →</button>
          </div>

          <div className="event-card orange-event">
            <div className="event-emoji">🎳</div>
            <span>ACTIVITÉ · DÉMO</span>
            <h2>Bowling entre inconnus</h2>
            <p>Une partie, des rires, et pourquoi pas de nouveaux amis.</p>
            <button onClick={() => {
              setCreateMessage('Qui est partant pour une partie de bowling ? 🎳');
              setCreatePlaceId('demo-bowling');
              setShowCreate(true);
            }}>Proposer de rejoindre →</button>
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

          {!activeConversation ? (
            <>
              <div style={{ margin: '0 0 16px', color: '#e4c5dc', fontSize: 12 }}>
                Des conversations pour faire connaissance avant de se retrouver ✨
              </div>

              {conversations.map(conversation => {
                const p = peopleById.get(conversation.personId);
                if (!p) return null;
                return (
                  <div key={conversation.id} style={chatStyles.conversation}>
                    <button
                      onClick={() => openProfile(conversation.personId)}
                      style={{ padding: 0, border: 0, background: 'transparent', flexShrink: 0 }}
                      aria-label={`Voir le profil de ${p.name}`}
                    >
                      <img src={p.photo} alt={p.name} style={chatStyles.avatar} />
                    </button>

                    <button
                      onClick={() => openConversation(conversation.id)}
                      style={{
                        flex: 1, minWidth: 0, padding: 0, border: 0,
                        background: 'transparent', color: 'white', textAlign: 'left'
                      }}
                    >
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        gap: 8, alignItems: 'center'
                      }}>
                        <strong style={{ fontSize: 14 }}>{conversation.name}</strong>
                        <span style={{ color: '#e6b9d8', fontSize: 9 }}>{conversation.time}</span>
                      </div>
                      <div style={{ color: '#ffb2d1', fontSize: 10, marginTop: 3 }}>
                        {conversation.subtitle}
                      </div>
                      <div style={{
                        color: '#e4c5dc', fontSize: 11, marginTop: 7,
                        overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'
                      }}>
                        {conversation.preview}
                      </div>
                    </button>

                    {conversation.unread > 0 && (
                      <span style={{
                        minWidth: 21, height: 21, padding: '0 6px',
                        display: 'grid', placeItems: 'center', borderRadius: 20,
                        background: '#ff438d', color: 'white', fontSize: 10, fontWeight: 900
                      }}>
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                );
              })}

              <div style={{
                marginTop: 17, color: '#b98bb2', textAlign: 'center', fontSize: 9
              }}>
                CONVERSATIONS FICTIVES · DÉMONSTRATION WHY NOT
              </div>
            </>
          ) : (
            <div style={chatStyles.chatPanel}>
              {(() => {
                const p = peopleById.get(activeConversation.personId);
                return (
                  <>
                    <div style={chatStyles.chatHeader}>
                      <button
                        onClick={() => setActiveConversationId(null)}
                        style={{ border: 0, background: 'transparent', color: 'white', padding: 4 }}
                        aria-label="Retour aux conversations"
                      >
                        <ArrowLeft size={21} />
                      </button>

                      {p && (
                        <button
                          onClick={() => openProfile(p.id)}
                          style={{ padding: 0, border: 0, background: 'transparent' }}
                          aria-label={`Voir le profil de ${p.name}`}
                        >
                          <img src={p.photo} alt={p.name} style={{
                            width: 43, height: 43, objectFit: 'cover',
                            borderRadius: '50%', border: '2px solid #ff72aa'
                          }} />
                        </button>
                      )}

                      <button
                        onClick={() => openProfile(activeConversation.personId)}
                        style={{
                          flex: 1, border: 0, background: 'transparent',
                          color: 'white', textAlign: 'left', padding: 0
                        }}
                      >
                        <strong style={{ display: 'block', fontSize: 13 }}>
                          {activeConversation.name}
                        </strong>
                        <span style={{ color: '#d7ff70', fontSize: 10 }}>
                          {activeConversation.subtitle}
                        </span>
                      </button>

                      <button
                        onClick={() => openProfile(activeConversation.personId)}
                        style={{ border: 0, background: 'transparent', color: '#ff9ac4' }}
                        aria-label="Voir le profil"
                      >
                        <UserRound size={20} />
                      </button>
                    </div>

                    <div style={{
                      padding: '8px 12px', background: '#3b123a',
                      textAlign: 'center', color: '#e8bddd', fontSize: 9
                    }}>
                      💗 Une rencontre commence souvent par une conversation.
                    </div>

                    <div style={chatStyles.chatMessages}>
                      {activeConversation.messages.map(item => (
                        <div
                          key={item.id}
                          style={item.fromMe ? chatStyles.bubbleSent : chatStyles.bubbleReceived}
                        >
                          {item.text}
                          <span style={chatStyles.time}>{item.time}</span>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    <div style={chatStyles.composer}>
                      <input
                        value={chatDraft}
                        onChange={event => setChatDraft(event.target.value)}
                        onKeyDown={event => {
                          if (event.key === 'Enter') sendChatMessage();
                        }}
                        placeholder="Écris ton message..."
                        style={chatStyles.input}
                      />
                      <button
                        onClick={sendChatMessage}
                        disabled={!chatDraft.trim()}
                        style={{ ...chatStyles.send, opacity: chatDraft.trim() ? 1 : .45 }}
                        aria-label="Envoyer le message"
                      >
                        <Send size={18} />
                      </button>
                    </div>

                    <div style={{
                      padding: '7px 10px 11px', color: '#bd91b6',
                      fontSize: 9, textAlign: 'center'
                    }}>
                      Conversation de démonstration · Les messages ne sont pas envoyés réellement.
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </section>
      )}

      <footer className="bottom-note">
        WHY NOT · CE SOIR, TOUT PEUT ARRIVER.
      </footer>

      {person && (
        <div className="modal-backdrop" onClick={closePersonModal}>
          <div
            className="person-modal"
            onClick={event => event.stopPropagation()}
            style={{ maxHeight: '90vh', overflowY: 'auto' }}
          >
            <button className="close-modal" onClick={closePersonModal}>
              <X />
            </button>

            <img className="modal-photo" src={person.photo} alt="" />

            <div className="modal-body">
              <span className="eyebrow">✨ PROFIL DE DÉMONSTRATION</span>
              <h2>{person.name}, {person.age}</h2>
              <span className="modal-status">● {person.status}</span>
              <p>{person.text}</p>

              {activeProfile && (
                <>
                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>💘 Côté cœur</strong>
                    <div style={chatStyles.chips}>
                      <span style={chatStyles.chip}>{activeProfile.relationship}</span>
                      <span style={chatStyles.chip}>{activeProfile.lookingFor}</span>
                    </div>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>❤️ Ses centres d’intérêt</strong>
                    <div style={chatStyles.chips}>
                      {activeProfile.interests.map(interest => (
                        <span key={interest} style={chatStyles.chip}>{interest}</span>
                      ))}
                    </div>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>🎧 Ses artistes préférés</strong>
                    <div style={chatStyles.chips}>
                      {activeProfile.artists.map(artist => (
                        <span key={artist} style={chatStyles.chip}>{artist}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{
                    ...chatStyles.profileSection, display: 'flex',
                    alignItems: 'center', gap: 11
                  }}>
                    <div style={{
                      width: 43, height: 43, display: 'grid', placeItems: 'center',
                      borderRadius: 10, background: 'linear-gradient(135deg,#ff923f,#f13b83)'
                    }}>
                      <Music2 size={22} />
                    </div>
                    <div>
                      <strong style={{ display: 'block', fontSize: 12 }}>🎵 Dernier son écouté</strong>
                      <span style={{ color: '#f5c7e2', fontSize: 11 }}>
                        {activeProfile.lastSong} · {activeProfile.lastArtist}
                      </span>
                    </div>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>🌈 Mon humeur du moment</strong>
                    <p style={{ margin: '7px 0 0' }}>{activeProfile.mood}</p>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>🍸 Mon verre préféré</strong>
                    <p style={{ margin: '7px 0 0' }}>{activeProfile.drink}</p>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>🌍 Langues parlées</strong>
                    <div style={chatStyles.chips}>
                      {activeProfile.languages.map(language => (
                        <span key={language} style={chatStyles.chip}>{language}</span>
                      ))}
                    </div>
                  </div>

                  <div style={chatStyles.profileSection}>
                    <strong style={{ fontSize: 12 }}>😜 Quelques petites anecdotes</strong>
                    {activeProfile.funFacts.map((fact, index) => (
                      <p key={index} style={{
                        margin: '9px 0 0', fontSize: 12, color: '#f3d8e9'
                      }}>
                        ✨ {fact}
                      </p>
                    ))}
                  </div>

                  <div style={{
                    ...chatStyles.profileSection,
                    background: 'linear-gradient(120deg,#7a245f,#51205f)'
                  }}>
                    <strong style={{ fontSize: 12, color: '#ffb8d7' }}>
                      💡 Un sujet pour briser la glace
                    </strong>
                    <p style={{ margin: '8px 0 0', fontSize: 13 }}>
                      « {activeProfile.icebreaker} »
                    </p>
                  </div>
                </>
              )}

              {selectedListing && selectedListingPlace && (
                <div className="selected-announcement">
                  <strong>{selectedListingPlace.emoji} {selectedListingPlace.name}</strong>
                  <p>{selectedListing.message}</p>
                  <small>
                    {selectedListingPlace.isDemo
                      ? 'Lieu de démonstration — position non vérifiée'
                      : selectedListingPlace.address}
                  </small>
                  {selectedListing.group && (
                    <span className="group-badge">
                      <Users size={13} /> Groupe de démonstration
                    </span>
                  )}
                </div>
              )}

              {!profileOnly && person.id !== 5 && (
                <>
                  <h3>Tu lui écris quoi ? 💬</h3>
                  <div className="message-options">
                    {quickMessages.map(item => (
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
                    onClick={() => startConversation(person.id, message)}
                  >
                    <Send size={17} /> Envoyer
                  </button>
                </>
              )}

              {person.id === 5 && (
                <button className="send-message" onClick={() => {
                  closePersonModal();
                  setShowCreate(true);
                }}>
                  <Plus size={17} /> Créer une annonce
                </button>
              )}

              {profileOnly && person.id !== 5 && (
                <button
                  className="send-message"
                  onClick={() => {
                    const existing = conversations.find(
                      conversation => conversation.personId === person.id
                    );
                    if (existing) {
                      setPerson(null);
                      setProfileOnly(false);
                      setTab('Messages');
                      setActiveConversationId(existing.id);
                    } else {
                      setPerson(null);
                      setProfileOnly(false);
                      setMessage('On fait connaissance ? ✨');
                      setPerson(person);
                      setProfileOnly(false);
                    }
                  }}
                >
                  <MessageCircle size={17} /> Voir la conversation
                </button>
              )}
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

              <label style={{ display: 'block', marginTop: 14, fontSize: 11, color: '#ffb2d1' }}>
                Qu'est-ce qu'on fait ?
              </label>
              <input
                value={createMessage}
                onChange={event => setCreateMessage(event.target.value)}
                placeholder="Ex. Un verre en terrasse 🍸"
                maxLength={120}
              />

              <label style={{ display: 'block', marginTop: 14, fontSize: 11, color: '#ffb2d1' }}>
                Où veux-tu aller ?
              </label>
              <select
                value={createPlaceId}
                onChange={event => setCreatePlaceId(event.target.value)}
                style={{
                  display: 'block', width: '100%', margin: '12px 0',
                  padding: 13, color: 'white', background: '#110c19',
                  border: '1px solid #704581', borderRadius: 11
                }}
              >
                {demoPlaces.map(place => (
                  <option key={place.id} value={place.id}>
                    {place.emoji} {place.name} · lieu de démo
                  </option>
                ))}
              </select>

              <label style={{ display: 'block', marginTop: 14, fontSize: 11, color: '#ffb2d1' }}>
                Combien de temps es-tu disponible ?
              </label>
              <select
                value={createDuration}
                onChange={event => setCreateDuration(event.target.value)}
                style={{
                  display: 'block', width: '100%', margin: '12px 0',
                  padding: 13, color: 'white', background: '#110c19',
                  border: '1px solid #704581', borderRadius: 11
                }}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 heure</option>
              </select>

              <label style={{
                display: 'flex', alignItems: 'center', gap: 9,
                margin: '15px 0', color: '#f4d8ec', fontSize: 12
              }}>
                <input
                  type="checkbox"
                  checked={createGroup}
                  onChange={event => setCreateGroup(event.target.checked)}
                  style={{ width: 17, height: 17, margin: 0 }}
                />
                Nous sommes un groupe et cherchons d'autres personnes
              </label>

              {createGroup && (
                <>
                  <label style={{ display: 'block', fontSize: 11, color: '#ffb2d1' }}>
                    Nombre de personnes dans ton groupe
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    value={createCount}
                    onChange={event => setCreateCount(event.target.value)}
                    placeholder="2"
                  />
                </>
              )}

              <button className="send-message" onClick={publishListing}>
                <Sparkles size={18} /> Publier mon annonce
              </button>

              <p style={{ fontSize: 10, color: '#bd91b6', textAlign: 'center' }}>
                Démonstration locale : l’annonce est visible sur cet appareil uniquement.
              </p>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}