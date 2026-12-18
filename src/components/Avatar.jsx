const sizeClasses = {
  small: 'size-[30px] text-[9px]',
  medium: 'size-9 text-[10px]',
  large: 'size-12 text-[13px]',
}

const toneClasses = [
  'bg-[#fbe9e4] text-[#b96e5d]',
  'bg-[#e7efff] text-[#5d76b3]',
  'bg-[#e7f4ed] text-[#54856a]',
  'bg-[#f2eafb] text-[#8869ae]',
  'bg-[#fff2d9] text-[#a17b36]',
]

export default function Avatar({ name, size = 'medium' }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
  const tone = name.charCodeAt(0) % toneClasses.length

  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-display font-extrabold tracking-[-.3px] ${sizeClasses[size]} ${toneClasses[tone]}`}
      aria-label={name}
    >
      {initials}
    </span>
  )
}
