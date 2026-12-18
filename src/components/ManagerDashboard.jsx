import { useEffect, useMemo, useState } from 'react'
import { EMPLOYEES, formatMonth, getMonthKey, monthKeyToDate } from '../data/team.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import RatingStars from './RatingStars.jsx'
import { generateTeamInsight, isGeminiConfigured } from '../services/gemini.js'

const scoreDimensions = [
  { key: 'output_quality', label: 'Output quality', note: 'Craft, accuracy & impact' },
  { key: 'attendance', label: 'Attendance', note: 'Reliability & consistency' },
  { key: 'teamwork', label: 'Teamwork', note: 'Communication & collaboration' },
]

function averageScore(reviews) {
  if (!reviews.length) return null
  const total = reviews.reduce(
    (sum, review) =>
      sum + review.output_quality + review.attendance + review.teamwork,
    0,
  )
  return total / (reviews.length * scoreDimensions.length)
}

function dimensionAverage(reviews, key) {
  if (!reviews.length) return null
  return reviews.reduce((sum, review) => sum + review[key], 0) / reviews.length
}

function latestForEmployee(reviews, employeeId) {
  return reviews
    .filter((review) => review.employee_id === employeeId)
    .sort((a, b) => b.review_month.localeCompare(a.review_month))[0]
}

export default function ManagerDashboard({ reviews, onSaveReview, dataError }) {
  const currentMonth = getMonthKey()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(EMPLOYEES[0].id)
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState(currentMonth)
  const [scores, setScores] = useState({
    output_quality: 0,
    attendance: 0,
    teamwork: 0,
  })
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState('')
  const [saveState, setSaveState] = useState('idle')
  const [insight, setInsight] = useState('')
  const [insightError, setInsightError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const selectedEmployee = EMPLOYEES.find((employee) => employee.id === selectedEmployeeId)
  const monthDate = monthKeyToDate(month)
  const existingReview = reviews.find(
    (review) =>
      review.employee_id === selectedEmployeeId &&
      review.review_month.slice(0, 7) === month,
  )

  useEffect(() => {
    setScores(
      existingReview
        ? {
            output_quality: existingReview.output_quality,
            attendance: existingReview.attendance,
            teamwork: existingReview.teamwork,
          }
        : { output_quality: 0, attendance: 0, teamwork: 0 },
    )
    setComment(existingReview?.comment || '')
  }, [existingReview, month, selectedEmployeeId])

  useEffect(() => {
    setFormError('')
    setSaveState('idle')
  }, [month, selectedEmployeeId])

  const currentMonthReviews = useMemo(
    () => reviews.filter((review) => review.review_month.slice(0, 7) === currentMonth),
    [currentMonth, reviews],
  )
  const canGenerateTeamInsight = currentMonthReviews.length >= 5
  const previousMonth = new Date(`${currentMonth}-01T12:00:00`)
  previousMonth.setMonth(previousMonth.getMonth() - 1)
  const previousMonthKey = getMonthKey(previousMonth)
  const previousMonthReviews = useMemo(
    () => reviews.filter((review) => review.review_month.slice(0, 7) === previousMonthKey),
    [previousMonthKey, reviews],
  )

  const filteredEmployees = EMPLOYEES.filter((employee) =>
    `${employee.name} ${employee.department} ${employee.title}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  )

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setSaveState('saving')

    if (Object.values(scores).some((score) => score < 1 || score > 5)) {
      setFormError('Choose a score for all three dimensions before saving.')
      setSaveState('idle')
      return
    }

    if (!comment.trim()) {
      setFormError('Add a short written comment before saving this check-in.')
      setSaveState('idle')
      return
    }

    try {
      await onSaveReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        review_month: monthDate,
        ...scores,
        comment: comment.trim(),
      })
      setSaveState('saved')
    } catch (error) {
      setFormError(error.message)
      setSaveState('idle')
    }
  }

  async function handleGenerateInsight() {
    if (!canGenerateTeamInsight) {
      setInsightError('Add at least five check-ins this month before generating a team insight.')
      return
    }

    setIsGenerating(true)
    setInsightError('')
    setInsight('')
    const aggregate = {
      currentMonth: {
        checkInsSubmitted: currentMonthReviews.length,
        teamSize: EMPLOYEES.length,
        averageOverall: averageScore(currentMonthReviews),
        outputQuality: dimensionAverage(currentMonthReviews, 'output_quality'),
        attendance: dimensionAverage(currentMonthReviews, 'attendance'),
        teamwork: dimensionAverage(currentMonthReviews, 'teamwork'),
      },
      previousMonth:
        previousMonthReviews.length >= 5
          ? {
              checkInsSubmitted: previousMonthReviews.length,
              averageOverall: averageScore(previousMonthReviews),
              outputQuality: dimensionAverage(previousMonthReviews, 'output_quality'),
              attendance: dimensionAverage(previousMonthReviews, 'attendance'),
              teamwork: dimensionAverage(previousMonthReviews, 'teamwork'),
            }
          : null,
    }

    try {
      setInsight(await generateTeamInsight(formatMonth(currentMonth), aggregate))
    } catch (error) {
      setInsightError(error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const completionRate = Math.round((currentMonthReviews.length / EMPLOYEES.length) * 100)
  const overallAverage = averageScore(currentMonthReviews)

  return (
    <div>
      <div className="mb-[25px] flex items-end justify-between gap-[22px] max-[680px]:mb-[18px] max-[680px]:items-start">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-[1.16px] text-[#8e8da1]">
            <span className="inline-block h-0.5 w-[18px] rounded bg-[#9c8ce8]" />
            YOUR PEOPLE, AT A GLANCE
          </div>
          <h1 className="mt-[9px] mb-[5px] font-display text-[clamp(26px,3vw,32px)] font-extrabold tracking-[-1.3px] text-[#24233a] max-[680px]:mt-2 max-[680px]:text-[27px]">Team overview</h1>
          <p className="m-0 text-sm text-[#8e8da0] max-[680px]:max-w-[300px] max-[680px]:text-[13px] max-[680px]:leading-[1.55]">Thoughtful check-ins help good work become great work.</p>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-[#eeedf3] bg-white px-3 py-[9px] max-[680px]:hidden">
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#f1efff] text-[#7463d2]">
            <Icon name="calendar" size={17} />
          </span>
          <span className="grid gap-[3px]">
            <small className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">CHECK-IN CYCLE</small>
            <strong className="text-xs text-[#4a495e]">{formatMonth(currentMonth)}</strong>
          </span>
        </div>
      </div>

      <section className="mb-[21px] grid grid-cols-3 gap-[15px] max-[680px]:mb-[14px] max-[680px]:grid-cols-1 max-[680px]:gap-[9px]" aria-label="Team check-in statistics">
        <article className="relative flex min-h-28 items-start gap-[13px] overflow-hidden rounded-[14px] border border-[#eeedf3] bg-white px-[17px] py-[19px] shadow-[0_4px_14px_#2c235408] max-[680px]:min-h-[82px] max-[680px]:px-[15px] max-[680px]:py-[13px]">
          <span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[#f0edff] text-[#7765d3]">
            <Icon name="people" size={19} />
          </span>
          <div className="grid gap-[3px]">
            <span className="text-xs font-semibold text-[#88879a]">Team members</span>
            <strong className="font-display text-2xl leading-[1.2] font-extrabold tracking-[-.7px] text-[#302f45] max-[680px]:text-[21px]">{EMPLOYEES.length}</strong>
            <span className="text-[11px] text-[#aaa9b8]">Across 5 departments</span>
          </div>
        </article>
        <article className="relative flex min-h-28 items-start gap-[13px] overflow-hidden rounded-[14px] border border-[#eeedf3] bg-white px-[17px] py-[19px] shadow-[0_4px_14px_#2c235408] max-[680px]:min-h-[82px] max-[680px]:px-[15px] max-[680px]:py-[13px]">
          <span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[#fff1e9] text-[#da8c5a]">
            <Icon name="check" size={19} />
          </span>
          <div className="grid gap-[3px]">
            <span className="text-xs font-semibold text-[#88879a]">Check-ins complete</span>
            <strong className="font-display text-2xl leading-[1.2] font-extrabold tracking-[-.7px] text-[#302f45] max-[680px]:text-[21px]">
              {currentMonthReviews.length}
              <span className="font-sans text-sm font-medium tracking-normal text-[#a19fb0]"> / {EMPLOYEES.length}</span>
            </strong>
            <span className="text-[11px] text-[#aaa9b8]">{completionRate}% of your team</span>
          </div>
          <div className="absolute right-[15px] bottom-[14px] left-[66px] h-[3px] overflow-hidden rounded bg-[#f0eef5] max-[680px]:right-[15px]" aria-label={`${completionRate}% complete`}>
            <span className="block h-full min-w-[3px] rounded bg-[#9b8ae6] transition-[width] duration-200" style={{ width: `${completionRate}%` }} />
          </div>
        </article>
        <article className="relative flex min-h-28 items-start gap-[13px] overflow-hidden rounded-[14px] border border-[#eeedf3] bg-white px-[17px] py-[19px] shadow-[0_4px_14px_#2c235408] max-[680px]:min-h-[82px] max-[680px]:px-[15px] max-[680px]:py-[13px]">
          <span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[#e9f7f1] text-[#5ca883]">
            <Icon name="trend" size={19} />
          </span>
          <div className="grid gap-[3px]">
            <span className="text-xs font-semibold text-[#88879a]">Team average</span>
            <strong className="font-display text-2xl leading-[1.2] font-extrabold tracking-[-.7px] text-[#302f45] max-[680px]:text-[21px]">
              {overallAverage === null ? '—' : overallAverage.toFixed(1)}
              <span className="font-sans text-sm font-medium tracking-normal text-[#a19fb0]">{overallAverage === null ? '' : ' / 5'}</span>
            </strong>
            <span className="text-[11px] text-[#aaa9b8]">Across this month’s check-ins</span>
          </div>
        </article>
      </section>

      <section className="grid grid-cols-[minmax(255px,.85fr)_minmax(410px,1.35fr)] items-start gap-4 max-[1120px]:grid-cols-[minmax(220px,.78fr)_minmax(385px,1.35fr)] max-[900px]:grid-cols-1 max-[680px]:gap-3">
        <article className="overflow-hidden rounded-[15px] border border-[#eeedf3] bg-white shadow-[0_4px_15px_#2c235408] max-[900px]:row-start-2 max-[680px]:row-start-1">
          <div className="flex flex-wrap items-end justify-between gap-3.5 px-[19px] pt-[19px] pb-4 max-[900px]:flex-nowrap max-[680px]:flex-wrap max-[680px]:items-start max-[680px]:px-[14px] max-[680px]:pt-[15px] max-[680px]:pb-[13px]">
            <div>
              <span className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">YOUR PEOPLE</span>
              <h2 className="mt-1 flex items-center gap-[9px] font-display text-lg font-extrabold tracking-[-.4px] text-[#323148]">Team members <span className="inline-grid min-w-[22px] h-[22px] place-items-center rounded-[7px] bg-[#f2f0ff] px-1.5 font-sans text-xs font-bold text-[#7867d3]">{EMPLOYEES.length}</span></h2>
            </div>
            <label className="flex h-[33px] min-w-[135px] items-center gap-1.5 rounded-lg border border-[#eeedf3] px-2 text-[#aaa9b8] max-[680px]:w-full">
              <Icon name="people" size={16} />
              <input
                className="w-full min-w-0 bg-transparent text-xs text-[#504f65] outline-none placeholder:text-[#aaa9b8]"
                aria-label="Search team members"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find someone..."
                value={search}
              />
            </label>
          </div>
          <div className="max-h-[620px] overflow-auto px-2.5 pb-2.5 max-[900px]:grid max-[900px]:max-h-[310px] max-[900px]:grid-cols-2 max-[680px]:block max-[680px]:max-h-[245px]">
            {filteredEmployees.map((employee) => {
              const latestReview = latestForEmployee(reviews, employee.id)
              const average = latestReview
                ? (
                    (latestReview.output_quality +
                      latestReview.attendance +
                      latestReview.teamwork) /
                    3
                  ).toFixed(1)
                : null
              const isReviewed = latestReview?.review_month.slice(0, 7) === currentMonth

              return (
                <button
                  aria-pressed={employee.id === selectedEmployeeId}
                  className={`flex min-h-[58px] w-full items-center gap-2.5 rounded-[10px] px-[9px] py-[7px] text-left transition-colors hover:bg-[#faf9fd] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b9b0ff] max-[680px]:min-h-[53px] ${employee.id === selectedEmployeeId ? 'bg-[#f5f3ff]' : 'bg-transparent'}`}
                  key={employee.id}
                  onClick={() => setSelectedEmployeeId(employee.id)}
                  type="button"
                >
                  <Avatar name={employee.name} size="medium" />
                  <span className="grid min-w-0 flex-1 gap-[3px]">
                    <strong className="overflow-hidden text-[13px] font-bold text-ellipsis whitespace-nowrap text-[#45445a]">{employee.name}</strong>
                    <small className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap text-[#a1a0b0]">{employee.department} · {employee.title}</small>
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs font-bold ${isReviewed ? 'text-[#9a8bdf]' : 'text-[#9997aa]'}`}>
                    {average ? (
                      <>
                        <Icon name="star" size={13} />
                        {average}
                      </>
                    ) : (
                      <span className="font-normal">—</span>
                    )}
                  </span>
                </button>
              )
            })}
            {filteredEmployees.length === 0 && (
              <div className="px-2.5 py-[22px] text-center text-[13px] text-[#9695a8]">No teammates match “{search}”.</div>
            )}
          </div>
        </article>

        <div className="grid min-w-0 gap-4 max-[900px]:row-start-1 max-[680px]:row-start-2 max-[680px]:gap-3">
          <article className="overflow-hidden rounded-[15px] border border-[#eeedf3] bg-white shadow-[0_4px_15px_#2c235408]">
            <div className="flex min-h-[75px] items-center justify-between gap-3.5 border-b border-[#f0eff5] px-[19px] pt-[19px] pb-4 max-[680px]:items-start max-[680px]:px-[14px] max-[680px]:pt-[15px] max-[680px]:pb-[13px] max-[390px]:gap-[5px]">
              <div>
                <span className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">MONTHLY CHECK-IN</span>
                <h2 className="mt-1 font-display text-lg font-extrabold tracking-[-.4px] text-[#323148]">{existingReview ? 'Update review' : 'New review'}</h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#68677b] max-[680px]:flex-col max-[680px]:items-end max-[680px]:gap-[5px] max-[680px]:text-[11px] max-[680px]:text-right">
                <Avatar name={selectedEmployee.name} size="small" />
                <span>{selectedEmployee.name}</span>
              </div>
            </div>

            <form className="px-[19px] pt-[17px] pb-[18px] max-[680px]:px-[14px] max-[680px]:py-[15px]" onSubmit={handleSubmit}>
              <label className="grid max-w-[180px] gap-[7px] text-xs font-bold text-[#4e4d63]">
                Review month
                <input
                  className="h-[39px] w-full rounded-[9px] border border-[#eae9f0] bg-white px-[11px] text-sm font-normal text-[#4c4b60] outline-none focus:border-[#9e91e5] focus:ring-[3px] focus:ring-[#8f7bea1f]"
                  max={currentMonth}
                  onChange={(event) => setMonth(event.target.value)}
                  required
                  type="month"
                  value={month}
                />
              </label>

              <div className="mt-[21px] mb-[9px] flex items-end justify-between gap-2.5 max-[680px]:flex-col max-[680px]:items-start">
                <div>
                  <h3 className="mb-[3px] text-[13px] font-bold text-[#48475d]">How did things go?</h3>
                  <p className="m-0 text-[11px] text-[#a1a0b0]">Rate each area from 1 to 5.</p>
                </div>
                <span className="text-right text-[11px] text-[#a1a0b0] max-[680px]:text-left">1 = needs focus · 5 = exceptional</span>
              </div>

              <div className="border-t border-[#f0eff5]">
                {scoreDimensions.map((dimension) => (
                  <div className="grid min-h-[69px] grid-cols-[minmax(105px,.8fr)_minmax(150px,1.2fr)] items-center gap-2.5 border-b border-[#f0eff5] max-[1120px]:grid-cols-[minmax(95px,.7fr)_minmax(145px,1.3fr)] max-[680px]:grid-cols-1 max-[680px]:gap-[5px] max-[680px]:py-2.5" key={dimension.key}>
                    <div className="grid gap-1">
                      <strong className="text-xs text-[#55546a]">{dimension.label}</strong>
                      <span className="text-[11px] text-[#aaa9b8]">{dimension.note}</span>
                    </div>
                    <RatingStars
                      label={dimension.label}
                      onChange={(score) =>
                        setScores((current) => ({ ...current, [dimension.key]: score }))
                      }
                      value={scores[dimension.key]}
                    />
                  </div>
                ))}
              </div>

              <label className="mt-[17px] grid gap-[7px] text-xs font-bold text-[#4e4d63]">
                Manager feedback
                <textarea
                  className="min-h-[82px] w-full resize-y rounded-[9px] border border-[#eae9f0] bg-white p-[11px] text-sm leading-[1.55] font-normal text-[#4c4b60] outline-none placeholder:text-[#b0afbd] focus:border-[#9e91e5] focus:ring-[3px] focus:ring-[#8f7bea1f]"
                  maxLength={1200}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Share a specific win, a thoughtful observation, or a next step…"
                  required
                  rows={4}
                  value={comment}
                />
                <span className="justify-self-end text-[11px] font-normal text-[#b0afbd]">{comment.length} / 1200</span>
              </label>

              {formError && (
                <div className="mt-2.5 flex items-center gap-[7px] text-xs leading-[1.45] text-[#c65a5d]" role="alert">
                  {formError}
                </div>
              )}
              {saveState === 'saved' && (
                <div className="mt-2.5 flex items-center gap-[7px] text-xs leading-[1.45] text-[#4d9b73]" role="status">
                  <Icon name="check" size={16} />
                  Check-in saved for {selectedEmployee.name}.
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-2.5 border-t border-[#f0eff5] pt-[13px] max-[680px]:flex-col max-[680px]:items-start">
                <span className="max-w-[190px] text-[11px] leading-[1.5] text-[#a2a1b1] max-[680px]:max-w-none">
                  {existingReview
                    ? 'A review already exists for this month; saving will update it.'
                    : 'Only one check-in per teammate each month.'}
                </span>
                <button
                  className="inline-flex min-h-[38px] items-center justify-center gap-[9px] rounded-[9px] bg-[#6d5bd0] px-3.5 text-xs font-bold text-white shadow-[0_4px_10px_#6d5bd021] transition hover:bg-[#5b49bd] hover:shadow-[0_5px_14px_#6d5bd033] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff] disabled:cursor-not-allowed disabled:opacity-60 max-[680px]:w-full"
                  disabled={saveState === 'saving' || Boolean(dataError)}
                  type="submit"
                >
                  {saveState === 'saving' ? 'Saving…' : existingReview ? 'Update check-in' : 'Save check-in'}
                  {saveState !== 'saving' && <Icon name="arrow" size={16} />}
                </button>
              </div>
            </form>
          </article>

          <article className="flex gap-3.5 overflow-hidden rounded-[15px] border border-[#e8e3ff] bg-[linear-gradient(115deg,#f8f6ff_0%,#fff_64%)] p-[18px] max-[680px]:gap-2.5 max-[680px]:p-3.5">
            <div className="grid size-[38px] shrink-0 place-items-center rounded-xl border border-[#e2dcff] bg-white text-[#826fdd] shadow-[0_3px_11px_#7664d214] max-[680px]:size-8">
              <Icon name="sparkles" size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2.5">
                <div>
                  <span className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">A LITTLE HELP FROM AI</span>
                  <h2 className="mt-1 font-display text-lg font-extrabold tracking-[-.4px] text-[#323148]">Team pulse</h2>
                </div>
                <span className="rounded-md border border-[#e5e0fa] px-[7px] py-[5px] text-[10px] font-bold tracking-[.7px] text-[#8477cb]">GEMINI</span>
              </div>
              <p className="mt-[9px] mb-3 max-w-[620px] text-xs leading-[1.55] text-[#88869d]">
                Find team-wide patterns and practical coaching opportunities from this month’s
                scores. Team-level averages are sent to Gemini, never names or comments.
              </p>
              {insight && (
                <div className="my-3 grid gap-[7px] rounded-[10px] border border-[#ede9fa] bg-white p-3" aria-live="polite">
                  {insight.split('\n').filter(Boolean).map((line, index) => (
                    <p className="m-0 text-xs leading-[1.55] text-[#67657d] before:mr-2 before:inline-block before:size-1.5 before:rounded-full before:bg-[#9d8de2] before:content-['']" key={`${index}-${line}`}>{line.replace(/^\s*[-*•]\s*/, '')}</p>
                  ))}
                </div>
              )}
              {insightError && (
                <div className="mb-[11px] text-[11px] leading-[1.5] text-[#c65a5d]" role="alert">{insightError}</div>
              )}
              {!isGeminiConfigured && (
                <div className="mb-[11px] text-[11px] leading-[1.5] text-[#8c89a0]">
                  Add <code className="rounded-[3px] bg-[#eeebf7] px-[3px] py-px text-[10px] text-[#6558ad]">VITE_GEMINI_API_KEY</code> to <code className="rounded-[3px] bg-[#eeebf7] px-[3px] py-px text-[10px] text-[#6558ad]">.env</code> to turn on team insights.
                </div>
              )}
              {isGeminiConfigured && !canGenerateTeamInsight && (
                <div className="mb-[11px] text-[11px] leading-[1.5] text-[#8c89a0]">
                  Add at least five check-ins this month to keep insights at a team level.
                </div>
              )}
              <button
                className="inline-flex min-h-[33px] items-center justify-center gap-[9px] rounded-[9px] border border-[#e2dcfa] bg-white px-[11px] text-xs font-bold text-[#6858bc] hover:bg-[#f5f2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9b0ff] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!isGeminiConfigured || !canGenerateTeamInsight || isGenerating}
                onClick={handleGenerateInsight}
                type="button"
              >
                <Icon name="sparkles" size={16} />
                {isGenerating ? 'Finding patterns…' : insight ? 'Refresh team insight' : 'Generate team insight'}
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}
