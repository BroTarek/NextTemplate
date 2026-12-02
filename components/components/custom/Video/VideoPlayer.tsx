'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
    Play,
    Pause,
    Volume2,
    Volume1,
    VolumeX,
    Maximize,
    Minimize,
    Settings,
    RotateCcw,
    RotateCw,
    PictureInPicture2,
    Check,
    ThumbsUp,
    ThumbsDown,
    Share2,
    Download,
    Bookmark,
    MoreHorizontal,
    Sparkles,
    MessageSquare,
    Send,
    HelpCircle,
    X,
    Tv
} from 'lucide-react'

interface VideoPlayerProps {
    src?: string
    title?: string
    channelName?: string
    channelAvatar?: string
    subscribersCount?: string
    viewsCount?: string
    uploadDate?: string
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
    src = '/video/2026-03-08 14-57-07.mp4',
    title = 'Building Advanced Next.js 16 Web Applications - Full Demo',
    channelName = 'Antigravity Studio',
    channelAvatar = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80',
    subscribersCount = '128K',
    viewsCount = '42,510 views',
    uploadDate = 'Mar 8, 2026'
}) => {
    // Media & Player Refs
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const playerContainerRef = useRef<HTMLDivElement | null>(null)
    const progressBarRef = useRef<HTMLDivElement | null>(null)

    // Player State
    const [isPlaying, setIsPlaying] = useState<boolean>(false)
    const [currentTime, setCurrentTime] = useState<number>(0)
    const [duration, setDuration] = useState<number>(0)
    const [buffered, setBuffered] = useState<number>(0)
    const [volume, setVolume] = useState<number>(1)
    const [isMuted, setIsMuted] = useState<boolean>(false)
    const [playbackRate, setPlaybackRate] = useState<number>(1.0)
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
    const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false)
    const [showControls, setShowControls] = useState<boolean>(true)
    const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false)
    const [showShortcutsModal, setShowShortcutsModal] = useState<boolean>(false)
    const [isBuffering, setIsBuffering] = useState<boolean>(false)

    // Scrub hover state
    const [hoverTime, setHoverTime] = useState<number | null>(null)
    const [hoverPosPercent, setHoverPosPercent] = useState<number>(0)
    const [isScrubbing, setIsScrubbing] = useState<boolean>(false)

    // Double-click ripple animation states
    const [rippleRewind, setRippleRewind] = useState<boolean>(false)
    const [rippleForward, setRippleForward] = useState<boolean>(false)

    // Interactive Social State
    const [likes, setLikes] = useState<number>(1420)
    const [isLiked, setIsLiked] = useState<boolean>(false)
    const [isSubscribed, setIsSubscribed] = useState<boolean>(false)
    const [showFullDescription, setShowFullDescription] = useState<boolean>(false)
    const [commentText, setCommentText] = useState<string>('')
    const [comments, setComments] = useState<Array<{ id: string; user: string; text: string; time: string }>>([
        { id: '1', user: 'DevMaster', text: 'This video player UI is incredibly smooth! Loving the custom scrubber.', time: '2 hours ago' },
        { id: '2', user: 'ReactEnthusiast', text: 'Awesome integration of Next.js static video streaming!', time: '5 hours ago' }
    ])

    // Controls Auto-Hide timer
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    const resetControlsTimeout = useCallback(() => {
        setShowControls(true)
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
        if (isPlaying) {
            controlsTimeoutRef.current = setTimeout(() => {
                setShowControls(false)
                setShowSettingsMenu(false)
            }, 3000)
        }
    }, [isPlaying])

    // Handle Play / Pause toggle
    const togglePlay = useCallback(() => {
        if (!videoRef.current) return
        if (isPlaying) {
            videoRef.current.pause()
        } else {
            videoRef.current.play().catch((err) => console.log('Playback error:', err))
        }
    }, [isPlaying])

    // Video Event Handlers
    const handleTimeUpdate = () => {
        if (!videoRef.current) return
        setCurrentTime(videoRef.current.currentTime)

        // Buffer progress
        if (videoRef.current.buffered.length > 0) {
            const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1)
            setBuffered(bufferedEnd)
        }
    }

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration)
        }
    }

    // Volume controls
    const handleVolumeChange = (newVol: number) => {
        if (!videoRef.current) return
        const val = Math.max(0, Math.min(1, newVol))
        setVolume(val)
        videoRef.current.volume = val
        setIsMuted(val === 0)
    }

    const toggleMute = () => {
        if (!videoRef.current) return
        if (isMuted) {
            videoRef.current.muted = false
            setIsMuted(false)
            videoRef.current.volume = volume || 0.5
        } else {
            videoRef.current.muted = true
            setIsMuted(true)
        }
    }

    // Playback rate selector
    const handleSpeedChange = (speed: number) => {
        if (!videoRef.current) return
        setPlaybackRate(speed)
        videoRef.current.playbackRate = speed
        setShowSettingsMenu(false)
    }

    // Seek handler
    const seekTo = (seconds: number) => {
        if (!videoRef.current) return
        const clamped = Math.max(0, Math.min(duration, seconds))
        videoRef.current.currentTime = clamped
        setCurrentTime(clamped)
    }

    // Progress bar mouse interaction
    const handleProgressBarMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current || !duration) return
        const rect = progressBarRef.current.getBoundingClientRect()
        const clickX = e.clientX - rect.left
        const percent = Math.max(0, Math.min(1, clickX / rect.width))
        setHoverPosPercent(percent * 100)
        setHoverTime(percent * duration)
    }

    const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressBarRef.current || !duration) return
        const rect = progressBarRef.current.getBoundingClientRect()
        const clickX = e.clientX - rect.left
        const percent = Math.max(0, Math.min(1, clickX / rect.width))
        seekTo(percent * duration)
    }

    // Fullscreen toggle
    const toggleFullscreen = () => {
        if (!playerContainerRef.current) return
        if (!document.fullscreenElement) {
            playerContainerRef.current.requestFullscreen().catch((err) => {
                console.error('Fullscreen error:', err)
            })
            setIsFullscreen(true)
        } else {
            document.exitFullscreen()
            setIsFullscreen(false)
        }
    }

    // Picture in Picture
    const togglePiP = async () => {
        if (!videoRef.current) return
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture()
            } else {
                await videoRef.current.requestPictureInPicture()
            }
        } catch (err) {
            console.error('PiP error:', err)
        }
    }

    // Double-click quick seek rewind/forward
    const handleVideoContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
        // Prevent toggle if clicking control bar or settings
        const target = e.target as HTMLElement
        if (target.closest('.no-click-toggle')) return

        if (e.detail === 1) {
            // Single click: toggle play/pause after short delay
            setTimeout(() => {
                if (!isScrubbing) togglePlay()
            }, 200)
        } else if (e.detail === 2) {
            // Double click: seek 10s left or right
            const rect = playerContainerRef.current?.getBoundingClientRect()
            if (!rect) return
            const clickX = e.clientX - rect.left
            if (clickX < rect.width * 0.4) {
                // Left 40% -> Rewind 10s
                seekTo(currentTime - 10)
                setRippleRewind(true)
                setTimeout(() => setRippleRewind(false), 600)
            } else if (clickX > rect.width * 0.6) {
                // Right 40% -> Fast Forward 10s
                seekTo(currentTime + 10)
                setRippleForward(true)
                setTimeout(() => setRippleForward(false), 600)
            } else {
                toggleFullscreen()
            }
        }
    }

    // Global Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore key events when typing in inputs
            if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return

            switch (e.key.toLowerCase()) {
                case ' ':
                case 'k':
                    e.preventDefault()
                    togglePlay()
                    break
                case 'f':
                    e.preventDefault()
                    toggleFullscreen()
                    break
                case 'm':
                    e.preventDefault()
                    toggleMute()
                    break
                case 't':
                    e.preventDefault()
                    setIsTheaterMode((prev) => !prev)
                    break
                case 'i':
                    e.preventDefault()
                    togglePiP()
                    break
                case 'j':
                case 'arrowleft':
                    e.preventDefault()
                    seekTo(currentTime - 5)
                    break
                case 'l':
                case 'arrowright':
                    e.preventDefault()
                    seekTo(currentTime + 5)
                    break
                case 'arrowup':
                    e.preventDefault()
                    handleVolumeChange(volume + 0.1)
                    break
                case 'arrowdown':
                    e.preventDefault()
                    handleVolumeChange(volume - 0.1)
                    break
                case '?':
                    e.preventDefault()
                    setShowShortcutsModal((prev) => !prev)
                    break
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [togglePlay, currentTime, volume])

    // Format time helpers
    const formatTime = (secs: number) => {
        if (isNaN(secs)) return '00:00'
        const h = Math.floor(secs / 3600)
        const m = Math.floor((secs % 3600) / 60)
        const s = Math.floor(secs % 60)
        const pad = (n: number) => n.toString().padStart(2, '0')

        if (h > 0) return `${h}:${pad(m)}:${pad(s)}`
        return `${pad(m)}:${pad(s)}`
    }

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault()
        if (!commentText.trim()) return

        const newComment = {
            id: Date.now().toString(),
            user: 'You',
            text: commentText.trim(),
            time: 'Just now'
        }

        setComments((prev) => [newComment, ...prev])
        setCommentText('')
    }

    return (
        <div className={`mx-auto p-4 space-y-6 transition-all ${isTheaterMode ? 'max-w-7xl' : 'max-w-4xl'}`}>
            {/* YouTube Player Wrapper */}
            <div
                ref={playerContainerRef}
                onMouseMove={resetControlsTimeout}
                onMouseLeave={() => isPlaying && setShowControls(false)}
                onClick={handleVideoContainerClick}
                className="relative bg-black rounded-2xl overflow-hidden shadow-2xl group select-none flex flex-col justify-between aspect-video border border-slate-800"
            >
                {/* HTML5 Video Element */}
                <video
                    ref={videoRef}
                    src={src}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onWaiting={() => setIsBuffering(true)}
                    onPlaying={() => setIsBuffering(false)}
                    className="w-full h-full object-contain cursor-pointer"
                    playsInline
                />

                {/* Buffering Spinner */}
                {isBuffering && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-xs pointer-events-none">
                        <div className="w-14 h-14 border-4 border-white/20 border-t-red-600 rounded-full animate-spin" />
                    </div>
                )}

                {/* Double-Click Rewind Ripple Animation */}
                {rippleRewind && (
                    <div className="absolute left-10 top-1/2 -translate-y-1/2 bg-white/20 text-white px-6 py-4 rounded-full flex items-center gap-2 animate-ping pointer-events-none">
                        <RotateCcw className="w-6 h-6" /> -10s
                    </div>
                )}

                {/* Double-Click Fast-Forward Ripple Animation */}
                {rippleForward && (
                    <div className="absolute right-10 top-1/2 -translate-y-1/2 bg-white/20 text-white px-6 py-4 rounded-full flex items-center gap-2 animate-ping pointer-events-none">
                        +10s <RotateCw className="w-6 h-6" />
                    </div>
                )}

                {/* Center Big Play/Pause Button when paused */}
                {!isPlaying && !isBuffering && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none transition-opacity">
                        <div className="w-20 h-20 bg-red-600/90 text-white rounded-full flex items-center justify-center shadow-2xl scale-100 hover:scale-110 transition-transform">
                            <Play className="w-9 h-9 fill-current ml-1" />
                        </div>
                    </div>
                )}

                {/* Top Video Header Bar (Overlay) */}
                <div
                    className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between transition-opacity duration-300 pointer-events-none no-click-toggle ${
                        showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
                    }`}
                >
                    <div className="flex items-center space-x-3 pointer-events-auto">
                        <img
                            src={channelAvatar}
                            alt={channelName}
                            className="w-9 h-9 rounded-full object-cover border border-white/20"
                        />
                        <div>
                            <h3 className="text-sm font-bold text-white line-clamp-1">{title}</h3>
                            <p className="text-xs text-slate-300 font-medium">{channelName}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowShortcutsModal(true)}
                        className="pointer-events-auto p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
                        title="Keyboard Shortcuts (?)"
                    >
                        <HelpCircle className="w-4 h-4" />
                    </button>
                </div>

                {/* Bottom Youtube Controls Overlay */}
                <div
                    className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 no-click-toggle ${
                        showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                >
                    {/* Interactive Progress Bar */}
                    <div
                        ref={progressBarRef}
                        onMouseMove={handleProgressBarMouseMove}
                        onMouseLeave={() => setHoverTime(null)}
                        onClick={handleProgressBarClick}
                        className="relative h-1.5 hover:h-2.5 bg-white/30 rounded-full cursor-pointer transition-all duration-200 mb-3 group/progress"
                    >
                        {/* Hover Time Tooltip */}
                        {hoverTime !== null && (
                            <div
                                style={{ left: `${hoverPosPercent}%` }}
                                className="absolute -top-8 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-mono px-2 py-0.5 rounded border border-slate-700 shadow pointer-events-none z-10"
                            >
                                {formatTime(hoverTime)}
                            </div>
                        )}

                        {/* Buffered Progress Bar */}
                        <div
                            style={{ width: `${(buffered / (duration || 1)) * 100}%` }}
                            className="absolute top-0 left-0 bottom-0 bg-white/40 rounded-full pointer-events-none"
                        />

                        {/* Played Progress Bar */}
                        <div
                            style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                            className="absolute top-0 left-0 bottom-0 bg-red-600 rounded-full pointer-events-none relative flex items-center justify-end"
                        >
                            {/* Scrubber Handle Dot */}
                            <div className="w-3.5 h-3.5 bg-red-600 border-2 border-white rounded-full absolute -right-1.5 opacity-0 group-hover/progress:opacity-100 transition-opacity shadow-md" />
                        </div>
                    </div>

                    {/* Controls Row */}
                    <div className="flex items-center justify-between text-white text-xs font-medium">
                        {/* Left Control Group: Play, Skip, Volume, Time */}
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={togglePlay}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                                title={isPlaying ? 'Pause (k)' : 'Play (k)'}
                            >
                                {isPlaying ? (
                                    <Pause className="w-5 h-5 fill-current" />
                                ) : (
                                    <Play className="w-5 h-5 fill-current ml-0.5" />
                                )}
                            </button>

                            <button
                                onClick={() => seekTo(currentTime - 5)}
                                className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-slate-300"
                                title="Rewind 5s (j)"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>

                            <button
                                onClick={() => seekTo(currentTime + 5)}
                                className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-slate-300"
                                title="Fast forward 5s (l)"
                            >
                                <RotateCw className="w-4 h-4" />
                            </button>

                            {/* Volume Control Group */}
                            <div className="flex items-center space-x-1 group/vol">
                                <button
                                    onClick={toggleMute}
                                    className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white"
                                    title={isMuted ? 'Unmute (m)' : 'Mute (m)'}
                                >
                                    {isMuted || volume === 0 ? (
                                        <VolumeX className="w-5 h-5 text-red-500" />
                                    ) : volume < 0.5 ? (
                                        <Volume1 className="w-5 h-5" />
                                    ) : (
                                        <Volume2 className="w-5 h-5" />
                                    )}
                                </button>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={isMuted ? 0 : volume}
                                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                                    className="w-0 group-hover/vol:w-16 transition-all duration-300 accent-red-600 h-1 bg-white/30 rounded-lg cursor-pointer"
                                />
                            </div>

                            {/* Time Counter */}
                            <span className="font-mono text-slate-300 text-xs pl-1">
                                {formatTime(currentTime)} / {formatTime(duration)}
                            </span>
                        </div>

                        {/* Right Control Group: Settings, PiP, Theater, Fullscreen */}
                        <div className="flex items-center space-x-2 relative">
                            {/* Playback Speed Settings Menu */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                                    className={`p-2 rounded-full transition-colors ${
                                        showSettingsMenu ? 'bg-white/30 text-white' : 'hover:bg-white/20 text-slate-300'
                                    }`}
                                    title="Settings & Speed"
                                >
                                    <Settings className="w-5 h-5" />
                                </button>

                                {showSettingsMenu && (
                                    <div className="absolute right-0 bottom-10 w-44 bg-slate-900/95 border border-slate-700 rounded-xl p-2 shadow-2xl text-xs space-y-1 z-30 backdrop-blur-md">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 border-b border-slate-800">
                                            Playback Speed
                                        </p>
                                        {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speed) => (
                                            <button
                                                key={speed}
                                                onClick={() => handleSpeedChange(speed)}
                                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                                                    playbackRate === speed
                                                        ? 'bg-red-600 text-white'
                                                        : 'text-slate-300 hover:bg-slate-800'
                                                }`}
                                            >
                                                <span>{speed === 1.0 ? 'Normal' : `${speed}x`}</span>
                                                {playbackRate === speed && <Check className="w-3.5 h-3.5" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={togglePiP}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors text-slate-300"
                                title="Picture-in-Picture (i)"
                            >
                                <PictureInPicture2 className="w-5 h-5" />
                            </button>

                            <button
                                onClick={() => setIsTheaterMode(!isTheaterMode)}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors text-slate-300"
                                title="Theater Mode (t)"
                            >
                                <Tv className="w-5 h-5" />
                            </button>

                            <button
                                onClick={toggleFullscreen}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                                title="Fullscreen (f)"
                            >
                                {isFullscreen ? (
                                    <Minimize className="w-5 h-5" />
                                ) : (
                                    <Maximize className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Video Details & YouTube Channel Metadata Panel */}
            <div className="space-y-4">
                {/* Title */}
                <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                    {title}
                </h1>

                {/* Channel Bar & Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                    {/* Channel Profile */}
                    <div className="flex items-center space-x-3">
                        <img
                            src={channelAvatar}
                            alt={channelName}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                {channelName}
                                <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-bold">
                                    ✓
                                </span>
                            </h4>
                            <p className="text-xs text-slate-500">{subscribersCount} subscribers</p>
                        </div>

                        <button
                            onClick={() => setIsSubscribed(!isSubscribed)}
                            className={`ml-4 px-4 py-2 text-xs font-bold rounded-full transition-all ${
                                isSubscribed
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                                    : 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20'
                            }`}
                        >
                            {isSubscribed ? 'Subscribed ✓' : 'Subscribe'}
                        </button>
                    </div>

                    {/* Interactive Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                        {/* Like / Dislike pill */}
                        <div className="flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
                            <button
                                onClick={() => {
                                    setIsLiked(!isLiked)
                                    setLikes((prev) => (isLiked ? prev - 1 : prev + 1))
                                }}
                                className={`flex items-center gap-1.5 px-3 py-2 font-semibold transition-colors ${
                                    isLiked ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                            >
                                <ThumbsUp className="w-4 h-4" /> {likes}
                            </button>
                            <div className="w-[1px] h-4 bg-slate-300 dark:bg-slate-700" />
                            <button className="px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                <ThumbsDown className="w-4 h-4" />
                            </button>
                        </div>

                        <button
                            onClick={() => alert(`Share URL: ${window.location.href}`)}
                            className="flex items-center gap-1.5 px-3 py-2 font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full transition-colors"
                        >
                            <Share2 className="w-4 h-4" /> Share
                        </button>

                        <a
                            href={src}
                            download
                            className="flex items-center gap-1.5 px-3 py-2 font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full transition-colors"
                        >
                            <Download className="w-4 h-4" /> Download
                        </a>
                    </div>
                </div>

                {/* Collapsible Description Box */}
                <div className="bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-2">
                    <div className="flex items-center gap-3 font-semibold text-slate-800 dark:text-slate-200">
                        <span>{viewsCount}</span>
                        <span>•</span>
                        <span>{uploadDate}</span>
                    </div>

                    <p className={`text-slate-600 dark:text-slate-300 leading-relaxed ${showFullDescription ? '' : 'line-clamp-2'}`}>
                        Custom Next.js HTML5 Video Player implementation featuring custom controls, smooth scrubbing progress bar, buffering indicators, keyboard shortcuts, picture-in-picture, theater mode, and speed settings.
                        Source video streaming directly from local static path: <code className="bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-600 dark:text-blue-400 font-mono">{src}</code>.
                    </p>

                    <button
                        onClick={() => setShowFullDescription(!showFullDescription)}
                        className="font-bold text-slate-800 dark:text-slate-200 hover:underline pt-1"
                    >
                        {showFullDescription ? 'Show less' : '...more'}
                    </button>
                </div>

                {/* Comments Section */}
                <div className="space-y-4 pt-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-blue-500" />
                        {comments.length} Comments
                    </h3>

                    {/* Add Comment Input */}
                    <form onSubmit={handleAddComment} className="flex items-center gap-3">
                        <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="flex-1 px-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none text-slate-800 dark:text-slate-100"
                        />
                        <button
                            type="submit"
                            disabled={!commentText.trim()}
                            className="px-4 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl transition-colors flex items-center gap-1"
                        >
                            <Send className="w-3.5 h-3.5" /> Comment
                        </button>
                    </form>

                    {/* Comments List */}
                    <div className="space-y-3 pt-2">
                        {comments.map((c) => (
                            <div key={c.id} className="flex items-start space-x-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                                    {c.user[0]}
                                </div>
                                <div className="space-y-1 text-xs">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-bold text-slate-900 dark:text-white">{c.user}</span>
                                        <span className="text-slate-400 text-[10px]">{c.time}</span>
                                    </div>
                                    <p className="text-slate-600 dark:text-slate-300">{c.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Keyboard Shortcuts Modal */}
            {showShortcutsModal && (
                <div
                    onClick={() => setShowShortcutsModal(false)}
                    className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
                    >
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <h3 className="text-base font-bold flex items-center gap-2">
                                <HelpCircle className="w-5 h-5 text-red-500" /> Keyboard Shortcuts
                            </h3>
                            <button
                                onClick={() => setShowShortcutsModal(false)}
                                className="text-slate-400 hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Play / Pause</span>
                                <span className="text-red-400 font-bold">Space / K</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Fullscreen</span>
                                <span className="text-red-400 font-bold">F</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Mute Audio</span>
                                <span className="text-red-400 font-bold">M</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Theater Mode</span>
                                <span className="text-red-400 font-bold">T</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Picture-in-Picture</span>
                                <span className="text-red-400 font-bold">I</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Seek ±5s</span>
                                <span className="text-red-400 font-bold">Left / Right</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Volume ±10%</span>
                                <span className="text-red-400 font-bold">Up / Down</span>
                            </div>
                            <div className="p-2 bg-slate-800/80 rounded-lg flex justify-between">
                                <span>Seek ±10s</span>
                                <span className="text-red-400 font-bold">J / L</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default VideoPlayer
