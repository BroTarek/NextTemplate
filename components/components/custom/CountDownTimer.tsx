'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
    Play,
    Pause,
    RotateCcw,
    Clock,
    Bell,
    BellOff,
    Plus,
    Minus,
    Flag,
    Sparkles,
    CheckCircle2
} from 'lucide-react'

export const CountDownTimer = () => {
    // Timer state in total seconds
    const [initialTime, setInitialTime] = useState<number>(25 * 60) // 25 min default
    const [timeLeft, setTimeLeft] = useState<number>(25 * 60)
    const [isRunning, setIsRunning] = useState<boolean>(false)
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true)
    const [laps, setLaps] = useState<string[]>([])
    const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown')

    const timerRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (mode === 'stopwatch') {
                        return prev + 1
                    }

                    if (prev <= 1) {
                        clearInterval(timerRef.current!)
                        setIsRunning(false)
                        return 0
                    }
                    return prev - 1
                })
            }, 1000)
        } else if (timerRef.current) {
            clearInterval(timerRef.current)
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [isRunning, mode])

    const startTimer = () => setIsRunning(true)
    const pauseTimer = () => setIsRunning(false)

    const resetTimer = () => {
        setIsRunning(false)
        setTimeLeft(mode === 'countdown' ? initialTime : 0)
        setLaps([])
    }

    const setPreset = (minutes: number) => {
        setIsRunning(false)
        setMode('countdown')
        const totalSecs = minutes * 60
        setInitialTime(totalSecs)
        setTimeLeft(totalSecs)
    }

    const addLap = () => {
        const formatted = formatTime(timeLeft)
        setLaps((prev) => [formatted, ...prev])
    }

    const formatTime = (totalSeconds: number) => {
        const hrs = Math.floor(totalSeconds / 3600)
        const mins = Math.floor((totalSeconds % 3600) / 60)
        const secs = totalSeconds % 60

        const pad = (n: number) => n.toString().padStart(2, '0')

        if (hrs > 0) {
            return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
        }
        return `${pad(mins)}:${pad(secs)}`
    }

    // Circular SVG Progress calculation
    const progressPercent =
        mode === 'countdown' && initialTime > 0
            ? (timeLeft / initialTime) * 100
            : 100

    const strokeDashoffset = 283 - (283 * progressPercent) / 100

    return (
        <div className="max-w-xl mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                        <Clock className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                            Countdown & Pomodoro Timer
                        </h2>
                        <p className="text-xs text-slate-500">
                            High precision timer with presets, stopwatch mode, and circular progress.
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`p-2 rounded-xl border transition-colors ${
                        soundEnabled
                            ? 'bg-blue-50 dark:bg-blue-950 text-blue-600 border-blue-200 dark:border-blue-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                    title={soundEnabled ? 'Mute Alert' : 'Enable Alert'}
                >
                    {soundEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex items-center justify-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl max-w-xs mx-auto">
                <button
                    onClick={() => {
                        setMode('countdown')
                        setIsRunning(false)
                        setTimeLeft(initialTime)
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        mode === 'countdown'
                            ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                >
                    Countdown
                </button>
                <button
                    onClick={() => {
                        setMode('stopwatch')
                        setIsRunning(false)
                        setTimeLeft(0)
                    }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        mode === 'stopwatch'
                            ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                >
                    Stopwatch
                </button>
            </div>

            {/* Main Timer Dial & Digital Clock Display */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
                {/* SVG Progress Circle */}
                <div className="relative w-64 h-64 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        {/* Background Ring */}
                        <circle
                            cx="50"
                            cy="50"
                            r="45"
                            className="stroke-slate-100 dark:stroke-slate-800 fill-none"
                            strokeWidth="6"
                        />
                        {/* Progress Ring */}
                        <circle
                            cx="50"
                            cy="50"
                            r="45"
                            className={`fill-none transition-all duration-1000 ease-linear ${
                                timeLeft === 0 && mode === 'countdown'
                                    ? 'stroke-emerald-500'
                                    : 'stroke-blue-600 dark:stroke-blue-500'
                            }`}
                            strokeWidth="6"
                            strokeDasharray="283"
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Clock Text inside SVG */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-5xl font-mono font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {formatTime(timeLeft)}
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 mt-2">
                            {mode === 'countdown' ? (timeLeft === 0 ? 'COMPLETED!' : 'REMAINING') : 'STOPWATCH'}
                        </span>
                    </div>
                </div>

                {/* Preset Options (Only for Countdown mode) */}
                {mode === 'countdown' && (
                    <div className="flex items-center gap-2 mt-6 flex-wrap justify-center">
                        <button
                            onClick={() => setPreset(1)}
                            className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
                        >
                            1m Quick
                        </button>
                        <button
                            onClick={() => setPreset(5)}
                            className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
                        >
                            5m Break
                        </button>
                        <button
                            onClick={() => setPreset(25)}
                            className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
                        >
                            25m Focus
                        </button>
                        <button
                            onClick={() => setPreset(60)}
                            className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
                        >
                            60m Deep
                        </button>
                    </div>
                )}

                {/* Control Action Buttons */}
                <div className="flex items-center gap-4 mt-8">
                    <button
                        onClick={resetTimer}
                        className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-xs"
                        title="Reset Timer"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </button>

                    {isRunning ? (
                        <button
                            onClick={pauseTimer}
                            className="px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all scale-[1.02]"
                        >
                            <Pause className="w-5 h-5" /> Pause
                        </button>
                    ) : (
                        <button
                            onClick={startTimer}
                            className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all scale-[1.02]"
                        >
                            <Play className="w-5 h-5 fill-current" /> Start
                        </button>
                    )}

                    {mode === 'stopwatch' && isRunning && (
                        <button
                            onClick={addLap}
                            className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-xs"
                            title="Split Lap"
                        >
                            <Flag className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Lap Records (If any) */}
            {laps.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5 text-blue-500" /> Recorded Laps ({laps.length})
                    </h4>
                    <div className="max-h-36 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                        {laps.map((lapTime, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between text-xs py-1.5 px-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 font-mono"
                            >
                                <span className="text-slate-400">Lap #{laps.length - idx}</span>
                                <span className="font-bold text-slate-800 dark:text-slate-100">{lapTime}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default CountDownTimer