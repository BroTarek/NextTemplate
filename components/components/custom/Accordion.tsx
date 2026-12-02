'use client'

import React, { useState } from 'react'

export interface AccordionItem {
    id: number
    title: string
    content: string
    isVisible: boolean
}

const INITIAL_ACCORDION_ITEMS: AccordionItem[] = Array.from({ length: 5 }, (_, index) => ({
    id: index,
    content: `content number ${index + 1}`,
    title: `title-${index + 1}`,
    isVisible: false
}))

const Accordion = () => {
    const [accordionObjects, setAccordionObjects] = useState<AccordionItem[]>(INITIAL_ACCORDION_ITEMS)

    const toggleAccordion = (id: number) => {
        setAccordionObjects((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, isVisible: !item.isVisible } : item
            )
        )
    }

    return (
        <div className="flex flex-col gap-2 w-full max-w-md">
            {accordionObjects.map((accordion) => (
                <div key={accordion.id} className="border border-gray-200 rounded p-3">
                    <button
                        type="button"
                        onClick={() => toggleAccordion(accordion.id)}
                        aria-expanded={accordion.isVisible}
                        className="w-full text-start font-bold text-lg cursor-pointer flex justify-between items-center"
                    >
                        <span>{accordion.title}</span>
                        <span>{accordion.isVisible ? '−' : '+'}</span>
                    </button>
                    {accordion.isVisible && (
                        <p className="mt-2 text-gray-600">{accordion.content}</p>
                    )}
                </div>
            ))}
        </div>
    )
}

export default Accordion