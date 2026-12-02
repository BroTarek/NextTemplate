'use client'

import React, { useState, useMemo } from 'react'
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Plus,
    Clock,
    Tag,
    Trash2,
    X,
    MapPin,
    Check
} from 'lucide-react'

interface CalendarEvent {
    id: string
    dateStr: string // YYYY-MM-DD
    title: string
    time: string
    category: 'work' | 'personal' | 'meeting' | 'urgent'
}

const categoryColors = {
    work: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    personal: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    meeting: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    urgent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
}

export const Calender = () => {
    const today = useMemo(() => new Date(), [])
    const [currentDate, setCurrentDate] = useState<Date>(new Date())
    const [selectedDateStr, setSelectedDateStr] = useState<string>(
        today.toISOString().split('T')[0]
    )
    const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month')

    // Initial pre-populated events
    const [events, setEvents] = useState<CalendarEvent[]>([
        {
            id: '1',
            dateStr: today.toISOString().split('T')[0],
            title: 'Design Review & Sprint Planning',
            time: '10:00 AM',
            category: 'work'
        },
        {
            id: '2',
            dateStr: today.toISOString().split('T')[0],
            title: 'Team Sync & Standup',
            time: '02:30 PM',
            category: 'meeting'
        },
        {
            id: '3',
            dateStr: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2)
                .toISOString()
                .split('T')[0],
            title: 'Production Build Release',
            time: '09:00 AM',
            category: 'urgent'
        },
        {
            id: '4',
            dateStr: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5)
                .toISOString()
                .split('T')[0],
            title: 'Doctor Appointment',
            time: '04:00 PM',
            category: 'personal'
        }
    ])

    // Event creation state
    const [showAddModal, setShowAddModal] = useState<boolean>(false)
    const [newEventTitle, setNewEventTitle] = useState<string>('')
    const [newEventTime, setNewEventTime] = useState<string>('09:00 AM')
    const [newEventCategory, setNewEventCategory] = useState<CalendarEvent['category']>('work')

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ]

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    // Calculate calendar grid days
    const calendarGrid = useMemo(() => {
        const firstDayOfMonth = new Date(year, month, 1).getDay()
        const daysInMonth = new Date(year, month + 1, 0).getDate()
        const daysInPrevMonth = new Date(year, month, 0).getDate()

        const cells = []

        // Previous month padding days
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            const date = new Date(year, month - 1, daysInPrevMonth - i)
            cells.push({
                date,
                dateStr: date.toISOString().split('T')[0],
                isCurrentMonth: false,
                isToday: false
            })
        }

        // Current month days
        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d)
            const dateStr = date.toISOString().split('T')[0]
            const isToday =
                date.getDate() === today.getDate() &&
                date.getMonth() === today.getMonth() &&
                date.getFullYear() === today.getFullYear()

            cells.push({
                date,
                dateStr,
                isCurrentMonth: true,
                isToday
            })
        }

        // Next month padding days to complete 35 or 42 cells grid
        const remainingCells = (7 - (cells.length % 7)) % 7
        for (let i = 1; i <= remainingCells; i++) {
            const date = new Date(year, month + 1, i)
            cells.push({
                date,
                dateStr: date.toISOString().split('T')[0],
                isCurrentMonth: false,
                isToday: false
            })
        }

        return cells
    }, [year, month, today])

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1))
    }

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1))
    }

    const handleToday = () => {
        setCurrentDate(new Date())
        setSelectedDateStr(today.toISOString().split('T')[0])
    }

    const handleAddEvent = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newEventTitle.trim()) return

        const newEv: CalendarEvent = {
            id: Math.random().toString(36).substring(2, 9),
            dateStr: selectedDateStr,
            title: newEventTitle.trim(),
            time: newEventTime,
            category: newEventCategory
        }

        setEvents((prev) => [...prev, newEv])
        setNewEventTitle('')
        setShowAddModal(false)
    }

    const removeEvent = (id: string) => {
        setEvents((prev) => prev.filter((ev) => ev.id !== id))
    }

    const selectedDateEvents = useMemo(() => {
        return events.filter((ev) => ev.dateStr === selectedDateStr)
    }, [events, selectedDateStr])

    return (
        <div className="max-w-5xl mx-auto p-6 space-y-6">
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                        <CalendarIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            {monthNames[month]} {year}
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                            Manage schedules, appointments, and team events with ease.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleToday}
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        Today
                    </button>

                    <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                        <button
                            onClick={handlePrevMonth}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleNextMonth}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add Event
                    </button>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Calendar Month Grid */}
                <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-2">
                    {/* Days of Week Header */}
                    <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 py-2 border-b border-slate-100 dark:border-slate-800">
                        {daysOfWeek.map((day) => (
                            <span key={day}>{day}</span>
                        ))}
                    </div>

                    {/* Grid Days */}
                    <div className="grid grid-cols-7 gap-1">
                        {calendarGrid.map((cell, idx) => {
                            const dayEvents = events.filter((ev) => ev.dateStr === cell.dateStr)
                            const isSelected = selectedDateStr === cell.dateStr

                            return (
                                <div
                                    key={idx}
                                    onClick={() => setSelectedDateStr(cell.dateStr)}
                                    className={`min-h-[72px] p-1.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                                        isSelected
                                            ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 shadow-sm'
                                            : cell.isCurrentMonth
                                            ? 'bg-slate-50/40 dark:bg-slate-900/60 border-slate-100 dark:border-slate-800/60 hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
                                            : 'bg-slate-100/30 dark:bg-slate-950/30 border-transparent opacity-40'
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span
                                            className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                                                cell.isToday
                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                    : cell.isCurrentMonth
                                                    ? 'text-slate-700 dark:text-slate-200'
                                                    : 'text-slate-400'
                                            }`}
                                        >
                                            {cell.date.getDate()}
                                        </span>

                                        {dayEvents.length > 0 && (
                                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                                        )}
                                    </div>

                                    {/* Event preview badges */}
                                    <div className="space-y-1">
                                        {dayEvents.slice(0, 2).map((ev) => (
                                            <div
                                                key={ev.id}
                                                className="text-[9px] font-semibold px-1 py-0.5 rounded truncate bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300"
                                            >
                                                {ev.title}
                                            </div>
                                        ))}
                                        {dayEvents.length > 2 && (
                                            <span className="text-[9px] font-mono text-slate-400">
                                                +{dayEvents.length - 2} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Day Details Sidebar */}
                <div className="md:col-span-1 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                    <div>
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                    Selected Date
                                </span>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                                    {selectedDateStr}
                                </h3>
                            </div>
                            <span className="px-2 py-0.5 text-xs font-semibold bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                                {selectedDateEvents.length} Events
                            </span>
                        </div>

                        {/* Events List */}
                        {selectedDateEvents.length === 0 ? (
                            <div className="text-center py-10">
                                <CalendarIcon className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    No events scheduled for this day
                                </p>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="mt-3 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                                >
                                    + Add Event
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pe-1 custom-scrollbar">
                                {selectedDateEvents.map((ev) => (
                                    <div
                                        key={ev.id}
                                        className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-xs"
                                    >
                                        <div className="flex items-start justify-between">
                                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                                                {ev.title}
                                            </h4>
                                            <button
                                                onClick={() => removeEvent(ev.id)}
                                                className="text-slate-400 hover:text-rose-500 p-1"
                                                title="Delete event"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3 text-slate-400" /> {ev.time}
                                            </span>
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                    categoryColors[ev.category]
                                                }`}
                                            >
                                                {ev.category}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Add Event Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                Add Event for {selectedDateStr}
                            </h3>
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddEvent} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Event Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Quarterly Strategy Sync"
                                    value={newEventTitle}
                                    onChange={(e) => setNewEventTitle(e.target.value)}
                                    className="w-full mt-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 dark:text-slate-100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Time
                                    </label>
                                    <input
                                        type="text"
                                        value={newEventTime}
                                        onChange={(e) => setNewEventTime(e.target.value)}
                                        className="w-full mt-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 dark:text-slate-100"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        Category
                                    </label>
                                    <select
                                        value={newEventCategory}
                                        onChange={(e) =>
                                            setNewEventCategory(
                                                e.target.value as CalendarEvent['category']
                                            )
                                        }
                                        className="w-full mt-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 dark:text-slate-100"
                                    >
                                        <option value="work">Work</option>
                                        <option value="meeting">Meeting</option>
                                        <option value="personal">Personal</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                >
                                    Save Event
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Calender