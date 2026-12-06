import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  NavLink,
  Link,
  Routes,
  Route,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import songs from "./songs.json";
import "./style.css";
const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
const youtube = "https://www.youtube.com/@GlitchecalKatt";
function Motion() {
  const location = useLocation();
  useEffect(() => {
    const media = matchMedia(
      "(min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let lenis: Lenis | undefined;
    const update = () => {
      lenis?.destroy();
      lenis = media.matches
        ? new Lenis({
            autoRaf: true,
            anchors: true,
            duration: 1.05,
            smoothWheel: true,
          })
        : undefined;
    };
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      lenis?.destroy();
    };
  }, []);
  useEffect(() => {
    document.title = `${location.pathname === "/" ? "Official Website" : location.pathname.split("/")[1].replace(/^./, (s) => s.toUpperCase())} | GlitchecalKatt`;
    if (location.hash) {
      setTimeout(
        () => document.getElementById(location.hash.slice(1))?.scrollIntoView(),
        100,
      );
    } else window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}
type Video = { id: string; title: string; image: string; published: number };
function probeThumbnail(src: string, minimumWidth: number): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    let settled = false;
    const done = (result: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      image.onload = image.onerror = null;
      resolve(result);
    };
    const timer = setTimeout(() => done(false), 4000);
    image.onload = () => done(image.naturalWidth >= minimumWidth);
    image.onerror = () => done(false);
    image.src = src;
  });
}
function VideoThumbnail({ video }: { video: Video }) {
  const [source, setSource] = useState(asset("latest-song.jpg"));
  useEffect(() => {
    let cancelled = false;
    const upgrade = async () => {
      // Missing YouTube sizes may return a 120px placeholder with HTTP 200.
      for (const [name, width] of [
        ["maxresdefault", 1280],
        ["sddefault", 640],
        ["hqdefault", 480],
      ] as const) {
        const url = `https://i.ytimg.com/vi/${video.id}/${name}.jpg`;
        const valid = await probeThumbnail(url, width);
        if (cancelled) return;
        if (valid) {
          setSource(url);
          return;
        }
      }
      if (!cancelled) setSource(asset("latest-song.jpg"));
    };
    void upgrade();
    return () => {
      cancelled = true;
    };
  }, [video.id]);
  return (
    <img
      src={source}
      alt={video.title}
      fetchPriority="high"
      decoding="async"
      width="1280"
      height="720"
      onError={() => setSource(asset("latest-song.jpg"))}
    />
  );
}
function Latest() {
  const [video, setVideo] = useState<Video>({
    id: "ZtXKeUXGTCs",
    title: "SEE THE TRUTH | GlitchecalKatt",
    image: asset("latest-song.jpg"),
    published: Date.parse("2026-12-05T20:15:08Z"),
  });
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const feed =
      "https://www.youtube.com/feeds/videos.xml?channel_id=UCCeZXKy2qtYL8LQ_-TcLNIQ";
    fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`,
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.status !== "ok") return;
        const videos: Video[] = (data.items ?? []).flatMap(
          (item: { link: string; title: string; pubDate: string }) => {
            try {
              const url = new URL(item.link);
              if (
                !["www.youtube.com", "youtube.com", "youtu.be"].includes(
                  url.hostname,
                )
              )
                return [];
              const id =
                url.searchParams.get("v") ||
                (url.hostname === "youtu.be"
                  ? url.pathname.slice(1)
                  : url.pathname.split("/shorts/")[1]);
              if (!id || !/^[\w-]{11}$/.test(id)) return [];
              return [
                {
                  id,
                  title: item.title.replace(/[\u2014\u2013]/g, ", "),
                  image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                  published: Date.parse(
                    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(item.pubDate)
                      ? item.pubDate.replace(" ", "T") + "Z"
                      : item.pubDate,
                  ),
                },
              ];
            } catch {
              return [];
            }
          },
        );
        videos.sort((a, b) => b.published - a.published);
        if (videos[0] && Number.isFinite(videos[0].published))
          setVideo((old) =>
            videos[0].published >= old.published ? videos[0] : old,
          );
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  return (
    <section className="latest">
      <div className="section-title">
        <h1>Latest Song</h1>
        <a href={youtube} target="_blank" rel="noreferrer">
          YouTube ↗
        </a>
      </div>
      <a
        className="latest-image"
        href={`https://www.youtube.com/watch?v=${video.id}`}
        aria-label={`Watch ${video.title}`}
      >
        <VideoThumbnail video={video} />
      </a>
    </section>
  );
}
const covers = [
  ["MADNESS", "madness-rearranged.png", "madness"],
  ["Ruthless", "ruthless-rearranged.png", "ruthless"],
  ["Join Us For A Bite", "join-us-rearranged.png", "join-us-for-a-bite"],
];
function Home() {
  return (
    <>
      <Latest />
      <Streaming />
      <section className="home-music">
        <div className="section-title">
          <h2>Music</h2>
          <Link to="/music/">All songs →</Link>
        </div>
        <div className="covers">
          {covers.map(([title, img, id]) => (
            <Link key={id} to={`/music/#${id}`} className="cover">
              <img
                src={asset(`covers/${img.replace(".png", "")}-720.webp`)}
                srcSet={[400, 720, 1200]
                  .map(
                    (w) =>
                      `${asset(`covers/${img.replace(".png", "")}-${w}.webp`)} ${w}w`,
                  )
                  .join(", ")}
                sizes="(max-width:680px) 46vw, (max-width:1200px) 30vw, 365px"
                width="1200"
                height="1200"
                decoding="async"
                alt={`${title} cover`}
                loading="lazy"
              />
              <div className="cover-caption">
                <h3>{title}</h3>
                <span aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="work-note">
        <img
          className="work-mascot"
          src={asset("logo.png")}
          alt=""
          aria-hidden="true"
        />
        <div>
          <h2>
            Let’s make
            <br />
            something good.
          </h2>
          <p>Vocals, lyrics, production. Tell me what you’re working on.</p>
        </div>
        <Link className="button" to="/commissions/">
          Work with me ↗
        </Link>
      </section>
    </>
  );
}
function Music() {
  const [query, setQuery] = useState("");
  const tokens = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filtered = songs.filter((song) =>
    tokens.every((token) =>
      (song.title + " " + song.credit).toLocaleLowerCase().includes(token),
    ),
  );
  return (
    <>
      <div className="page-title">
        <h1>Music</h1>
        <p>Songs, remixes and collaborations.</p>
      </div>
      <div className="music-tools">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">Search songs or collaborators</span>
          <input
            type="search"
            placeholder="Find a song…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {query && (
          <button className="clear-search" onClick={() => setQuery("")}>
            Clear search
          </button>
        )}
        <span className="result-count" role="status">
          {filtered.length} {filtered.length === 1 ? "song" : "songs"}
        </span>
      </div>
      <div className="song-list">
        {filtered.map((song) => (
          <article className="song" key={song.title} id={song.id || undefined}>
            <span className="number">
              {String(songs.indexOf(song) + 1).padStart(2, "0")}
            </span>
            <div>
              <h2>{song.title}</h2>
              {song.credit && <p>{song.credit}</p>}
            </div>
            <a
              className="song-listen"
              href={`${youtube}/search?query=${encodeURIComponent(song.title)}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Find ${song.title} on YouTube`}
            >
              Listen <span aria-hidden="true">↗</span>
            </a>
          </article>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <h2>Couldn’t find that one.</h2>
          <p>Try a different title or collaborator.</p>
          <button onClick={() => setQuery("")}>Show all songs</button>
        </div>
      )}
      <Streaming />
    </>
  );
}
const rates = [
  ["Lyrics & scripts", "Lyrics: $50", "Script pricing depends on the length."],
  ["Vocals", "From $10", "Verse $10 · Chorus $15 · Lead $20"],
  ["Instrumentals", "$20–40", "1 minute $20 · 2 minutes $30 · 3–4 minutes $40"],
  ["Mixing", "$35–45", "Tell me what the track needs."],
  ["Voice acting", "Let’s talk", "Send the script and the parts you need."],
  ["Collaborations", "Get in touch", "Send an idea and a link to your work."],
];
function Commissions() {
  return (
    <>
      <div className="page-title">
        <h1>Work with me</h1>
        <p>
          Need a voice, some lyrics or a new track? Here’s a starting point.
        </p>
      </div>
      <div className="rates">
        {rates.map(([title, price, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <span className="price">{price}</span>
            <p>{text}</p>
            <Link
              className="service-link"
              to={`/contact/?service=${encodeURIComponent(title)}`}
            >
              Ask about {title.toLowerCase()} ↗
            </Link>
          </article>
        ))}
      </div>
      <div className="work-note">
        <p>
          Message me to confirm availability, pricing and what’s included before
          sending payment.
        </p>
        <Link className="button" to="/contact/">
          Get in touch ↗
        </Link>
      </div>
    </>
  );
}
function Streaming() {
  return (
    <nav className="streaming" aria-label="Listen on">
      <a href={youtube}>YouTube ↗</a>
      <a href="https://music.apple.com/us/artist/glitchecalkatt/1721978317">
        Apple Music ↗
      </a>
      <a href="https://soundcloud.com/user-292894447">SoundCloud ↗</a>
      <a href="https://genius.com/artists/Glitchecalkatt">Genius ↗</a>
    </nav>
  );
}
function EnquiryDraft() {
  const [params] = useSearchParams();
  const [service, setService] = useState(
    params.get("service") || "General enquiry",
  );
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const openDraft = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = `Hi GlitchecalKatt,\n\n${message.trim()}\n\n${name.trim()}`;
    window.location.href = `mailto:twisttekno@gmail.com?subject=${encodeURIComponent(service)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className="enquiry" onSubmit={openDraft}>
      <div>
        <h2>Tell me about it</h2>
        <p>A rough idea is enough to get started.</p>
      </div>
      <div className="enquiry-fields">
        <label>
          Your name
          <input
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What should I call you?"
            maxLength={120}
          />
        </label>
        <label>
          What do you need?
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {["General enquiry", ...rates.map((r) => r[0])].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="message-field">
          Your idea
          <textarea
            required
            rows={5}
            maxLength={4000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="The project, the sound you’re after, and any timing or budget you have in mind."
          />
        </label>
        <div className="draft-action">
          <button className="button" type="submit">
            Open email draft ↗
          </button>
          <small>
            Opens your email app. Nothing is sent until you send it.
          </small>
        </div>
      </div>
    </form>
  );
}
function Contact() {
  const [copyStatus, setCopyStatus] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText("glitchecalkatt");
      setCopyStatus("Username copied");
    } catch {
      setCopyStatus("Select and copy @glitchecalkatt above.");
    }
  };
  return (
    <>
      <div className="page-title">
        <h1>Say hello</h1>
        <p>
          For commissions, features and other enquiries, email me with a little
          about your project.
        </p>
      </div>
      <a className="email" href="mailto:twisttekno@gmail.com">
        twisttekno@gmail.com ↗
      </a>
      <EnquiryDraft />
      <div className="contact-grid">
        <article>
          <h2>Discord</h2>
          <p>@glitchecalkatt</p>
          <button onClick={copy}>Copy username</button>
          <p className="copy-status" role="status">
            {copyStatus}
          </p>
        </article>
        <article>
          <h2>Socials</h2>
          <a href="https://x.com/GlitchecalKatt">Twitter / X ↗</a>
          <a href="https://www.instagram.com/vi0litkittin">Instagram ↗</a>
          <a href="https://www.tiktok.com/@violitkittin">TikTok ↗</a>
        </article>
      </div>
    </>
  );
}
function Videos() {
  return (
    <>
      <Latest />
      <div className="work-note">
        <div>
          <h2>More on YouTube</h2>
          <p>Music videos, remixes and everything else I’ve been working on.</p>
        </div>
        <a className="button" href={`${youtube}/videos`}>
          Visit the channel ↗
        </a>
      </div>
    </>
  );
}
function App() {
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => setMenu(false), [loc]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Motion />
      <Link className="banner" to="/" aria-label="GlitchecalKatt home">
        <picture>
          <source
            type="image/webp"
            srcSet={[768, 1440, 1920]
              .map((w) => `${asset(`header-${w}.webp`)} ${w}w`)
              .join(", ")}
            sizes="100vw"
          />
          <img
            src={asset("header.png")}
            alt="GlitchecalKatt"
            fetchPriority="high"
            width="1920"
            height="387"
          />
        </picture>
      </Link>
      <header>
        <nav className="nav wrap" aria-label="Main navigation">
          <NavLink to="/" end className="wordmark">
            GlitchecalKatt
          </NavLink>
          <button
            className="menu-toggle"
            aria-expanded={menu}
            aria-controls="main-links"
            onClick={() => setMenu(!menu)}
          >
            {menu ? "Close" : "Menu"} <span>{menu ? "−" : "+"}</span>
          </button>
          <div id="main-links" className={`navlinks ${menu ? "open" : ""}`}>
            {[
              ["/", "Home"],
              ["/music/", "Music"],
              ["/videos/", "Videos"],
              ["/commissions/", "Commissions"],
              ["/contact/", "Contact"],
            ].map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"}>
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main
        key={loc.pathname}
        id="main-content"
        tabIndex={-1}
        className={`wrap page ${loc.pathname === "/" ? "home-page" : ""}`}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/music/" element={<Music />} />
          <Route path="/videos/" element={<Videos />} />
          <Route path="/commissions/" element={<Commissions />} />
          <Route path="/contact/" element={<Contact />} />
          <Route
            path="*"
            element={
              <div className="page-title">
                <h1>Nothing here.</h1>
                <Link to="/">Back home →</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="wrap">
        <div>
          <Link className="wordmark" to="/">
            GlitchecalKatt
          </Link>
          <p>© {new Date().getFullYear()} GlitchecalKatt</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/music/">Music</Link>
          <Link to="/commissions/">Work with me</Link>
          <Link to="/contact/">Contact ↗</Link>
        </nav>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
