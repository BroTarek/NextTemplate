'use client'

import React, { useState, useEffect } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Heart, Repeat, Shuffle } from 'lucide-react'

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [progress, setProgress] = useState(35)
  const [volume, setVolume] = useState(80)
  const [isMuted, setIsMuted] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying])

  const formatTime = (percent: number) => {
    const totalSeconds = 214 // 3:34 track length
    const currentSeconds = Math.floor((percent / 100) * totalSeconds)
    const mins = Math.floor(currentSeconds / 60)
    const secs = currentSeconds % 60
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  return (
    <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
      {/* Cover & Title */}
      <div className="relative aspect-square w-full rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 overflow-hidden flex flex-col justify-end p-4 shadow-lg group">
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
        
        {/* Equalizer Bars */}
        <div className="absolute top-4 right-4 flex items-end gap-1 h-6">
          {[40, 70, 30, 90, 50].map((h, i) => (
            <div
              key={i}
              className={`w-1 bg-white/80 rounded-full transition-all duration-300 ${
                isPlaying ? 'animate-pulse' : 'h-1'
              }`}
              style={{ height: isPlaying ? `${h}%` : '4px' }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-md">
            Now Playing
          </span>
          <h3 className="text-lg font-bold text-white mt-1">Midnight Resonance</h3>
          <p className="text-xs text-white/80 font-medium">Synthetic Horizon</p>
        </div>
      </div>

      {/* Scrub Bar */}
      <div className="space-y-1.5">
        <div className="relative w-full h-1.5 bg-slate-800 rounded-full overflow-hidden cursor-pointer">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-medium text-slate-400">
          <span>{formatTime(progress)}</span>
          <span>3:34</span>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => setIsLiked(!isLiked)}
          className={`p-2 rounded-full transition-colors ${
            isLiked ? 'text-pink-500' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-500' : ''}`} />
        </button>

        <div className="flex items-center gap-3">
          <button className="p-2 text-slate-400 hover:text-white transition-colors">
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-transform active:scale-95"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
          </button>

          <button className="p-2 text-slate-400 hover:text-white transition-colors">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 text-slate-400 hover:text-white transition-colors"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>
    </div>
  )
}

export default MusicPlayer
