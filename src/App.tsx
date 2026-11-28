import { StoreProvider, useStore } from './lib/store';
import { Toasts } from './components/ui';
import { Celebration } from './components/Celebration';
import { Logo } from './components/Mascot';
import { Categories, Daily, GamesScreen, Home, LangSelect, MapScreen, Profiles, Register, Welcome, WorldScreen } from './screens/main';
import { GameHost, QuizHost, ResultScreen } from './screens/play';
import { Achievements, Leaderboard, Weekly, useChampionCheck } from './screens/compete';
import { Help, Parent, ProfileScreen, Settings } from './screens/parent';
import { ModesScreen } from './screens/modes';
import { CountryScreen, Passport } from './screens/travel';
import { MapScreen2 } from './screens/map';
import { LearnStatsScreen, MistakesScreen, SchoolScreen, SubjectScreen, TopicScreen } from './screens/learning';
import { AtlasScreen, DiscoveryScreen, GamesHub, TAB_NAMES, TabBar } from './screens/hub';

const NO_PROFILE = new Set(['welcome', 'lang', 'register', 'profiles']);
/** Hər marşrut obyektinə sabit açar (yeni oyun = yeni komponent, amma yenidən render zamanı vəziyyət qorunur) */
const ids = new WeakMap<object, number>();
let nextId = 0;
const keyOf = (o: object) => {
  if (!ids.has(o)) ids.set(o, ++nextId);
  return ids.get(o)!;
};

function Router() {
  const { ready, route, profile, data } = useStore();
  useChampionCheck();
  if (!ready)
    return (
      <div className="grid min-h-screen place-items-center">
        <Logo size={150} />
      </div>
    );
  if (!profile && !NO_PROFILE.has(route.name)) return data.profiles.length ? <Profiles /> : <LangSelect />;
  switch (route.name) {
    case 'welcome': return <Welcome />;
    case 'lang': return <LangSelect />;
    case 'register': return <Register />;
    case 'profiles': return <Profiles />;
    case 'home': return <Home />;
    case 'categories': return <Categories />;
    case 'quiz': return <QuizHost key={keyOf(route)} session={route.session} />;
    case 'game': return <GameHost key={keyOf(route)} session={route.session} game={route.game} />;
    case 'result': return <ResultScreen session={route.session} ok={route.ok} n={route.n} score={route.score} from={route.from} />;
    case 'map': return <MapScreen />;
    case 'world': return <WorldScreen id={route.id} />;
    case 'games': return <GamesScreen kind={route.kind} />;
    case 'daily': return <Daily />;
    case 'weekly': return <Weekly />;
    case 'leaderboard': return <Leaderboard />;
    case 'achievements': return <Achievements />;
    case 'profile': return <ProfileScreen />;
    case 'parent': return <Parent />;
    case 'settings': return <Settings />;
    case 'help': return <Help />;
    case 'modes': return <ModesScreen />;
    case 'passport': return <Passport />;
    case 'country': return <CountryScreen id={route.id} />;
    case 'gameshub': return <GamesHub />;
    case 'atlas': return <AtlasScreen />;
    case 'discovery': return <DiscoveryScreen />;
    case 'worldmap': return <MapScreen2 />;
    case 'school': return <SchoolScreen />;
    case 'subject': return <SubjectScreen id={route.id} grade={route.grade} />;
    case 'topic': return <TopicScreen id={route.id} grade={route.grade} idx={route.idx} />;
    case 'mistakes': return <MistakesScreen />;
    case 'learnstats': return <LearnStatsScreen />;
  }
}

function Tabs() {
  const { ready, route, profile } = useStore();
  return ready && profile && TAB_NAMES.has(route.name) ? <TabBar /> : null;
}

export default function App() {
  return (
    <StoreProvider>
      <Router />
      <Tabs />
      <Toasts />
      <Celebration />
    </StoreProvider>
  );
}
