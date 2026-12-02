'use client';

import { useEffect, useRef } from 'react';
import { useNotificationStore } from '../real_time/useNotificationStore';
import { announce } from './a11y/LiveAnnouncer';

/**
 * Accessibility changes:
 *  - each new notification is announced politely to screen readers
 *    (it arrives over SSE without any focus change, so it was silent before);
 *  - the list is a labelled region with a proper <ul>/<li> structure;
 *  - the unread badge has a text alternative instead of a bare number;
 *  - decorative emoji are hidden from assistive technology.
 */
export default function Notifications() {
    const notifications = useNotificationStore();
    const announcedCount = useRef(0);

    useEffect(() => {
        const fresh = notifications.slice(announcedCount.current);
        announcedCount.current = notifications.length;
        // Announce only the latest to avoid a flood after reconnecting.
        const latest = fresh.at(-1);
        if (latest && latest.type !== 'system') announce(latest.text);
    }, [notifications]);

    return (
        <section
            aria-labelledby="notifications-heading"
            className="flex flex-col h-[500px] border border-neutral-800 rounded-xl overflow-hidden bg-black shadow-2xl"
        >
            <div className="bg-neutral-900 p-4 border-b border-neutral-800 flex justify-between items-center">
                <h2 id="notifications-heading" className="text-xl font-bold text-white tracking-tight">Live Notifications</h2>
                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                    {notifications.length}
                    <span className="sr-only"> notifications</span>
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-neutral-950" tabIndex={0} aria-label="Notification list">
                {notifications.length === 0 ? (
                    <p className="text-neutral-500 text-center italic mt-10">No new notifications...</p>
                ) : (
                    <ul className="space-y-3">
                        {[...notifications].reverse().map((notif, idx) => (
                            <li key={notif.id || idx} className="bg-neutral-900 border border-neutral-800 rounded-lg p-3 shadow-sm flex items-start gap-3">
                                <span className="mt-0.5" aria-hidden="true">
                                    {notif.type === 'system' ? '⚙️' : '🔔'}
                                </span>
                                <div>
                                    <p className="text-white text-sm font-medium">{notif.text}</p>
                                    <p className="text-xs text-neutral-400 mt-1">Just now</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
