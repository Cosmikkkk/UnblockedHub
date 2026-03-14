import { useState, useRef, useMemo, useEffect } from 'react';
import { Search, Play, ArrowLeft, Maximize, Gamepad2, Settings, X } from 'lucide-react';
import gamesData from './games.json';

const THEMES = {
  blue: 'bg-gradient-to-br from-sky-400 via-blue-500 to-cyan-400',
  dark: 'bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950',
  sunset: 'bg-gradient-to-br from-orange-400 via-red-500 to-purple-600',
  forest: 'bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600',
  cyberpunk: 'bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600'
};

const FONTS = {
  pixel: 'font-pixel',
  sans: 'font-sans',
  serif: 'font-serif',
  mono: 'font-mono'
};

const Particles = () => {
  const particles = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 6 + 2}px`,
      duration: `${Math.random() * 10 + 10}s`,
      delay: `${Math.random() * 10}s`,
      opacity: Math.random() * 0.5 + 0.1,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-white rounded-full animate-float"
          style={{
            left: p.left,
            bottom: '-20px',
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            animationDelay: p.delay,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
};

const ClickEffects = () => {
  const [clicks, setClicks] = useState([]);

  useEffect(() => {
    const handleClick = (e) => {
      const id = Date.now() + Math.random();
      setClicks((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setClicks((prev) => prev.filter((c) => c.id !== id));
      }, 600);
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {clicks.map((click) => (
        <div
          key={click.id}
          className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full border-2 border-white/60 animate-ripple"
          style={{ left: click.x, top: click.y }}
        />
      ))}
    </div>
  );
};

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [activeGame, setActiveGame] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState('blue');
  const [font, setFont] = useState('pixel');
  const iframeRef = useRef(null);

  const genres = ['All', ...Array.from(new Set(gamesData.map((g) => g.genre)))];

  const filteredGames = gamesData.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || game.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const handleFullscreen = () => {
    if (iframeRef.current) {
      if (iframeRef.current.requestFullscreen) {
        iframeRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div className={`min-h-screen ${THEMES[theme]} text-white ${FONTS[font]} selection:bg-white/30 relative transition-colors duration-500`}>
      <Particles />
      <ClickEffects />
      
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 w-full max-w-md backdrop-blur-md shadow-2xl relative">
            <button 
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-2xl font-bold mb-6 drop-shadow-md">Settings</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3 opacity-90">Theme</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(THEMES).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`capitalize px-4 py-2 rounded-xl border transition-all ${
                        theme === t 
                          ? 'bg-white text-black border-white shadow-lg' 
                          : 'bg-white/10 border-white/20 hover:bg-white/20'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3 opacity-90">Font</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.keys(FONTS).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFont(f)}
                      className={`capitalize px-4 py-2 rounded-xl border transition-all ${FONTS[f]} ${
                        font === f 
                          ? 'bg-white text-black border-white shadow-lg' 
                          : 'bg-white/10 border-white/20 hover:bg-white/20'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-10 bg-black/20 backdrop-blur-md border-b border-white/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setActiveGame(null)}
          >
            <div className="bg-white/20 p-2.5 rounded-xl group-hover:bg-white/30 transition-colors border border-white/30 shadow-inner">
              <Gamepad2 className="w-6 h-6 text-white drop-shadow-md" />
            </div>
            <h1 className="text-2xl font-bold tracking-wider hidden sm:block drop-shadow-md">
              Unblocked<span className="opacity-80">Hub</span>
            </h1>
          </div>

          {!activeGame && (
            <div className="flex-1 max-w-md relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-white/60" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-3 border border-white/30 rounded-xl leading-5 bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/20 sm:text-lg transition-all backdrop-blur-sm shadow-inner"
                placeholder="Search games..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}

          <div className="flex items-center gap-3">
            {activeGame && (
              <>
                <button
                  onClick={() => setActiveGame(null)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-lg transition-all backdrop-blur-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="hidden sm:inline">Back</span>
                </button>
                <button
                  onClick={handleFullscreen}
                  className="flex items-center gap-2 px-4 py-2.5 bg-white text-black hover:bg-gray-200 rounded-xl text-lg transition-all shadow-lg"
                >
                  <Maximize className="w-5 h-5" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </button>
              </>
            )}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all backdrop-blur-sm"
              title="Settings"
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {activeGame ? (
          <div className="flex flex-col h-[calc(100vh-9rem)]">
            <div className="flex items-center justify-between mb-4 bg-black/20 p-4 rounded-2xl backdrop-blur-sm border border-white/20">
              <h2 className="text-3xl font-bold drop-shadow-md">{activeGame.title}</h2>
              <span className="px-3 py-1 bg-white/20 rounded-lg text-sm tracking-wider border border-white/30">
                {activeGame.genre}
              </span>
            </div>
            <div className="flex-1 bg-black/50 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl relative group backdrop-blur-md p-1">
              <iframe
                ref={iframeRef}
                src={activeGame.iframeUrl}
                className="w-full h-full rounded-xl border-0 bg-black"
                allow="autoplay; fullscreen; focus-without-user-activation *;"
                allowFullScreen
                title={activeGame.title}
              ></iframe>
            </div>
          </div>
        ) : (
          <div>
            {/* Genre Tabs */}
            <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide">
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all text-lg tracking-wide border ${
                    selectedGenre === genre
                      ? 'bg-white text-black border-white shadow-lg scale-105'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>

            {filteredGames.length === 0 ? (
              <div className="text-center py-20 bg-white/10 rounded-3xl backdrop-blur-sm border border-white/20">
                <Gamepad2 className="w-20 h-20 mx-auto text-white/50 mb-4 drop-shadow-md" />
                <h3 className="text-2xl text-white drop-shadow-md">No games found</h3>
                <p className="text-white/70 mt-2 text-lg">Try adjusting your search or category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                {filteredGames.map((game) => (
                  <div
                    key={game.id}
                    onClick={() => setActiveGame(game)}
                    className="group relative bg-white/10 rounded-2xl overflow-hidden border border-white/30 hover:border-white transition-all cursor-pointer hover:-translate-y-2 hover:shadow-2xl hover:shadow-white/20 backdrop-blur-sm"
                  >
                    <div className="aspect-[4/3] overflow-hidden relative p-2">
                      <img
                        src={game.image}
                        alt={game.title}
                        className="w-full h-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-105 shadow-inner"
                        loading="lazy"
                      />
                      <div className="absolute inset-2 rounded-xl bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                      
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-white text-black p-4 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.5)]">
                          <Play className="w-8 h-8 fill-current ml-1" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 pt-2">
                      <h3 className="text-xl text-white truncate drop-shadow-md">
                        {game.title}
                      </h3>
                      <p className="text-sm text-white/70 mt-1">{game.genre}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
