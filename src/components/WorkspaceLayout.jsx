import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import { Link } from 'react-router-dom'
import { isSupabaseConfigured } from '../services/reviews.js'

export default function WorkspaceLayout({ user, onLogout, children }) {
  const isManager = user.role === 'manager'

  return (
    <div className="min-h-screen bg-[#f7f7fa] font-sans text-[#24233a]">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col border-r border-[#efeff4] bg-white px-[19px] pt-[27px] pb-4 max-[1120px]:w-[220px] max-[1120px]:px-[14px] max-[680px]:sticky max-[680px]:top-0 max-[680px]:bottom-auto max-[680px]:h-14 max-[680px]:w-full max-[680px]:flex-row max-[680px]:items-center max-[680px]:justify-between max-[680px]:border-r-0 max-[680px]:border-b max-[680px]:px-4 max-[680px]:py-0">
        <Link className="mb-[43px] inline-flex min-w-max items-center gap-[11px] px-1.5 pt-0.5 max-[680px]:m-0 max-[680px]:p-0" to={isManager ? '/manager' : '/team'} aria-label="Crystal Group home">
          <span className="grid size-[39px] shrink-0 place-items-center rounded-[13px] bg-gradient-to-br from-[#8272e4] to-[#5c4bc0] text-white shadow-[0_5px_12px_#7664d22b] max-[680px]:size-8 max-[680px]:rounded-[10px]">
            <Icon name="sparkles" size={20} />
          </span>
          <span className="grid gap-0.5">
            <strong className="font-display text-[19px] leading-none font-extrabold tracking-[-.8px] max-[680px]:text-base">Crystal Group</strong>
            <small className="text-[10px] font-bold tracking-[.8px] text-[#a3a1b4] max-[680px]:hidden">PEOPLE & PERFORMANCE</small>
          </span>
        </Link>

        <div className="mb-3 px-[9px] text-[11px] font-bold tracking-[.8px] text-[#a1a0b2] max-[680px]:hidden">WORKSPACE</div>
        <nav className="grid gap-[5px] max-[680px]:hidden" aria-label="Workspace navigation">
          <div className="flex min-h-[43px] items-center gap-3 rounded-[10px] bg-[#f1efff] px-3 text-sm font-bold text-[#5a4bbb]">
            <Icon name={isManager ? 'grid' : 'calendar'} size={18} />
            <span>{isManager ? 'Team overview' : 'My check-ins'}</span>
          </div>
          <div className="flex min-h-[43px] items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-[#a2a1b1]">
            <Icon name="people" size={18} />
            <span>{isManager ? 'People' : 'My profile'}</span>
          </div>
        </nav>

        <div className="mt-auto grid gap-4 max-[680px]:m-0 max-[680px]:block">
          <div className="mb-4 flex w-max items-center gap-2 rounded-full border border-[#efedf4] px-2.5 py-2 text-xs font-semibold text-[#858398] max-[680px]:hidden">
            <span className={`size-[7px] rounded-full ${isSupabaseConfigured ? 'bg-[#66bd93]' : 'bg-[#e4a95c]'}`} />
            {isSupabaseConfigured ? 'Supabase configured' : 'Demo workspace'}
          </div>
          <div className="flex items-center gap-2.5 border-t border-[#f0eff4] pt-3.5 max-[680px]:border-0 max-[680px]:p-0">
            <div className="max-[680px]:hidden">
              <Avatar name={user.name} size="small" />
            </div>
            <div className="grid min-w-0 flex-1 gap-0.5 max-[680px]:hidden">
              <strong className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap text-[#39384e]">{user.name}</strong>
              <span className="text-[11px] text-[#9695a7]">{isManager ? 'Manager' : 'Team member'}</span>
            </div>
            <button
              aria-label="Log out"
              className="grid size-8 place-items-center rounded-[9px] bg-transparent text-[#9998a9] hover:bg-[#f4f3f8] hover:text-[#24233a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff]"
              onClick={onLogout}
              title="Log out"
              type="button"
            >
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="ml-[252px] min-h-screen max-[1120px]:ml-[220px] max-[680px]:ml-0">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#eeedf3] bg-white/95 px-10 backdrop-blur-xl max-[1120px]:px-[26px] max-[680px]:static max-[680px]:h-12 max-[680px]:border-0 max-[680px]:bg-transparent max-[680px]:px-[17px]">
          <div className="hidden items-center gap-2 text-xs text-[#a09faf] max-[680px]:flex max-[680px]:text-[12px]">
            <span className="hidden size-8 place-items-center rounded-[10px] bg-gradient-to-br from-[#8272e4] to-[#5c4bc0] text-white max-[680px]:grid">
              <Icon name="sparkles" size={18} />
            </span>
            <strong className="hidden font-display text-base font-extrabold tracking-[-.8px] max-[680px]:inline">Crystal Group</strong>
          </div>
          <div className="flex items-center gap-2.5 text-[13px] text-[#a09faf] max-[680px]:text-xs">
            <span>Workspace</span>
            <span className="text-[#d2d0dc]">/</span>
            <strong className="font-semibold text-[#4a495e]">{isManager ? 'Team overview' : 'My check-ins'}</strong>
          </div>
          <div className="flex items-center gap-[17px] max-[680px]:gap-2">
            <span className="flex items-center gap-[7px] text-xs font-semibold text-[#77768a] max-[680px]:text-[11px]">
              <Icon name="calendar" size={15} />
              {new Date().toLocaleDateString('en', { month: 'long', year: 'numeric' })}
            </span>
            <div className="max-[680px]:hidden">
              <Avatar name={user.name} size="small" />
            </div>
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1480px] px-10 pt-[35px] pb-14 max-[1120px]:px-[26px] max-[680px]:px-4 max-[680px]:pt-[19px] max-[680px]:pb-[35px]">{children}</div>
      </main>
    </div>
  )
}
