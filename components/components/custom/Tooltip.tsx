"use client"
import React, { useState, useRef, useEffect, useCallback, ReactElement } from "react";

interface TooltipProps {
  text: string;
  children: React.ReactElement;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [placement, setPlacement] = useState<"top" | "bottom">("top");
  const [arrowOffset, setArrowOffset] = useState("50%");

  const targetRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    if (!targetRef.current || !tooltipRef.current) return;

    const targetRect = targetRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const gap = 8;
    const screenPadding = 12;

    // 1. Vertical Flipping Calculation (Viewport-relative)
    const fitsOnTop = targetRect.top - tooltipRect.height - gap > 0;
    let topPosition = 0;

    if (fitsOnTop) {
      setPlacement("top");
      topPosition = targetRect.top - tooltipRect.height - gap;
    } else {
      setPlacement("bottom");
      topPosition = targetRect.bottom + gap;
    }

    // Clamp vertical position within viewport bounds
    topPosition = Math.max(screenPadding, Math.min(topPosition, viewportHeight - tooltipRect.height - screenPadding));

    // 2. Horizontal Boundary Clamping (Viewport-relative)
    const idealLeft = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);
    const minLeft = screenPadding;
    const maxLeft = viewportWidth - tooltipRect.width - screenPadding;
    const clampedLeft = Math.max(minLeft, Math.min(idealLeft, maxLeft));

    // 3. Arrow Alignment Correction
    const deltaX = idealLeft - clampedLeft;
    const arrowCenterPercentage = 50 + (deltaX / (tooltipRect.width || 1)) * 100;
    setArrowOffset(`${Math.max(10, Math.min(arrowCenterPercentage, 90))}%`);

    setCoords({ top: topPosition, left: clampedLeft });
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Immediately calculate position when visible
    updatePosition();
    const animationFrame = requestAnimationFrame(updatePosition);

    window.addEventListener("resize", updatePosition, { passive: true });
    window.addEventListener("scroll", updatePosition, { passive: true });

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, [isVisible, updatePosition]);

  const handleMouseEnter = () => {
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  return (
    <>
      {React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ref: targetRef,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
        onFocus: handleMouseEnter,
        onBlur: handleMouseLeave,
      })}

      <div
        ref={tooltipRef}
        role="tooltip"
        aria-hidden={!isVisible}
        style={{
          position: "fixed",
          top: `${coords.top}px`,
          left: `${coords.left}px`,
        }}
        className={`
          pointer-events-none z-50 rounded bg-neutral-800 px-3 py-1.5 
          text-xs font-medium text-white shadow-md transition-opacity duration-150
          ${isVisible ? "visible opacity-100" : "invisible opacity-0"}
        `}
      >
        {text}

        {/* Dynamic Arrow Indicator */}
        <div
          style={{ left: arrowOffset }}
          className={`
            absolute h-0 w-0 -translate-x-1/2 border-x-4 border-x-transparent
            ${placement === "top"
              ? "bottom-[-4px] border-t-4 border-t-neutral-800"
              : "top-[-4px] border-b-4 border-b-neutral-800"
            }
          `}
        />
      </div>
    </>
  );
};
