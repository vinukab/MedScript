import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

export interface AutocompleteOption {
  id: number;
  value: string;
  label: string;
  subtitle?: string;
  description?: string;
}

interface AutocompleteProps {
  options?: AutocompleteOption[];
  value: string;
  onChange: (id: number) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  onInputChange?: (value: string) => void;
  onFocusChange?: (focused: boolean) => void;
  /** When provided, enables async/server-driven mode. Called on each input change. */
  onSearch?: (query: string) => Promise<AutocompleteOption[]>;
  /** Minimum characters before triggering search (default: 1) */
  minSearchLength?: number;
}

export function Autocomplete({
  options = [],
  value,
  onChange,
  placeholder = "Type to search...",
  className,
  disabled = false,
  onInputChange,
  onFocusChange,
  onSearch,
  minSearchLength = 1,
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [asyncOptions, setAsyncOptions] = useState<AutocompleteOption[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Determine which options to use: async results or static options
  const isAsyncMode = !!onSearch;
  const activeOptions = isAsyncMode ? asyncOptions : options;

  // Debounced async search handler
  const debouncedSearch = useCallback(
    (query: string) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      if (!onSearch || query.length < minSearchLength) {
        setAsyncOptions([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const results = await onSearch(query);
          setAsyncOptions(results);
        } catch (err) {
          console.error('Autocomplete search failed:', err);
          setAsyncOptions([]);
        } finally {
          setIsSearching(false);
        }
      }, 300);
    },
    [onSearch, minSearchLength]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // In sync mode, filter options client-side. In async mode, use server results directly.
  const filteredOptions = isAsyncMode
    ? activeOptions
    : activeOptions
      .filter((option) => {
        const searchValue = inputValue.toLowerCase();
        return (
          option.label.toLowerCase().includes(searchValue) ||
          option.subtitle?.toLowerCase().includes(searchValue) ||
          option.description?.toLowerCase().includes(searchValue)
        );
      })
      .sort((a, b) => {
        const searchValue = inputValue.toLowerCase();
        const aLabel = a.label.toLowerCase();
        const bLabel = b.label.toLowerCase();
        
        // Extract numeric values for smarter number comparison
        const aNum = parseFloat(aLabel);
        const bNum = parseFloat(bLabel);
        const searchNum = parseFloat(searchValue);
        
        // If both are numbers and search is a number
        if (!isNaN(aNum) && !isNaN(bNum) && !isNaN(searchNum)) {
          // Exact match comes first
          if (aNum === searchNum && bNum !== searchNum) return -1;
          if (bNum === searchNum && aNum !== searchNum) return 1;
          
          // Shorter numbers come before longer (80 before 800)
          const aStr = aNum.toString();
          const bStr = bNum.toString();
          if (aStr.length !== bStr.length) return aStr.length - bStr.length;
          
          // Then sort numerically
          return aNum - bNum;
        }
        
        // Exact match comes first
        if (aLabel === searchValue) return -1;
        if (bLabel === searchValue) return 1;
        
        // Match at start comes next
        const aStartsWith = aLabel.startsWith(searchValue);
        const bStartsWith = bLabel.startsWith(searchValue);
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;
        
        // Then sort by position of match
        const aIndex = aLabel.indexOf(searchValue);
        const bIndex = bLabel.indexOf(searchValue);
        if (aIndex !== bIndex) return aIndex - bIndex;
        
        // Finally, maintain original order
        return 0;
      });

  // Reset highlighted index when filtered options change
  useEffect(() => {
    if (highlightedIndex >= filteredOptions.length) {
      setHighlightedIndex(-1);
    }
  }, [filteredOptions.length, highlightedIndex]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsOpen(true);
    setHighlightedIndex(-1);
    onInputChange?.(newValue);

    // Trigger async search if in async mode
    if (isAsyncMode) {
      debouncedSearch(newValue);
    }
  };

  const handleSelectOption = (option: AutocompleteOption) => {
    onChange(option.id);
    setInputValue(option.label);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && e.key !== "Escape") {
      setIsOpen(true);
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          handleSelectOption(filteredOptions[highlightedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  return (
    <div className="relative ">
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => {
          setIsOpen(true);
          onFocusChange?.(true);
        }}
        onBlur={() => {
          // Delay closing to allow option clicks to register
          setTimeout(() => {
            setIsOpen(false);
            onFocusChange?.(false);
          }, 150);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      />
      {isOpen && isSearching && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 rounded-md border bg-popover p-3 text-sm text-muted-foreground shadow-md flex items-center gap-2"
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          Searching...
        </div>
      )}
      {isOpen && !isSearching && filteredOptions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 max-h-60 overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md custom-scrollbar"
        >
          {filteredOptions.map((option, index) => (
            <div
              key={option.id}
              onMouseDown={(e) => {
                e.preventDefault(); // Prevent input from losing focus
                handleSelectOption(option);
              }}
              className={cn(
                "relative flex cursor-pointer select-none items-start px-3 py-2 text-sm outline-none transition-colors ",
                index === highlightedIndex && "bg-success/10 text-foreground",
                index !== filteredOptions.length - 1 && "border-b"
              )}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <div className="flex-1">
                <div className="font-medium">{option.label}</div>
                {option.subtitle && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {option.subtitle}
                  </div>
                )}
                {option.description && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {option.description}
                  </div>
                )}
              </div>
              {inputValue === option.label && (
                <Check className="h-4 w-4 ml-2 shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}
      {isOpen && !isSearching && filteredOptions.length === 0 && inputValue && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 rounded-md border bg-popover p-3 text-sm text-muted-foreground shadow-md"
        >
          No results found
        </div>
      )}
    </div>
  );
}
