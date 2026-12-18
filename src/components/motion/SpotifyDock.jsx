import { CaretUp, Pause, Play, SkipForward } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { PLAYLIST, SPOTIFY_TRACK_ID } from "../../content/playback";

function SpotifyMark() {
  return (
    <img className="npSpotify" src="/tools/spotify.svg" alt="" width={18} height={18} />
  );
}

let apiLoader;

function loadSpotifyIframeApi() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.__bndSpotifyIframeApi) return Promise.resolve(window.__bndSpotifyIframeApi);
  if (apiLoader) return apiLoader;

  apiLoader = new Promise((resolve, reject) => {
    if (window.__bndSpotifyIframeApi) {
      resolve(window.__bndSpotifyIframeApi);
      return;
    }

    const prior = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (api) => {
      window.__bndSpotifyIframeApi = api;
      try {
        prior?.(api);
      } catch {
        /* prior handler can fail */
      }
      resolve(api);
    };

    if (!document.querySelector('script[src*="embed/iframe-api"]')) {
      const script = document.createElement("script");
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.async = true;
      script.onerror = () => reject(new Error("Spotify iframe API failed to load"));
      document.body.appendChild(script);
    }
  });

  return apiLoader;
}

function trackUri(id) {
  return id ? `spotify:track:${id}` : "";
}

function enableEmbedAutoplay(shell) {
  const iframe = shell?.querySelector?.("iframe");
  if (!iframe) return null;
  const allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  iframe.setAttribute("allow", allow);
  iframe.allow = allow;
  return iframe;
}

export default function SpotifyDock() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const shellRef = useRef(null);
  const controllerRef = useRef(null);
  const wantPlayRef = useRef(false);
  const introDoneRef = useRef(false);
  const startedRef = useRef(false);
  const loadedIdRef = useRef("");
  const indexRef = useRef(0);
  const retryRef = useRef(0);
  const lastPosRef = useRef(0);
  const advancingRef = useRef(false);

  const tracks = PLAYLIST.length
    ? PLAYLIST
    : [{ id: SPOTIFY_TRACK_ID, title: "Sound off", artist: "Add a track" }];
  const tracksRef = useRef(tracks);
  const current = tracks[index] || tracks[0];
  const hasAudio = Boolean(current?.id || SPOTIFY_TRACK_ID);
  const activeId = current?.id || SPOTIFY_TRACK_ID;

  indexRef.current = index;
  tracksRef.current = tracks;

  const clearRetry = () => {
    window.clearTimeout(retryRef.current);
  };

  const startPlayback = () => {
    if (!introDoneRef.current) return;
    wantPlayRef.current = true;
    const controller = controllerRef.current;
    if (!controller) return;
    enableEmbedAutoplay(shellRef.current);

    const attempt = () => {
      if (!wantPlayRef.current || !introDoneRef.current) return;
      const live = controllerRef.current;
      if (!live) return;
      try {
        live.play();
      } catch {
        try {
          live.resume();
        } catch {
          /* blocked until gesture lands with intro-done */
        }
      }
    };

    clearRetry();
    attempt();
    [250, 700, 1400, 2800].forEach((ms) => {
      window.setTimeout(attempt, ms);
    });
  };

  const pausePlayback = () => {
    wantPlayRef.current = false;
    startedRef.current = false;
    setPlaying(false);
    clearRetry();
    try {
      controllerRef.current?.pause();
    } catch {
      /* ignore */
    }
  };

  const loadTrack = (id, { autoplay = false } = {}) => {
    const controller = controllerRef.current;
    if (!controller || !id) return;
    if (loadedIdRef.current === id) {
      if (autoplay) startPlayback();
      return;
    }
    lastPosRef.current = 0;
    loadedIdRef.current = id;
    try {
      controller.loadUri(trackUri(id));
    } catch {
      return;
    }
    enableEmbedAutoplay(shellRef.current);
    if (autoplay) window.setTimeout(startPlayback, 200);
  };

  useEffect(() => {
    let cancelled = false;

    loadSpotifyIframeApi()
      .then((api) => {
        if (cancelled || !shellRef.current || controllerRef.current) return;
        const mount = document.createElement("div");
        mount.className = "npEmbed";
        shellRef.current.replaceChildren(mount);
        const id = tracks[indexRef.current]?.id || SPOTIFY_TRACK_ID;
        loadedIdRef.current = id;
        api.createController(
          mount,
          {
            width: "100%",
            height: 80,
            uri: trackUri(id),
          },
          (controller) => {
            if (cancelled) {
              try {
                controller.destroy();
              } catch {
                /* ignore */
              }
              return;
            }
            controllerRef.current = controller;
            window.__bndSpotifyController = controller;
            enableEmbedAutoplay(shellRef.current);

            controller.addListener("ready", () => {
              setReady(true);
              enableEmbedAutoplay(shellRef.current);
              if (introDoneRef.current) {
                wantPlayRef.current = true;
                startPlayback();
              }
            });
            controller.addListener("playback_update", (event) => {
              const paused = Boolean(event?.data?.isPaused);
              const duration = Number(event?.data?.duration) || 0;
              const position = Number(event?.data?.position) || 0;
              setPlaying(!paused);
              if (!paused) {
                startedRef.current = true;
                advancingRef.current = false;
                clearRetry();
                if (position > 400) lastPosRef.current = position;
              }

              const reachedEnd = duration > 0 && (
                position >= duration - 280
                || (paused && lastPosRef.current >= duration - 1400 && position < 900)
              );
              if (
                reachedEnd
                && wantPlayRef.current
                && startedRef.current
                && introDoneRef.current
                && !advancingRef.current
              ) {
                advancingRef.current = true;
                lastPosRef.current = 0;
                startedRef.current = false;
                wantPlayRef.current = true;
                setIndex((value) => (value + 1) % Math.max(tracksRef.current.length, 1));
                window.setTimeout(() => {
                  advancingRef.current = false;
                }, 900);
              }
            });
            controller.addListener("playback_started", () => {
              startedRef.current = true;
              setPlaying(true);
              clearRetry();
            });

            setReady(true);
          }
        );
      })
      .catch(() => {
        /* dock stays quiet without API */
      });

    return () => {
      cancelled = true;
      clearRetry();
      try {
        controllerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      controllerRef.current = null;
      if (window.__bndSpotifyController) delete window.__bndSpotifyController;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !controllerRef.current || !activeId) return;
    loadTrack(activeId, {
      autoplay: introDoneRef.current && wantPlayRef.current,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, ready]);

  useEffect(() => {
    const onIntroDone = () => {
      introDoneRef.current = true;
      wantPlayRef.current = true;
      startPlayback();
    };

    window.__bndSpotifyKick = onIntroDone;
    window.addEventListener("bndlabs:intro-done", onIntroDone);

    // Soft entry when splash already dismissed (same-session nav).
    if (!document.querySelector(".ringSplash, .splash")) {
      onIntroDone();
    }

    return () => {
      window.removeEventListener("bndlabs:intro-done", onIntroDone);
      if (window.__bndSpotifyKick === onIntroDone) delete window.__bndSpotifyKick;
    };
  }, []);

  const onPlayToggle = () => {
    if (!hasAudio) return;
    if (playing) {
      pausePlayback();
      return;
    }
    introDoneRef.current = true;
    wantPlayRef.current = true;
    startPlayback();
  };

  const onNext = () => {
    if (!hasAudio) return;
    wantPlayRef.current = true;
    introDoneRef.current = true;
    lastPosRef.current = 0;
    setIndex((value) => (value + 1) % tracks.length);
  };

  return (
    <div
      className={`npDock${open ? " is-open" : ""}${playing ? " is-playing" : ""}${hasAudio ? "" : " is-quiet"}`}
    >
      <button
        type="button"
        className="npFab"
        aria-label={
          playing
            ? open
              ? "Hide Spotify player"
              : "Spotify is playing — open player"
            : open
              ? "Hide Spotify player"
              : "Open Spotify player"
        }
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <SpotifyMark />
        <span className="npFabPulse" aria-hidden="true" />
        <span className="npFabWave" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>

      <div className="npBar">
        <SpotifyMark />
        <div className="npMeta">
          <strong>{current?.title || "Sound off"}</strong>
          <span>{current?.artist || "Playlist"}</span>
        </div>
        <div className={`npWave${playing ? " is-on" : ""}`} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <button
          type="button"
          className="npIcon"
          aria-label={hasAudio ? (playing ? "Pause" : "Play") : "Sound off"}
          disabled={!hasAudio}
          onClick={onPlayToggle}
        >
          {playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}
        </button>
        <button
          type="button"
          className="npIcon"
          aria-label="Next track"
          disabled={!hasAudio}
          onClick={onNext}
        >
          <SkipForward size={16} weight="fill" />
        </button>
        <button
          type="button"
          className="npIcon"
          aria-label={open ? "Hide playlist" : "Show playlist"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <CaretUp size={16} weight="bold" />
        </button>
      </div>

      <div className={`npPanel${open ? " is-open" : ""}`}>
        {open ? (
          <ol>
            {tracks.map((track, item) => (
              <li key={`${track.id || track.title}-${item}`}>
                <button
                  type="button"
                  className={item === index ? "is-on" : ""}
                  onClick={() => {
                    introDoneRef.current = true;
                    wantPlayRef.current = true;
                    setIndex(item);
                  }}
                >
                  <span>{String(item + 1).padStart(2, "0")}</span>
                  <strong>{track.title}</strong>
                  <em>{track.artist}</em>
                </button>
              </li>
            ))}
          </ol>
        ) : null}
        <div className={`npPlayer${open ? " is-visible" : ""}`}>
          <div ref={shellRef} className="npEmbedHost" />
        </div>
        {!hasAudio ? <p className="npHint">Add Spotify track IDs in playback.js</p> : null}
      </div>
    </div>
  );
}
