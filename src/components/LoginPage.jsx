import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EMPLOYEES, MANAGER_ACCOUNT } from '../data/team.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

export default function LoginPage({ initialRole, onLogin, onRoleChange }) {
  const role = initialRole
  const [employeeId, setEmployeeId] = useState(EMPLOYEES[0].id)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const employee = EMPLOYEES.find((member) => member.id === employeeId)

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (role === 'manager') {
      if (password !== MANAGER_ACCOUNT.password) {
        setError('That password doesn’t match the manager demo account.')
        return
      }
      onLogin(MANAGER_ACCOUNT)
      return
    }

    if (password !== employee.password) {
      setError('That password doesn’t match the employee demo account.')
      return
    }
    onLogin({ ...employee, role: 'employee' })
  }

  function changeRole(nextRole) {
    setPassword('')
    setError('')
    onRoleChange(nextRole)
  }

  return (
    <main className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_18%_82%,#eeebff_0,transparent_34%),radial-gradient(ellipse_at_76%_18%,#f5f0ff_0,transparent_34%),#fafafd] px-[clamp(22px,6vw,82px)] pt-[26px] pb-[18px] font-sans text-[#24233a] max-[680px]:px-[18px] max-[680px]:pt-[18px] max-[680px]:pb-[14px]">
      <div className="flex items-center justify-between">
        <Link className="inline-flex min-w-max items-center gap-[11px]" to="/" aria-label="Crystal Group home">
          <span className="grid size-[41px] shrink-0 place-items-center rounded-[13px] bg-gradient-to-br from-[#8272e4] to-[#5c4bc0] text-white shadow-[0_5px_12px_#7664d22b] max-[680px]:size-[35px]">
            <Icon name="sparkles" size={20} />
          </span>
          <span className="grid gap-0.5">
            <strong className="font-display text-[19px] leading-none font-extrabold tracking-[-.8px] max-[680px]:text-[17px]">Crystal Group</strong>
            <small className="text-[10px] font-bold tracking-[.8px] text-[#a3a1b4]">PEOPLE & PERFORMANCE</small>
          </span>
        </Link>
        <span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[.8px] text-[#9a99aa] max-[680px]:text-[9px] max-[390px]:text-[0px]">
          <span className="size-[7px] rounded-full bg-[#66bd93] max-[390px]:size-2" />
          DEMO TEAM WORKSPACE
        </span>
      </div>

      <div className="mx-auto my-[30px] grid w-full max-w-[990px] flex-1 grid-cols-[1fr_minmax(330px,390px)] items-center gap-[clamp(35px,9vw,112px)] py-5 max-[680px]:my-[26px] max-[680px]:grid-cols-1 max-[680px]:gap-[22px] max-[680px]:py-0">
        <section className="max-w-[470px] max-[680px]:max-w-[440px]">
          <div className="mb-[17px] flex items-center gap-2 text-[11px] font-bold tracking-[1.16px] text-[#8e8da1] max-[680px]:mb-[10px]">
            <span className="inline-block h-0.5 w-[18px] rounded bg-[#9c8ce8]" />
            A BETTER WAY TO CHECK IN
          </div>
          <h1 className="m-0 font-display text-[clamp(35px,5vw,53px)] leading-[1.15] font-extrabold tracking-[-2.7px] text-[#282740] max-[680px]:text-[clamp(31px,8vw,43px)] max-[680px]:tracking-[-1.9px]">
            Better conversations.
            <br />
            <span className="text-[#7564cf]">Better work.</span>
          </h1>
          <p className="mt-[17px] mb-[25px] max-w-[370px] text-[15px] leading-[1.75] text-[#86859a] max-[680px]:mt-[10px] max-[680px]:mb-[13px] max-[680px]:max-w-[360px] max-[680px]:text-sm">
            Make space for the small, meaningful conversations that help great teams grow.
          </p>
          <div className="flex items-center gap-3 text-xs leading-[1.5] text-[#9291a2]">
            <div className="flex pl-0.5" aria-hidden="true">
              {['Maya Chen', 'Ethan Brooks', 'Olivia Patel', 'Noah Williams'].map((name) => (
                <span className="-ml-[5px] first:ml-0" key={name}>
                  <Avatar name={name} size="small" />
                </span>
              ))}
            </div>
            <span>
              <strong className="text-[13px] text-[#55546b]">20 teammates</strong>
              <br />
              growing together
            </span>
          </div>
          <div className="mt-[37px] flex w-max items-center gap-[9px] rounded-[10px] border border-[#eae7f7] bg-white/65 px-3.5 py-[11px] text-xs text-[#77728f] max-[680px]:hidden">
            <Icon name="sparkles" size={17} />
            <span>Progress is a conversation, not a score.</span>
          </div>
        </section>

        <section className="w-full rounded-[17px] border border-[#eceaf3] bg-white p-[26px] shadow-[0_15px_50px_#342f5c12] max-[680px]:max-w-[430px] max-[680px]:p-[21px]">
          <div className="mb-5 flex items-center gap-[11px]">
            <span className="grid size-[39px] place-items-center rounded-xl bg-[#f2efff] text-[#7564d0]">
              <Icon name="people" size={20} />
            </span>
            <div>
              <span className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">WELCOME BACK</span>
              <h2 className="mt-1 mb-0 font-display text-lg font-extrabold tracking-[-.4px] text-[#35344a]">Sign in to your space</h2>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-[9px] bg-[#f5f4f8] p-1" role="tablist" aria-label="Choose your role">
            <button
              aria-selected={role === 'manager'}
              className={`min-h-8 rounded-[7px] px-[7px] text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff] ${role === 'manager' ? 'bg-white text-[#5d4cb9] shadow-[0_2px_6px_#28233a12]' : 'bg-transparent text-[#9695a5]'}`}
              onClick={() => changeRole('manager')}
              role="tab"
              type="button"
            >
              Manager
            </button>
            <button
              aria-selected={role === 'employee'}
              className={`min-h-8 rounded-[7px] px-[7px] text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff] ${role === 'employee' ? 'bg-white text-[#5d4cb9] shadow-[0_2px_6px_#28233a12]' : 'bg-transparent text-[#9695a5]'}`}
              onClick={() => changeRole('employee')}
              role="tab"
              type="button"
            >
              Team member
            </button>
          </div>

          <form className="grid gap-3.5" onSubmit={handleSubmit}>
            {role === 'manager' ? (
              <label className="grid gap-[7px] text-xs font-bold text-[#4e4d63]">
                Work email
                <span className="relative">
                  <input className="h-[41px] w-full rounded-[9px] border border-[#eae9f0] bg-[#faf9fc] px-[11px] pr-[35px] text-sm font-normal text-[#77768b] outline-none focus:border-[#9e91e5] focus:ring-[3px] focus:ring-[#8f7bea1f]" autoComplete="username" readOnly value={MANAGER_ACCOUNT.email} />
                  <span className="absolute top-1/2 right-[11px] -translate-y-1/2 text-[#65af86]">
                    <Icon name="check" size={16} />
                  </span>
                </span>
              </label>
            ) : (
              <label className="grid gap-[7px] text-xs font-bold text-[#4e4d63]">
                Your profile
                <span>
                  <select
                    className="h-[41px] w-full appearance-none rounded-[9px] border border-[#eae9f0] bg-white bg-[linear-gradient(45deg,transparent_50%,#9795a8_50%),linear-gradient(135deg,#9795a8_50%,transparent_50%)] bg-[length:4px_4px,4px_4px] bg-[position:calc(100%-13px)_17px,calc(100%-9px)_17px] bg-no-repeat px-[11px] pr-[25px] text-sm font-normal text-[#4c4b60] outline-none focus:border-[#9e91e5] focus:ring-[3px] focus:ring-[#8f7bea1f]"
                    onChange={(event) => setEmployeeId(event.target.value)}
                    value={employeeId}
                  >
                    {EMPLOYEES.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} · {member.department}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            )}

            <label className="grid gap-[7px] text-xs font-bold text-[#4e4d63]">
              Password
              <input
                className="h-[41px] w-full rounded-[9px] border border-[#eae9f0] bg-white px-[11px] text-sm font-normal text-[#4c4b60] outline-none placeholder:text-[#b0afbd] focus:border-[#9e91e5] focus:ring-[3px] focus:ring-[#8f7bea1f]"
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                type="password"
                value={password}
              />
            </label>

            {error && (
              <div className="mt-2.5 flex items-center gap-[7px] text-xs leading-[1.45] text-[#c65a5d]" role="alert">
                {error}
              </div>
            )}

            <button className="mt-0.5 flex min-h-[43px] w-full items-center justify-center gap-2.5 rounded-[9px] bg-[#6d5bd0] px-3.5 text-[13px] font-bold text-white shadow-[0_4px_10px_#6d5bd021] transition hover:bg-[#5b49bd] hover:shadow-[0_5px_14px_#6d5bd033] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff]" type="submit">
              Continue to workspace
              <span className="ml-auto"><Icon name="arrow" size={17} /></span>
            </button>
          </form>

          <div className="mt-[15px] flex items-center gap-[7px] rounded-lg bg-[#f8f6ff] px-[11px] py-2.5 text-[11px] text-[#89869f]">
            <Icon name="sparkles" size={15} />
            <span>
              Demo password: <strong>{role === 'manager' ? MANAGER_ACCOUNT.password : employee.password}</strong>
            </span>
          </div>
          <div className="mt-3.5 border-t border-[#f0eff4] pt-[13px] text-center text-[11px] text-[#a4a3b2]">
            <span>By continuing, you’re entering a demo workspace.</span>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#a09faf] max-[680px]:text-[10px]">
        <span>Thoughtful check-ins, made simple.</span>
        <span>© 2026 Crystal Group</span>
      </div>
    </main>
  )
}
