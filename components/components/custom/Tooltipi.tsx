import React, { ReactNode } from "react";
type TooltipProps = {
  children: ReactNode;
  text: string;
};
export const Tooltipi = ({ children, text }: TooltipProps) => {
  return (
    <div className="group relative inline-block">
      {/* Trigger */}
      {children}

      {/* Tooltip Bubble */}
      <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 scale-95 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
        <div className="relative rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white shadow-lime-800 whitespace-nowrap">
          {text}
          {/* Arrow */}
          <div className="absolute top-full left-1/2 h-1.5 w-3 -translate-x-1/2 overflow-hidden">
            <div className="h-1.5 w-1.5 origin-top-left rotate-45 bg-neutral-900"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
