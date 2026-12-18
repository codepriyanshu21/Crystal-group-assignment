import Icon from './Icon.jsx'

export default function RatingStars({
  label,
  value,
  onChange,
  descriptions = ['Needs focus', 'Developing', 'Consistent', 'Strong', 'Exceptional'],
}) {
  return (
    <div className="grid justify-items-end gap-[3px] max-[680px]:justify-items-start">
      <div className="flex w-full items-center justify-between text-[11px] text-[#a09fb0] max-[680px]:hidden">
        <span className="sr-only">{label}</span>
        <span className="font-semibold text-[#807f94]">{value ? `${value} / 5` : 'Not rated'}</span>
      </div>
      <div className="flex gap-[3px]" role="radiogroup" aria-label={`${label} score`}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            aria-checked={value === score}
            aria-label={`${score} out of 5 — ${descriptions[score - 1]}`}
            className={`grid size-[27px] place-items-center rounded-[5px] transition hover:-translate-y-px hover:text-[#e4b45c] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b9b0ff] max-[390px]:w-6 ${value >= score ? 'text-[#e2b45e]' : 'bg-transparent text-[#dedce8]'}`}
            key={score}
            onClick={() => onChange(score)}
            role="radio"
            type="button"
          >
            <Icon name="star" size={23} />
          </button>
        ))}
      </div>
      <span className="min-h-[10px] text-[11px] text-[#aaa9b8]">
        {value ? descriptions[value - 1] : 'Choose a score from 1 to 5'}
      </span>
    </div>
  )
}
