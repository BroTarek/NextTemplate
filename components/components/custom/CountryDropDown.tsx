"use client"; // Next.js client component directive required for interactive state (useState, useRef, useEffect)

import React, { useState, useRef, useEffect } from "react"; // Importing React hooks for state management, DOM reference, and side effects
import { ChevronDown, Search, Check, X } from "lucide-react"; // Importing clean icons for dropdown arrow, search field, checkmark, and clear search button

// do not forget to use tabIndex -> tabIndex={0} is applied to interactive elements for full keyboard navigation support

type countryCode = `+${string}`;
type status = "assigned" | "notAssigned";

type CountryProps = {
  alpha2: string;
  alpha3: string;
  countryCallingCodes: countryCode[];
  currencies: string[];
  emoji: string;
  ioc: string;
  languages: string[];
  name: string;
  status: status;
};

type CountryDropDownProps = {
  countries: CountryProps[];
  value?: CountryProps | null; // Optional controlled selected country value from parent component
  onSelect?: (country: CountryProps) => void; // Optional callback function fired when a country is selected
  placeholder?: string; // Optional custom placeholder text when no country is selected
  label?: string; // Optional custom label text (defaults to "Your Nationality")
  className?: string; // Optional extra container CSS classes for custom layout styling
};

const CountryDropDown = ({
  countries,
  value,
  onSelect,
  placeholder = "Select Country", // Default text displayed when no country is chosen
  label = "Your Nationality", // Default field label text
  className = "", // Default empty string for optional custom container styles
}: CountryDropDownProps) => {
  // State 1: Controls whether the dropdown popover menu is open or closed
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // State 2: Stores the currently selected country object
  const [selectedCountry, setSelectedCountry] = useState<CountryProps | null>(
    value ?? null
  );

  // State 3: Stores search input text for filtering countries dynamically
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Ref: Points to the outermost wrapper div to detect clicks outside the component
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ref: Points to the search input element for auto-focusing when dropdown opens
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync internal selected country state if external 'value' prop changes
  useEffect(() => {
    if (value !== undefined) {
      setSelectedCountry(value);
    }
  }, [value]);

  // Effect: Auto-focus search input whenever the dropdown menu opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus(); // Focuses input for instant typing without extra clicks
    }
  }, [isOpen]);

  // Effect: Attach click event listener to window to automatically close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if click target is outside the dropdownRef container element
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false); // Close dropdown menu when clicking outside
      }
    };

    document.addEventListener("mousedown", handleClickOutside); // Register document click listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside); // Clean up listener on unmount
    };
  }, []);

  // Filter countries list by matching name, country calling code, alpha2, or alpha3 codes
  const filteredCountries = countries.filter((country) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true; // Show all countries if search query is empty

    return (
      country.name.toLowerCase().includes(query) || // Match country name (e.g. "Germany")
      country.alpha2.toLowerCase().includes(query) || // Match 2-letter ISO code (e.g. "DE")
      country.alpha3.toLowerCase().includes(query) || // Match 3-letter ISO code (e.g. "DEU")
      country.countryCallingCodes.some((code) => code.includes(query)) // Match phone code (e.g. "+49")
    );
  });

  // Handler: Handle country selection action
  const handleSelect = (country: CountryProps) => {
    setSelectedCountry(country); // Update internal selection state
    if (onSelect) onSelect(country); // Notify parent component via callback if provided
    setIsOpen(false); // Close dropdown menu upon selection
    setSearchQuery(""); // Reset search filter back to empty
  };

  // Handler: Keyboard navigation support for accessibility (Enter/Space to toggle, Escape to close)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen((prev) => !prev); // Toggle open state on Enter or Space press
    } else if (e.key === "Escape") {
      setIsOpen(false); // Close dropdown on Escape key press
    }
  };

  return (
    // Outer Container: relative positioning container ensures floating dropdown anchors accurately below it
    <div
      ref={dropdownRef}
      className={`relative w-full max-w-xs sm:max-w-sm ${className}`} // styling: relative positioning for absolute dropdown menu, full width with standard max-width constraint
    >
      {/* Field Label Component */}
      <label
        className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 cursor-pointer" // styling: bold typography, subtle gray text, dark mode compatibility, bottom spacing
        onClick={() => setIsOpen((prev) => !prev)} // Toggles dropdown when clicking the label
      >
        {label}
      </label>

      {/* Main Dropdown Button / Selector Header */}
      <div
        tabIndex={0} // ACCESSIBILITY: Enables keyboard focus via Tab key navigation (meets original requirement)
        role="combobox" // ACCESSIBILITY ARIA role declaring interactive combobox widget
        aria-expanded={isOpen} // ACCESSIBILITY ARIA state indicating menu open/close status
        aria-haspopup="listbox" // ACCESSIBILITY ARIA popover type indicator
        onClick={() => setIsOpen((prev) => !prev)} // Toggles menu open/close on click
        onKeyDown={handleKeyDown} // Enables Keyboard Enter/Space/Escape control
        className={`w-full flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-gray-800 border ${
          isOpen
            ? "border-blue-500 ring-2 ring-blue-500/20" // styling: active state highlight ring when open
            : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600" // styling: default border with subtle hover highlight
        } rounded-lg shadow-xs transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`} // styling: rounded corners, smooth focus outline, cursor pointer for clear clickability
      >
        {/* Selected Country Display (Emoji + Name + Calling Code) or Placeholder */}
        <div className="flex items-center gap-2.5 truncate">
          {selectedCountry ? (
            <>
              {/* Country Flag Emoji with subtle text size styling */}
              <span className="text-xl leading-none select-none">
                {selectedCountry.emoji}
              </span>
              {/* Country Name */}
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {selectedCountry.name}
              </span>
              {/* Main Calling Code Badge */}
              {selectedCountry.countryCallingCodes.length > 0 && (
                <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                  ({selectedCountry.countryCallingCodes[0]})
                </span>
              )}
            </>
          ) : (
            // Placeholder text when no country is selected
            <span className="text-sm text-gray-400 dark:text-gray-500 select-none">
              {placeholder}
            </span>
          )}
        </div>

        {/* Action Controls Right Side: Clear Selection Button + Chevron Arrow Icon */}
        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          {/* Optional Clear Button (Visible only when a country is selected) */}
          {selectedCountry && (
            <button
              type="button"
              tabIndex={-1} // Exclude from direct tab sequence to preserve natural dropdown flow
              onClick={(e) => {
                e.stopPropagation(); // Prevents triggering dropdown toggle when clearing selection
                setSelectedCountry(null);
                if (onSelect) onSelect(null as unknown as CountryProps);
              }}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" // styling: subtle circular hover background for clear action
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Chevron Dropdown Arrow Indicator */}
          <ChevronDown
            className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-blue-500" : "" // styling: rotates 180 degrees smoothly when dropdown menu is opened
            }`}
          />
        </div>
      </div>

      {/* Dropdown Floating Menu Popover (Rendered when isOpen is true) */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 left-0 right-0 mt-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden transform origin-top transition-all duration-150 animate-in fade-in-50 zoom-in-95" // styling: absolute floating popover panel with high z-index (z-50), box shadow, rounded corners, opening animation
        >
          {/* Search Bar Container (Sticky at top of dropdown menu) */}
          <div className="p-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/80 sticky top-0 z-10">
            <div className="relative flex items-center">
              {/* Search Magnifying Glass Icon inside input left */}
              <Search className="absolute left-2.5 w-4 h-4 text-gray-400 pointer-events-none" />

              {/* Search Input Field */}
              <input
                ref={searchInputRef}
                type="search"
                name="Countries"
                id="Countries"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} // Updates search filter state dynamically as user types
                placeholder="Search country name or code..."
                className="w-full pl-8 pr-7 py-1.5 text-sm bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-md text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all" // styling: input padding for search icon on left and clear button on right, ring highlight on focus
              />

              {/* Clear Search Query Button (Visible when search query is typed) */}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5 rounded-full" // styling: absolute position at right end of search input
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Country List Container */}
          <div className="max-h-60 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-700/50 custom-scrollbar">
            {/* Case A: Filtered list is not empty -> Render matching countries */}
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => {
                const isSelected = selectedCountry?.name === country.name;

                return (
                  <div
                    key={country.name} // Unique key identifier per item
                    tabIndex={0} // ACCESSIBILITY: Allows each country item in list to be tabbable & focusable via keyboard
                    role="option" // ACCESSIBILITY ARIA role for listbox items
                    aria-selected={isSelected} // ACCESSIBILITY ARIA selection state
                    onClick={() => handleSelect(country)} // Selects country on click
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelect(country); // Selects country when pressing Enter or Space while focused
                      }
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 text-sm cursor-pointer transition-colors duration-150 ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold" // styling: background highlight and bold text for selected country item
                        : "text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/60" // styling: clean hover effect for unselected items
                    } focus:outline-none focus:bg-blue-50 dark:focus:bg-blue-900/40`} // styling: focus state background match for keyboard navigation
                  >
                    {/* Left Info: Emoji Flag + Name + ISO Codes */}
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className="text-xl leading-none select-none shrink-0">
                        {country.emoji}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">{country.name}</span>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 font-mono leading-tight">
                          {country.alpha2} • {country.alpha3}
                          {country.countryCallingCodes.length > 0 &&
                            ` • ${country.countryCallingCodes[0]}`}
                        </span>
                      </div>
                    </div>

                    {/* Right Info: Status Pill Badge & Checkmark Icon */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Status Tag Indicator Badge */}
                      <span
                        className={`px-2 py-0.5 text-[10px] font-medium rounded-full uppercase tracking-wider ${
                          country.status === "assigned"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800" // styling: green badge pill for "assigned" status
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800" // styling: amber badge pill for "notAssigned" status
                        }`}
                      >
                        {country.status === "assigned" ? "Assigned" : "Pending"}
                      </span>

                      {/* Selected Checkmark Icon */}
                      {isSelected && (
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" /> // styling: checkmark icon indicating current active selection
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              // Case B: Search returned no results -> Render empty state feedback
              <div className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400 select-none">
                No countries found matching &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryDropDown;

