import { SHOW_NICKNAME_SUGGESTIONS } from '../../config/features.js'

const NICKNAME_SUGGESTIONS = ['Street Grinder', 'Agba Osla', 'Campus Plug']

/**
 * Optional nickname suggestion pills for Step 3 of sign up (Figma node 4:185).
 * Controlled by SHOW_NICKNAME_SUGGESTIONS in config/features.js.
 */
function SuggestionChips({ onSelect, selectedValue = '' }) {
  if (!SHOW_NICKNAME_SUGGESTIONS) {
    return null
  }

  return (
    <div className="mt-6">
      <p className="text-small font-medium text-muted">Or try a nickname</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {NICKNAME_SUGGESTIONS.map((nickname) => {
          const isSelected = selectedValue.trim() === nickname

          return (
            <button
              key={nickname}
              type="button"
              onClick={() => onSelect(nickname)}
              className="inline-flex min-h-tap items-center justify-center rounded-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-link"
            >
              <span
                className={`inline-flex min-h-[36px] items-center rounded-pill border px-3 text-[13px] leading-[18px] font-medium transition-colors duration-150 ease-out ${
                  isSelected
                    ? 'border-accent border-primary bg-primary-tint text-ink'
                    : 'border-line bg-bg text-ink hover:border-primary-link'
                }`}
              >
                {nickname}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SuggestionChips
