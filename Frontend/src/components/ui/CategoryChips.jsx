import { useId } from 'react'
import { CATEGORY_LABELS } from '../../utils/categoryLabels.js'

const DEFAULT_CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}))

/**
 * Single-select category chip group backed by native radio inputs for full keyboard navigation.
 */
function CategoryChips({
  name,
  label = 'Category',
  value,
  onChange,
  options = DEFAULT_CATEGORIES,
  className = '',
}) {
  const generatedName = useId()
  const groupName = name || generatedName

  return (
    <fieldset className={`w-full border-0 p-0 ${className}`.trim()}>
      <legend className="mb-2 text-small font-bold text-ink">{label}</legend>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = value === option.value
          const optionId = `${groupName}-${option.value}`

          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={`relative inline-flex min-h-tap cursor-pointer items-center rounded-pill px-4 py-2 text-small font-bold transition-colors duration-150 ease-out focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-link ${
                isSelected
                  ? 'border-accent border-primary bg-primary-tint text-ink'
                  : 'border border-transparent bg-sunken text-ink hover:border-line'
              }`}
            >
              <input
                id={optionId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={isSelected}
                onChange={() => {
                  if (onChange) {
                    onChange(option.value)
                  }
                }}
                className="sr-only"
              />
              <span>{option.label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default CategoryChips
