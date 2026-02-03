import { useState, useRef, useEffect } from "react";
import { Customer } from "@/hooks/useCustomers";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { User, Phone, Search, X, Check } from "lucide-react";

interface CustomerAutocompleteProps {
  customers: Customer[];
  value: string;
  onSelect: (customerId: string) => void;
  placeholder?: string;
}

export function CustomerAutocomplete({
  customers,
  value,
  onSelect,
  placeholder = "Search customers...",
}: CustomerAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCustomer = customers.find(c => c.id === value);

  const filteredCustomers = query
    ? customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(query.toLowerCase()) ||
          customer.phone.includes(query)
      )
    : customers;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredCustomers.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filteredCustomers[highlightedIndex]) {
          handleSelect(filteredCustomers[highlightedIndex].id);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  const handleSelect = (customerId: string) => {
    onSelect(customerId);
    setQuery("");
    setIsOpen(false);
  };

  const handleClear = () => {
    onSelect("");
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      {selectedCustomer ? (
        <div className="flex items-center gap-2 p-2.5 bg-muted/50 border border-input rounded-md">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
            {selectedCustomer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{selectedCustomer.name}</p>
            <p className="text-xs text-muted-foreground">{selectedCustomer.phone}</p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="p-1 hover:bg-muted rounded-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            className="pl-9"
          />
        </div>
      )}

      {isOpen && !selectedCustomer && (
        <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-[240px] overflow-auto">
          {filteredCustomers.length === 0 ? (
            <div className="p-4 text-center">
              <User className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No customers found</p>
              <p className="text-xs text-muted-foreground mt-1">Try a different search</p>
            </div>
          ) : (
            <ul className="py-1">
              {filteredCustomers.slice(0, 10).map((customer, index) => (
                <li
                  key={customer.id}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors",
                    highlightedIndex === index
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted/50"
                  )}
                  onClick={() => handleSelect(customer.id)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium shrink-0">
                    {customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{customer.name}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <span>{customer.phone}</span>
                    </div>
                  </div>
                  {value === customer.id && (
                    <Check className="h-4 w-4 text-primary shrink-0" />
                  )}
                </li>
              ))}
              {filteredCustomers.length > 10 && (
                <li className="px-3 py-2 text-xs text-center text-muted-foreground border-t border-border">
                  +{filteredCustomers.length - 10} more customers
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
