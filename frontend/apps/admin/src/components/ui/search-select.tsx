import { useId, useMemo, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  cn,
} from './sheet'

export interface SelectOption {
  value: string
  label: string
  description?: string
  keywords?: string
}

export interface SearchSelectProps {
  id?: string
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  sheetTitle?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  className?: string
  ariaLabel?: string
}

export function SearchSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  sheetTitle,
  searchPlaceholder = 'Search…',
  emptyMessage = 'No matching options.',
  disabled = false,
  className,
  ariaLabel,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const generatedId = useId()
  const triggerId = id ?? `search-select-${generatedId}`
  const title = sheetTitle ?? placeholder

  const selected = options.find((option) => option.value === value)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return options
    return options.filter((option) =>
      [option.label, option.description, option.keywords, option.value].some(
        (text) => text?.toLowerCase().includes(needle),
      ),
    )
  }, [options, query])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setQuery('')
  }

  function choose(nextValue: string) {
    onValueChange(nextValue)
    setOpen(false)
    setQuery('')
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <button
          type="button"
          id={triggerId}
          className={cn('sheet-select-trigger', className)}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span
            className={cn(
              'sheet-select-value',
              !selected && 'is-placeholder',
            )}
          >
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </SheetTrigger>

      <SheetContent side="right" className="sheet-select-panel">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>Search and choose one option.</SheetDescription>
        </SheetHeader>

        <div className="sheet-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={searchPlaceholder}
            autoFocus
          />
        </div>

        <div className="sheet-options" role="listbox" aria-label={title}>
          {filtered.length === 0 ? (
            <p className="sheet-empty">{emptyMessage}</p>
          ) : (
            filtered.map((option) => {
              const isSelected = option.value === value
              return (
                <button
                  key={option.value || '__empty__'}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={cn(
                    'sheet-option',
                    isSelected && 'is-selected',
                  )}
                  onClick={() => choose(option.value)}
                >
                  <span>
                    <strong>{option.label}</strong>
                    {option.description ? (
                      <small>{option.description}</small>
                    ) : null}
                  </span>
                  {isSelected ? <Check size={16} aria-hidden="true" /> : null}
                </button>
              )
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
