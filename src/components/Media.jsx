import { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Video, X, Play } from "lucide-react";
import { FaYoutube } from "react-icons/fa";
import {
    workshopPhotos,
    projectVideos,
    youtubeVideos
} from "../media/mediaData";

function ProjectVideoCard({ video, idx, onOpenModal }) {
    return (
        <div
            onClick={() => onOpenModal(video)}
            className="h-[220px] sm:h-[260px] md:h-[300px] w-auto shrink-0 rounded-3xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-lg hover:border-primary/40 transition-all relative group cursor-pointer"
        >
            {video.src ? (
                <>
                    {video.poster ? (
                        <img
                            src={video.poster}
                            alt={video.name || `Project Video ${idx + 1}`}
                            decoding="async"
                            className="h-full w-auto block"
                        />
                    ) : (
                        <video
                            src={`${video.src}#t=0.001`}
                            muted
                            preload="metadata"
                            playsInline
                            className="h-full w-auto block"
                        />
                    )}

                    {/* Overlay with centered play button */}
                    <div className="absolute inset-0 bg-slate-950/25 hover:bg-slate-950/10 flex items-center justify-center transition-all">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenModal(video);
                            }}
                            aria-label="Play Project Video"
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary/90 hover:bg-primary text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(14,165,233,0.5)] transform transition-transform group-hover:scale-110 active:scale-95 cursor-pointer"
                        >
                            <Play size={24} className="ml-1 fill-slate-950" />
                        </button>
                    </div>
                </>
            ) : (
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
                    title={`Project Video ${idx + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="w-full h-full border-0"
                ></iframe>
            )}
        </div>
    );
}

function YouTubeVideoCard({ video, isPlaying, onPlay }) {
    const [thumbSrc, setThumbSrc] = useState(
        `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg`
    );

    if (isPlaying) {
        return (
            <div className="aspect-video w-full rounded-3xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-lg hover:border-red-500/40 transition-colors">
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                    title="YouTube Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                ></iframe>
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={() => onPlay?.(video.id)}
            aria-label="Play YouTube Video"
            className="aspect-video w-full rounded-3xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-lg hover:border-red-500/40 transition-all relative group cursor-pointer block"
        >
            <img
                src={thumbSrc}
                alt="YouTube Video Thumbnail"
                loading="lazy"
                decoding="async"
                onError={() => {
                    const fallback = `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
                    if (thumbSrc !== fallback) {
                        setThumbSrc(fallback);
                    }
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                <span className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200">
                    <Play size={20} className="ml-0.5 fill-white" />
                </span>
            </div>
        </button>
    );
}

export default function Media() {
    const { section } = useParams();

    // Workshop photo lightbox
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    // Project video modal (theater mode)
    const [selectedVideo, setSelectedVideo] = useState(null);

    // Project video horizontal auto-scroll
    const projectScrollRef = useRef(null);
    const projectTrackRef = useRef(null);
    const scrollPosRef = useRef(0);
    const [isPaused, setIsPaused] = useState(false);
    const activeVideoRef = useRef(null);
    const [activeYouTubeId, setActiveYouTubeId] = useState(null);

    // Smooth horizontal marquee scroll
    useEffect(() => {
        const el = projectScrollRef.current;
        const track = projectTrackRef.current;
        if (!el || !track) return;

        let animationFrameId;
        const speed = 0.8; // Smooth auto-scroll speed
        let loopWidth = track.offsetWidth;

        const updateBounds = () => {
            loopWidth = track.offsetWidth;
        };

        const resizeObserver = new ResizeObserver(updateBounds);
        resizeObserver.observe(track);

        scrollPosRef.current = el.scrollLeft;
        let lastAppliedScroll = el.scrollLeft;

        const animateScroll = () => {
            if (!isPaused && el && loopWidth > 0) {
                const actualScroll = el.scrollLeft;
                // Preserve manual user scrolling (touch swipe, trackpad, Shift+wheel)
                if (Math.abs(actualScroll - lastAppliedScroll) > 2) {
                    scrollPosRef.current = actualScroll;
                }

                let nextScroll = scrollPosRef.current + speed;
                if (nextScroll >= loopWidth) {
                    nextScroll -= loopWidth;
                } else if (nextScroll < 0) {
                    nextScroll += loopWidth;
                }
                scrollPosRef.current = nextScroll;
                el.scrollLeft = nextScroll;
                lastAppliedScroll = el.scrollLeft;
            } else if (el) {
                scrollPosRef.current = el.scrollLeft;
                lastAppliedScroll = el.scrollLeft;
            }
            animationFrameId = requestAnimationFrame(animateScroll);
        };

        animationFrameId = requestAnimationFrame(animateScroll);
        return () => {
            cancelAnimationFrame(animationFrameId);
            resizeObserver.disconnect();
        };
    }, [isPaused]);

    // Scroll to specific section if specified in route param (/media/:section)
    useEffect(() => {
        if (section) {
            const targetId = section.toLowerCase();
            const el = document.getElementById(targetId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth" });
            }
        }
    }, [section]);

    const pauseAllHtmlVideos = useCallback((exceptVideoEl = null) => {
        document.querySelectorAll("video").forEach((v) => {
            if (v !== exceptVideoEl && !v.paused) {
                v.pause();
            }
        });
    }, []);

    // Handle pausing other media when a YouTube video begins playback
    const handleYouTubePlay = useCallback((ytId) => {
        activeVideoRef.current = null;
        setIsPaused(false);
        setSelectedVideo(null);
        setActiveYouTubeId(ytId);
        pauseAllHtmlVideos(null);
    }, [pauseAllHtmlVideos]);

    // Close video popup and stop playback
    const closeVideoModal = useCallback(() => {
        pauseAllHtmlVideos(null);
        setSelectedVideo(null);
        setIsPaused(false);
    }, [pauseAllHtmlVideos]);

    // Lightbox & video modal keyboard listener (ESC to stop and close)
    useEffect(() => {
        if (!selectedPhoto && !selectedVideo) return;
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setSelectedPhoto(null);
                closeVideoModal();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedPhoto, selectedVideo, closeVideoModal]);

    return (
        <div className="pt-32 pb-24 min-h-screen bg-slate-900 border-b border-slate-800 text-white relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Media Title & Subtitle */}
                <div className="text-center mb-16">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-black mb-6 tracking-tight text-white pb-2"
                    >
                        Media
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-white text-lg max-w-2xl mx-auto"
                    >
                        A visual showcase of our workshops, project demonstrations, and video content.
                    </motion.p>
                </div>

                <div className="space-y-20">
                    {/* SECTION 1: WORKSHOP */}
                    <section id="workshop" className="space-y-8 scroll-mt-24">
                        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
                            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                <Camera size={22} />
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                    Workshop
                                </h2>
                            </div>
                        </div>

                        {/* Cards: Photo and fully accommodated description */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {workshopPhotos.map((item, index) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => setSelectedPhoto(item)}
                                    className="relative bg-surface/80 backdrop-blur-sm rounded-3xl overflow-hidden border border-slate-700/80 flex flex-col h-full transition-all duration-300 group hover:-translate-y-2 hover:shadow-[0_15px_40px_-15px_rgba(14,165,233,0.2)] hover:border-primary/40 cursor-pointer"
                                >
                                    <div className="relative overflow-hidden h-64 sm:h-72 w-full">
                                        <img
                                            src={item.image}
                                            alt={item.description}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 object-center"
                                        />
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col justify-center bg-slate-900/60">
                                        <p className="text-gray-200 text-sm md:text-base leading-relaxed" title={item.description}>
                                            {item.description}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section>

                    {/* SECTION 2: PROJECT (Automatic Horizontal Scrolling, With Thumbnail Posters & Mobile Touch Support) */}
                    <section id="project" className="space-y-8 scroll-mt-24">
                        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
                            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                <Video size={22} />
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                    Project
                                </h2>
                            </div>
                        </div>

                        {/* Auto-scrolling horizontal strip */}
                        <div
                            ref={projectScrollRef}
                            className="flex overflow-x-auto py-2 select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                        >
                            <div ref={projectTrackRef} className="flex gap-6 pr-6 shrink-0">
                                {projectVideos.map((video, idx) => (
                                    <ProjectVideoCard
                                        key={`${video.id}-a-${idx}`}
                                        video={video}
                                        idx={idx}
                                        onOpenModal={(v) => {
                                            pauseAllHtmlVideos(null);
                                            setActiveYouTubeId(null);
                                            setIsPaused(true);
                                            setSelectedVideo(v);
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="flex gap-6 pr-6 shrink-0" aria-hidden="true">
                                {projectVideos.map((video, idx) => (
                                    <ProjectVideoCard
                                        key={`${video.id}-b-${idx}`}
                                        video={video}
                                        idx={idx}
                                        onOpenModal={(v) => {
                                            pauseAllHtmlVideos(null);
                                            setActiveYouTubeId(null);
                                            setIsPaused(true);
                                            setSelectedVideo(v);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SECTION 3: YT (Direct YouTube Videos) */}
                    <section id="youtube" className="space-y-8 scroll-mt-24">
                        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
                            <div className="p-2.5 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500">
                                <FaYoutube size={22} />
                            </div>
                            <div>
                                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                    YouTube
                                </h2>
                            </div>
                        </div>

                        {/* Direct YouTube Video Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {youtubeVideos.map((video) => (
                                <YouTubeVideoCard
                                    key={video.id}
                                    video={video}
                                    isPlaying={activeYouTubeId === video.id}
                                    onPlay={handleYouTubePlay}
                                />
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* LIGHTBOX FOR WORKSHOP PHOTOS */}
            <AnimatePresence>
                {selectedPhoto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center p-6"
                        onClick={() => setSelectedPhoto(null)}
                    >
                        <button
                            onClick={() => setSelectedPhoto(null)}
                            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>
                        <div
                            className="max-w-4xl max-h-[80vh] flex flex-col items-center"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={selectedPhoto.image}
                                alt={selectedPhoto.description}
                                className="max-h-[70vh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
                            />
                            <p className="text-white text-base md:text-lg font-medium mt-4 text-center max-w-2xl px-4 leading-relaxed">
                                {selectedPhoto.description}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* POPUP VIDEO PLAYER WINDOW */}
            <AnimatePresence>
                {selectedVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6"
                        onClick={closeVideoModal}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 12 }}
                            transition={{ duration: 0.2 }}
                            className="relative bg-slate-900/95 border border-slate-700/80 rounded-3xl p-2.5 sm:p-3 shadow-2xl flex flex-col items-center max-w-[92vw] max-h-[88vh]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                onClick={closeVideoModal}
                                className="absolute -top-3 -right-3 p-2.5 rounded-full bg-slate-800 hover:bg-primary text-white hover:text-slate-950 border border-slate-600 transition-colors cursor-pointer z-20 shadow-lg"
                                aria-label="Close video"
                                title="Close (ESC)"
                            >
                                <X size={18} />
                            </button>
                            {selectedVideo.src ? (
                                <video
                                    src={`${selectedVideo.src}#t=0.001`}
                                    poster={selectedVideo.poster || undefined}
                                    controls
                                    autoPlay
                                    muted
                                    playsInline
                                    onPlay={(e) => {
                                        e.currentTarget.muted = true;
                                        e.currentTarget.volume = 0;
                                    }}
                                    onVolumeChange={(e) => {
                                        if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
                                            e.currentTarget.muted = true;
                                            e.currentTarget.volume = 0;
                                        }
                                    }}
                                    className="w-auto h-auto max-w-[86vw] sm:max-w-3xl max-h-[76vh] rounded-2xl bg-black"
                                />
                            ) : (
                                <div className="w-[86vw] sm:w-[720px] aspect-video rounded-2xl overflow-hidden bg-black">
                                    <iframe
                                        src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1&rel=0`}
                                        title="Project Video"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        className="w-full h-full border-0"
                                    ></iframe>
                                </div>
                            )}
                            <p className="text-slate-400 text-xs mt-2.5 px-2 text-center">
                                Press <span className="text-slate-200 font-medium">ESC</span> to stop and close
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
