'use client'

import { useRef, useState, useCallback, useMemo } from 'react'

interface TypingTestState {
    text: string
    errors: number
    startTime: number | null
    endTime: number | null
    timer: NodeJS.Timeout | null
}

export const TypingSpeed = () => {
    const [state, setState] = useState<TypingTestState>({
        text: "",
        errors: 0,
        startTime: null,
        endTime: null,
        timer: null
    })

    const textRef = useRef<HTMLInputElement | null>(null)
    const startTimeRef = useRef<number | null>(null)
    const endTimeRef = useRef<number | null>(null)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    const textToType = useMemo(() => {
        return Array.from({ length: 10 }, (_, i) => `This is line ${i + 1}.`).join(' ')
    }, [])

    const startTimer = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current)

        timerRef.current = setInterval(() => {
            setState((prev) => ({ ...prev, timer: timerRef.current }))
        }, 100)

        startTimeRef.current = Date.now()
    }, [])

    const endTimer = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current)
        endTimeRef.current = Date.now()

        setState((prev) => ({ ...prev, timer: null, endTime: Date.now() }))
    }, [])

    const handleChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const inputText = event.target.value

            if (startTimeRef.current === null) startTimer()

            let errors = 0
            for (let i = 0; i < inputText.length; i++) {
                if (inputText[i] !== textToType[i]) errors++
            }

            setState((prev) => ({
                ...prev,
                text: inputText,
                errors,
                startTime: prev.startTime ?? Date.now()
            }))

            if (inputText === textToType) endTimer()
        },
        [textToType, startTimer, endTimer]
    )

    const wpm = useMemo(() => {
        if (!state.startTime || !state.endTime) return 0
        const seconds = (state.endTime - state.startTime) / 1000
        return Math.max(0, Math.floor((textToType.length / 5) / (seconds / 60)))
    }, [state.startTime, state.endTime, textToType])

    const reset = useCallback(() => {
        endTimer()
        setState({
            text: "",
            errors: 0,
            startTime: null,
            endTime: null,
            timer: null
        })
        if (textRef.current) textRef.current.focus()
    }, [endTimer])

    return (
        <div className="max-w-2xl mx-auto p-8 space-y-8">
            <div>
                <h1 className="text-4xl font-bold">Typing Speed Test</h1>
                <p className="text-gray-600 mt-2">
                    Test your typing speed and accuracy
                </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
                <div className="mb-4 space-y-4">
                    <div>
                        <label className="text-sm font-semibold text-gray-500">
                            Type this text:
                        </label>
                        <p className="text-gray-700 mt-2 whitespace-pre-wrap">
                            {textToType}
                        </p>
                    </div>

                    <input
                        ref={textRef}
                        type="text"
                        value={state.text}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder="Start typing here..."
                        autoFocus
                        disabled={!!state.endTime}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">Speed</p>
                        <p className="text-3xl font-bold text-gray-900">
                            {wpm}
                        </p>
                        <p className="text-sm text-gray-600">WPM</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm font-medium text-gray-500">Accuracy</p>
                        <p className="text-3xl font-bold text-gray-900">
                            {state.endTime
                                ? Math.max(0, Math.floor(((textToType.length - state.errors) / textToType.length) * 100))
                                : 100}
                            %
                        </p>
                        <p className="text-sm text-gray-600">Correct characters</p>
                    </div>
                </div>

                {state.endTime && (
                    <div className="mt-6 flex gap-3">
                        <button
                            onClick={reset}
                            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                        >
                            Start New Test
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default TypingSpeed