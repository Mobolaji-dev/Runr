import { SHOW_NICKNAME_SUGGESTIONS } from '../../config/features.js'

const NICKNAME_SUGGESTIONS = ['Street Grinder', 'Agba Osla', 'Campus Plug']

/**
 * Optional nickname suggestion pills for Step 3 of sign up.
 * Controlled by SHOW_NICKNAME_SUGGESTIONS in config/features.js.
 */
function SuggestionChips({ onSelect, selectedValue = '' }) {
  if (!SHOW_NICKNAME_SUGGESTIONS) {
    return null
  }

  return (
    <div className="mt-5">
      <p className="text-small text-muted">Or try a nickname</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {NICKNAME_SUGGESTIONS.map((nickname) => {
          const isSelected = selectedValue.trim() === nickname

          return (
            <button
              key={nickname}
              type="button"
              onClick={() => onSelect(nickname)}
              className={`min-h-tap rounded-pill border px-4 py-2 text-small font-medium transition-colors duration-150 ease-out ${
                isSelected
                  ? 'border-accent border-primary bg-primary-tint text-ink'
                  : 'border-line bg-sunken text-ink hover:border-primary-link'
              }`}
            >
              {nickname}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SuggestionChips
