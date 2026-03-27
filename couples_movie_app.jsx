import { useState, useEffect, useRef } from "react";

const MOVIES = [
  { id: 1, title: "Past Lives", year: 2023, genre: "Romance", runtime: 106, rating: 7.9, mood: "Emotional", poster: "🌸", color: "#e8c4a0", desc: "Two childhood friends reunite years later in New York." },
  { id: 2, title: "Dune: Part Two", year: 2024, genre: "Sci-Fi", runtime: 166, rating: 8.5, mood: "Epic", poster: "🏜️", color: "#c4a050", desc: "Paul Atreides unites with the Fremen to defeat the Harkonnens." },
  { id: 3, title: "Poor Things", year: 2023, genre: "Comedy", runtime: 141, rating: 8.0, mood: "Quirky", poster: "⚗️", color: "#a0c4b8", desc: "A young woman brought back to life goes on wild adventures." },
  { id: 4, title: "Oppenheimer", year: 2023, genre: "Drama", runtime: 180, rating: 8.9, mood: "Intense", poster: "☢️", color: "#d4a070", desc: "The story of the Manhattan Project and its creator." },
  { id: 5, title: "The Holdovers", year: 2023, genre: "Drama", runtime: 133, rating: 7.9, mood: "Heartwarming", poster: "❄️", color: "#9ab0c8", desc: "A curmudgeonly teacher bonds with a student over the holidays." },
  { id: 6, title: "Saltburn", year: 2023, genre: "Thriller", runtime: 127, rating: 7.1, mood: "Dark", poster: "🏰", color: "#7a6a5a", desc: "An Oxford student becomes obsessed with a classmate's estate." },
  { id: 7, title: "Anyone But You", year: 2023, genre: "Romance", runtime: 103, rating: 6.4, mood: "Fun", poster: "💛", color: "#e0c870", desc: "Two exes pretend to be a couple at a destination wedding." },
  { id: 8, title: "Wonka", year: 2023, genre: "Fantasy", runtime: 116, rating: 7.0, mood: "Whimsical", poster: "🍫", color: "#c090b0", desc: "Young Willy Wonka's early adventures in the candy business." },
  { id: 9, title: "Killers of the Flower Moon", year: 2023, genre: "History", runtime: 206, rating: 7.7, mood: "Heavy", poster: "🌺", color: "#b87050", desc: "The Osage Nation murders in 1920s Oklahoma." },
  { id: 10, title: "Ferrari", year: 2023, genre: "Drama", runtime: 130, rating: 6.6, mood: "Intense", poster: "🏎️", color: "#c04040", desc: "Enzo Ferrari faces personal and professional crises in 1957." },
  { id: 11, title: "A Quiet Place: Day One", year: 2024, genre: "Horror", runtime: 99, rating: 7.0, mood: "Tense", poster: "🔇", color: "#606870", desc: "The first day of the alien invasion in New York City." },
  { id: 12, title: "Inside Out 2", year: 2024, genre: "Animation", runtime: 100, rating: 7.8, mood: "Heartwarming", poster: "🧠", color: "#70a8d0", desc: "Riley's emotions navigate the turbulent world of adolescence." },
];

const GENRES = ["All", "Romance", "Sci-Fi", "Drama", "Comedy", "Thriller", "Fantasy", "Horror", "Animation", "History"];
const MOODS = ["All", "Romantic", "Fun", "Intense", "Chill", "Emotional", "Thrilling"];

const PROFILES = {
  A: { name: "Alex", avatar: "🦊", color: "#e8856a" },
  B: { name: "Jordan", avatar: "🐺", color: "#6a85e8" },
};

export default function App() {
  const [screen, setScreen] = useState("login"); // login | swipe | watchlist
  const [activeUser, setActiveUser] = useState(null);
  const [swipedA, setSwipedA] = useState({}); // { movieId: true/false }
  const [swipedB, setSwipedB] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [genreFilter, setGenreFilter] = useState("All");
  const [runtimeFilter, setRuntimeFilter] = useState(240);
  const [swipeAnim, setSwipeAnim] = useState(null); // 'left' | 'right' | null
  const [showMatch, setShowMatch] = useState(null);
  const cardRef = useRef();

  const swipes = activeUser === "A" ? swipedA : swipedB;
  const setSwipes = activeUser === "A" ? setSwipedA : setSwipedB;

  const filteredMovies = MOVIES.filter(m =>
    (genreFilter === "All" || m.genre === genreFilter) &&
    m.runtime <= runtimeFilter
  );

  const unseenMovies = filteredMovies.filter(m => !(m.id in swipes));
  const currentMovie = unseenMovies[0] || null;

  const mutualMatches = MOVIES.filter(m => swipedA[m.id] === true && swipedB[m.id] === true);

  const handleSwipe = (liked) => {
    if (!currentMovie) return;
    setSwipeAnim(liked ? "right" : "left");
    setTimeout(() => {
      const newSwipes = { ...swipes, [currentMovie.id]: liked };
      setSwipes(newSwipes);
      setSwipeAnim(null);

      // Check for mutual match
      const otherSwipes = activeUser === "A" ? swipedB : swipedA;
      if (liked && otherSwipes[currentMovie.id] === true) {
        setShowMatch(currentMovie);
      }
    }, 350);
  };

  const handleLogin = (user) => {
    setActiveUser(user);
    setScreen("swipe");
  };

  const profile = activeUser ? PROFILES[activeUser] : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0d0d12 0%, #1a1520 50%, #0d1218 100%)",
      fontFamily: "'Georgia', serif",
      color: "#f0ead8",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background grain */}
      <div style={{
        position: "fixed", inset: 0, opacity: 0.03,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")",
        pointerEvents: "none", zIndex: 0,
      }} />

      {/* LOGIN SCREEN */}
      {screen === "login" && (
        <div style={{
          zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "100vh", padding: "2rem", gap: "2.5rem",
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🎬</div>
            <h1 style={{
              fontSize: "2.8rem", fontWeight: 400, letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #f0ead8 0%, #c8a87a 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              margin: 0, lineHeight: 1.1,
            }}>TwoScreen</h1>
            <p style={{ color: "#806a50", fontSize: "1rem", marginTop: "0.5rem", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "sans-serif" }}>
              find your movie, together
            </p>
          </div>

          <div style={{
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "1.5rem", padding: "2rem", width: "100%", maxWidth: "340px",
            backdropFilter: "blur(10px)",
          }}>
            <p style={{ textAlign: "center", color: "#a09080", fontSize: "0.9rem", marginBottom: "1.5rem", fontFamily: "sans-serif" }}>
              Who's watching tonight?
            </p>
            <div style={{ display: "flex", gap: "1rem" }}>
              {Object.entries(PROFILES).map(([key, p]) => (
                <button key={key} onClick={() => handleLogin(key)} style={{
                  flex: 1, background: `linear-gradient(135deg, ${p.color}22, ${p.color}11)`,
                  border: `1px solid ${p.color}44`, borderRadius: "1rem", padding: "1.5rem 1rem",
                  cursor: "pointer", transition: "all 0.2s", color: "#f0ead8",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = `linear-gradient(135deg, ${p.color}44, ${p.color}22)`}
                  onMouseLeave={e => e.currentTarget.style.background = `linear-gradient(135deg, ${p.color}22, ${p.color}11)`}
                >
                  <span style={{ fontSize: "2.5rem" }}>{p.avatar}</span>
                  <span style={{ fontFamily: "sans-serif", fontSize: "0.9rem", color: p.color }}>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {mutualMatches.length > 0 && (
            <div style={{
              background: "rgba(200,168,122,0.1)", border: "1px solid rgba(200,168,122,0.2)",
              borderRadius: "1rem", padding: "1rem 1.5rem", maxWidth: "340px", width: "100%",
              display: "flex", alignItems: "center", gap: "0.75rem",
            }}>
              <span style={{ fontSize: "1.3rem" }}>💛</span>
              <span style={{ fontFamily: "sans-serif", fontSize: "0.85rem", color: "#c8a87a" }}>
                {mutualMatches.length} mutual match{mutualMatches.length > 1 ? "es" : ""} waiting!
              </span>
              <button onClick={() => { setActiveUser("A"); setScreen("watchlist"); }} style={{
                marginLeft: "auto", background: "rgba(200,168,122,0.2)", border: "none",
                color: "#c8a87a", borderRadius: "0.5rem", padding: "0.3rem 0.7rem",
                cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.8rem",
              }}>View</button>
            </div>
          )}
        </div>
      )}

      {/* SWIPE SCREEN */}
      {screen === "swipe" && profile && (
        <div style={{
          zIndex: 1, display: "flex", flexDirection: "column", width: "100%", maxWidth: "420px",
          minHeight: "100vh", padding: "0",
        }}>
          {/* Header */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}>
            <button onClick={() => setScreen("login")} style={{
              background: "none", border: "none", color: "#806a50", cursor: "pointer", fontSize: "1.2rem"
            }}>←</button>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "1.1rem" }}>{profile.avatar}</span>
              <span style={{ fontFamily: "sans-serif", fontSize: "0.9rem", color: profile.color }}>{profile.name}</span>
            </div>
            <button onClick={() => setScreen("watchlist")} style={{
              background: "rgba(200,168,122,0.1)", border: "1px solid rgba(200,168,122,0.2)",
              borderRadius: "0.6rem", padding: "0.35rem 0.75rem", color: "#c8a87a",
              cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.8rem", position: "relative",
            }}>
              💛 {mutualMatches.length}
            </button>
          </div>

          {/* Filters */}
          <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.5rem" }}>
              {GENRES.map(g => (
                <button key={g} onClick={() => setGenreFilter(g)} style={{
                  whiteSpace: "nowrap", background: genreFilter === g ? "rgba(200,168,122,0.2)" : "rgba(255,255,255,0.04)",
                  border: genreFilter === g ? "1px solid rgba(200,168,122,0.4)" : "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "2rem", padding: "0.3rem 0.8rem", color: genreFilter === g ? "#c8a87a" : "#806a50",
                  cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.78rem", transition: "all 0.2s",
                }}>{g}</button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.75rem" }}>
              <span style={{ fontFamily: "sans-serif", fontSize: "0.78rem", color: "#605040" }}>Under</span>
              <input type="range" min={80} max={240} step={10} value={runtimeFilter}
                onChange={e => setRuntimeFilter(Number(e.target.value))}
                style={{ flex: 1, accentColor: "#c8a87a" }} />
              <span style={{ fontFamily: "sans-serif", fontSize: "0.78rem", color: "#c8a87a", width: "3.5rem" }}>
                {runtimeFilter >= 240 ? "Any" : `${runtimeFilter}m`}
              </span>
            </div>
          </div>

          {/* Progress */}
          <div style={{ padding: "0.75rem 1.5rem 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
              <span style={{ fontFamily: "sans-serif", fontSize: "0.75rem", color: "#605040" }}>
                {Object.keys(swipes).length} reviewed
              </span>
              <span style={{ fontFamily: "sans-serif", fontSize: "0.75rem", color: "#605040" }}>
                {unseenMovies.length} left
              </span>
            </div>
            <div style={{ height: "2px", background: "rgba(255,255,255,0.06)", borderRadius: "1px" }}>
              <div style={{
                height: "100%", borderRadius: "1px",
                background: "linear-gradient(90deg, #c8a87a, #e8856a)",
                width: `${(Object.keys(swipes).length / filteredMovies.length) * 100}%`,
                transition: "width 0.4s ease",
              }} />
            </div>
          </div>

          {/* Card */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}>
            {currentMovie ? (
              <div style={{ width: "100%", position: "relative" }}>
                {/* Ghost card behind */}
                <div style={{
                  position: "absolute", inset: "8px", borderRadius: "1.5rem",
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)",
                  transform: "scale(0.96)", zIndex: 0,
                }} />

                {/* Main card */}
                <div ref={cardRef} style={{
                  position: "relative", zIndex: 1,
                  background: `linear-gradient(160deg, ${currentMovie.color}22 0%, rgba(20,16,24,0.98) 60%)`,
                  border: `1px solid ${currentMovie.color}30`,
                  borderRadius: "1.5rem", overflow: "hidden",
                  boxShadow: `0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)`,
                  transform: swipeAnim === "right" ? "translateX(120%) rotate(15deg)" : swipeAnim === "left" ? "translateX(-120%) rotate(-15deg)" : "none",
                  transition: swipeAnim ? "transform 0.35s cubic-bezier(0.4,0,0.2,1)" : "none",
                }}>
                  {/* Poster area */}
                  <div style={{
                    height: "220px", display: "flex", alignItems: "center", justifyContent: "center",
                    background: `linear-gradient(135deg, ${currentMovie.color}33 0%, ${currentMovie.color}11 100%)`,
                    fontSize: "6rem", position: "relative",
                  }}>
                    {currentMovie.poster}
                    <div style={{
                      position: "absolute", bottom: 0, left: 0, right: 0, height: "80px",
                      background: "linear-gradient(transparent, rgba(14,11,20,0.98))",
                    }} />
                    <div style={{
                      position: "absolute", top: "1rem", right: "1rem",
                      background: "rgba(0,0,0,0.5)", borderRadius: "0.5rem", padding: "0.2rem 0.6rem",
                      fontFamily: "sans-serif", fontSize: "0.75rem", color: "#f0d080",
                    }}>⭐ {currentMovie.rating}</div>
                  </div>

                  {/* Info */}
                  <div style={{ padding: "1.25rem 1.5rem 1.5rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                      <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 400, lineHeight: 1.2, color: "#f0ead8" }}>
                        {currentMovie.title}
                      </h2>
                      <span style={{ color: "#605040", fontFamily: "sans-serif", fontSize: "0.85rem", paddingTop: "0.2rem" }}>
                        {currentMovie.year}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem", flexWrap: "wrap" }}>
                      {[currentMovie.genre, `${currentMovie.runtime}m`, currentMovie.mood].map(tag => (
                        <span key={tag} style={{
                          fontFamily: "sans-serif", fontSize: "0.72rem",
                          background: `${currentMovie.color}22`, border: `1px solid ${currentMovie.color}30`,
                          borderRadius: "2rem", padding: "0.2rem 0.6rem", color: currentMovie.color,
                        }}>{tag}</span>
                      ))}
                    </div>

                    <p style={{ margin: 0, color: "#806a50", fontFamily: "sans-serif", fontSize: "0.88rem", lineHeight: 1.5 }}>
                      {currentMovie.desc}
                    </p>

                    {/* Partner status */}
                    {(() => {
                      const otherSwipes = activeUser === "A" ? swipedB : swipedA;
                      const otherProfile = activeUser === "A" ? PROFILES.B : PROFILES.A;
                      if (currentMovie.id in otherSwipes) {
                        const liked = otherSwipes[currentMovie.id];
                        return (
                          <div style={{
                            marginTop: "1rem", padding: "0.6rem 1rem",
                            background: liked ? "rgba(100,200,100,0.08)" : "rgba(200,100,100,0.08)",
                            border: `1px solid ${liked ? "rgba(100,200,100,0.2)" : "rgba(200,100,100,0.2)"}`,
                            borderRadius: "0.75rem", fontFamily: "sans-serif", fontSize: "0.8rem",
                            color: liked ? "#80c880" : "#c88080", display: "flex", gap: "0.4rem", alignItems: "center",
                          }}>
                            <span>{otherProfile.avatar}</span>
                            <span>{otherProfile.name} {liked ? "wants to watch this 💛" : "passed on this"}</span>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
                <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✨</div>
                <p style={{ color: "#806a50", fontFamily: "sans-serif" }}>You've seen all movies in this filter!</p>
                <button onClick={() => { setGenreFilter("All"); setRuntimeFilter(240); }} style={{
                  marginTop: "1rem", background: "rgba(200,168,122,0.15)", border: "1px solid rgba(200,168,122,0.3)",
                  borderRadius: "0.75rem", padding: "0.6rem 1.2rem", color: "#c8a87a",
                  cursor: "pointer", fontFamily: "sans-serif",
                }}>Clear filters</button>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {currentMovie && (
            <div style={{
              padding: "1rem 1.5rem 2rem", display: "flex", gap: "1rem", justifyContent: "center",
            }}>
              <button onClick={() => handleSwipe(false)} style={{
                width: "64px", height: "64px", borderRadius: "50%",
                background: "rgba(200,80,80,0.1)", border: "1px solid rgba(200,80,80,0.25)",
                fontSize: "1.5rem", cursor: "pointer", transition: "all 0.15s",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(200,80,80,0.25)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(200,80,80,0.1)"}
              >✕</button>

              <button onClick={() => handleSwipe(true)} style={{
                width: "80px", height: "80px", borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(200,168,122,0.2), rgba(232,133,106,0.2))",
                border: "1px solid rgba(200,168,122,0.35)",
                fontSize: "1.8rem", cursor: "pointer", transition: "all 0.15s",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 20px rgba(200,168,122,0.1)",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "linear-gradient(135deg, rgba(200,168,122,0.35), rgba(232,133,106,0.35))"}
                onMouseLeave={e => e.currentTarget.style.background = "linear-gradient(135deg, rgba(200,168,122,0.2), rgba(232,133,106,0.2))"}
              >♥</button>

              <button onClick={() => {
                const nextUnseen = unseenMovies.slice(1);
                if (nextUnseen.length > 0) {
                  const newSwipes = { ...swipes, [currentMovie.id]: "skip" };
                  setSwipes(newSwipes);
                }
              }} style={{
                width: "64px", height: "64px", borderRadius: "50%",
                background: "rgba(100,100,150,0.1)", border: "1px solid rgba(100,100,150,0.2)",
                fontSize: "1.2rem", cursor: "pointer", transition: "all 0.15s",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#806a50",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(100,100,150,0.2)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(100,100,150,0.1)"}
              >⟳</button>
            </div>
          )}
        </div>
      )}

      {/* WATCHLIST SCREEN */}
      {screen === "watchlist" && (
        <div style={{
          zIndex: 1, width: "100%", maxWidth: "420px", minHeight: "100vh",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{
            padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex", alignItems: "center", gap: "1rem",
          }}>
            <button onClick={() => setScreen("login")} style={{
              background: "none", border: "none", color: "#806a50", cursor: "pointer", fontSize: "1.2rem"
            }}>←</button>
            <div>
              <h2 style={{ margin: 0, fontWeight: 400, fontSize: "1.3rem", color: "#f0ead8" }}>Tonight's Picks</h2>
              <p style={{ margin: 0, fontFamily: "sans-serif", fontSize: "0.75rem", color: "#605040" }}>
                Movies you both loved
              </p>
            </div>
          </div>

          {/* Partner status bar */}
          <div style={{
            margin: "1rem 1.5rem", padding: "1rem",
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "1rem", display: "flex", gap: "1rem",
          }}>
            {Object.entries(PROFILES).map(([key, p]) => {
              const s = key === "A" ? swipedA : swipedB;
              const liked = Object.values(s).filter(v => v === true).length;
              return (
                <div key={key} style={{ flex: 1, display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ fontSize: "1.4rem" }}>{p.avatar}</span>
                  <div>
                    <div style={{ fontFamily: "sans-serif", fontSize: "0.8rem", color: p.color }}>{p.name}</div>
                    <div style={{ fontFamily: "sans-serif", fontSize: "0.72rem", color: "#605040" }}>
                      {liked} liked · {Object.keys(s).length} seen
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {mutualMatches.length === 0 ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🍿</div>
              <p style={{ color: "#806a50", fontFamily: "sans-serif", lineHeight: 1.6 }}>
                No mutual matches yet.<br />Both of you need to like the same movie!
              </p>
              <button onClick={() => setScreen("swipe")} style={{
                marginTop: "1rem", background: "rgba(200,168,122,0.15)", border: "1px solid rgba(200,168,122,0.3)",
                borderRadius: "0.75rem", padding: "0.7rem 1.5rem", color: "#c8a87a",
                cursor: "pointer", fontFamily: "sans-serif",
              }}>Start swiping</button>
            </div>
          ) : (
            <div style={{ padding: "0 1.5rem 2rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <p style={{ fontFamily: "sans-serif", fontSize: "0.8rem", color: "#605040", margin: "0.5rem 0" }}>
                🎉 {mutualMatches.length} movie{mutualMatches.length > 1 ? "s" : ""} you'll both enjoy
              </p>
              {mutualMatches.map(m => (
                <div key={m.id} style={{
                  background: `linear-gradient(135deg, ${m.color}15 0%, rgba(20,16,24,0.8) 100%)`,
                  border: `1px solid ${m.color}25`,
                  borderRadius: "1.1rem", padding: "1rem 1.25rem",
                  display: "flex", gap: "1rem", alignItems: "center",
                }}>
                  <div style={{
                    width: "56px", height: "56px", borderRadius: "0.75rem",
                    background: `${m.color}22`, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "1.8rem", flexShrink: 0,
                  }}>{m.poster}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 400, fontSize: "1.05rem", color: "#f0ead8", marginBottom: "0.25rem" }}>{m.title}</div>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      {[m.genre, `${m.runtime}m`, `⭐ ${m.rating}`].map(t => (
                        <span key={t} style={{
                          fontFamily: "sans-serif", fontSize: "0.7rem",
                          background: `${m.color}18`, borderRadius: "2rem",
                          padding: "0.15rem 0.5rem", color: m.color,
                        }}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{ textAlign: "center", flexShrink: 0 }}>
                    <div style={{ fontSize: "1.2rem" }}>💛</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MATCH OVERLAY */}
      {showMatch && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem",
        }} onClick={() => setShowMatch(null)}>
          <div style={{
            background: `linear-gradient(160deg, ${showMatch.color}33 0%, #1a1520 70%)`,
            border: `1px solid ${showMatch.color}50`,
            borderRadius: "2rem", padding: "2.5rem 2rem", textAlign: "center", maxWidth: "300px", width: "100%",
            boxShadow: `0 0 80px ${showMatch.color}20`,
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: "3.5rem", marginBottom: "0.5rem" }}>💛</div>
            <div style={{ fontSize: "0.85rem", fontFamily: "sans-serif", color: "#c8a87a", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "1.5rem" }}>
              It's a match!
            </div>
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>{showMatch.poster}</div>
            <h2 style={{ margin: "0 0 0.5rem", fontWeight: 400, fontSize: "1.6rem", color: "#f0ead8" }}>{showMatch.title}</h2>
            <p style={{ margin: "0 0 1.5rem", color: "#806a50", fontFamily: "sans-serif", fontSize: "0.85rem" }}>
              You both want to watch this!
            </p>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button onClick={() => { setShowMatch(null); setScreen("watchlist"); }} style={{
                flex: 1, background: "rgba(200,168,122,0.2)", border: "1px solid rgba(200,168,122,0.35)",
                borderRadius: "0.75rem", padding: "0.75rem", color: "#c8a87a",
                cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.85rem",
              }}>View Watchlist</button>
              <button onClick={() => setShowMatch(null)} style={{
                flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "0.75rem", padding: "0.75rem", color: "#806a50",
                cursor: "pointer", fontFamily: "sans-serif", fontSize: "0.85rem",
              }}>Keep swiping</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
