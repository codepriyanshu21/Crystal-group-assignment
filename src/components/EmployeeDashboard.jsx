import { useMemo } from 'react'
import { formatMonth } from '../data/team.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

const dimensions = [
  { key: 'output_quality', label: 'Output quality' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'teamwork', label: 'Teamwork' },
]

function ScoreBadge({ score }) {
  return (
    <span className="inline-flex items-center gap-[5px] rounded-[7px] bg-[#fff8e9] px-2 py-1.5 text-xs font-extrabold text-[#b18a3d] max-[680px]:gap-[3px] max-[680px]:px-1.5 max-[680px]:py-[5px]">
      <Icon name="star" size={15} />
      {score.toFixed(1)}
      <small className="text-[10px] font-medium text-[#bbab83]">/ 5</small>
    </span>
  )
}

export default function EmployeeDashboard({ user, reviews }) {
  const employeeReviews = useMemo(
    () =>
      reviews
        .filter((review) => review.employee_id === user.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, user.id],
  )
  const latestReview = employeeReviews[0]
  const compositeAverage = employeeReviews.length
    ? employeeReviews.reduce(
        (sum, review) =>
          sum + review.output_quality + review.attendance + review.teamwork,
        0,
      ) /
      (employeeReviews.length * dimensions.length)
    : null

  return (
    <div>
      <div className="mb-[25px] flex items-end justify-between gap-[22px] max-[680px]:mb-[18px] max-[680px]:block">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-[1.16px] text-[#8e8da1]">
            <span className="inline-block h-0.5 w-[18px] rounded bg-[#9c8ce8]" />
            YOUR GROWTH, OVER TIME
          </div>
          <h1 className="mt-[9px] mb-[5px] font-display text-[clamp(26px,3vw,32px)] font-extrabold tracking-[-1.3px] text-[#24233a] max-[680px]:mt-2 max-[680px]:text-[27px]">Your check-ins</h1>
          <p className="m-0 text-sm text-[#8e8da0] max-[680px]:max-w-[300px] max-[680px]:text-[13px] max-[680px]:leading-[1.55]">A place to reflect on your progress and the feedback you’ve received.</p>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-[#eeedf3] bg-white px-3 py-2 max-[680px]:mt-[15px] max-[680px]:w-max">
          <Avatar name={user.name} size="large" />
          <div className="grid gap-[3px]">
            <strong className="text-xs text-[#4c4b60]">{user.name}</strong>
            <span className="text-[11px] text-[#9b9aaa]">{user.title} · {user.department}</span>
          </div>
        </div>
      </div>

      {employeeReviews.length ? (
        <>
          <section className="mb-[30px] grid grid-cols-[1.2fr_1fr] gap-3.5 max-[680px]:mb-6 max-[680px]:grid-cols-1 max-[680px]:gap-[9px]">
            <article className="flex min-h-[113px] items-start gap-[13px] rounded-[14px] border border-[#eeedf3] bg-white p-[19px] shadow-[0_4px_14px_#2c235408] max-[680px]:min-h-[90px] max-[680px]:p-[15px]">
              <div className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[#f0edff] text-[#7765d3]">
                <Icon name="trend" size={19} />
              </div>
              <div className="grid gap-[3px]">
                <span className="text-xs font-semibold text-[#88879a]">Average across your check-ins</span>
                <strong className="font-display text-[25px] font-extrabold tracking-[-.8px] text-[#333249]">{compositeAverage.toFixed(1)}<small className="font-sans text-sm font-medium tracking-normal text-[#a09faf]"> / 5</small></strong>
                <span className="text-[11px] text-[#aaa9b8]">Based on {employeeReviews.length} monthly reviews</span>
              </div>
            </article>
            <article className="flex min-h-[113px] items-start gap-[13px] rounded-[14px] border border-[#eeedf3] bg-white p-[19px] shadow-[0_4px_14px_#2c235408] max-[680px]:min-h-[90px] max-[680px]:p-[15px]">
              <div className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[#fff1e9] text-[#da8c5a]">
                <Icon name="calendar" size={19} />
              </div>
              <div className="grid gap-[3px]">
                <span className="text-xs font-semibold text-[#88879a]">Most recent check-in</span>
                <strong className="my-[3px] font-display text-[17px] font-extrabold tracking-[-.4px] text-[#39384e]">{formatMonth(latestReview.review_month.slice(0, 7))}</strong>
                <span className="text-[11px] text-[#aaa9b8]">Your latest manager feedback</span>
              </div>
            </article>
          </section>

          <section className="max-w-[920px]">
            <div className="mb-4 flex items-end justify-between gap-[15px] max-[680px]:mb-3">
              <div>
                <span className="text-[11px] font-bold tracking-[.8px] text-[#a1a0b2]">YOUR HISTORY</span>
                <h2 className="mt-1.5 mb-0 font-display text-[21px] font-extrabold tracking-[-.4px] text-[#323148] max-[680px]:text-[19px]">Feedback timeline</h2>
              </div>
              <span className="text-xs text-[#9998a9] max-[680px]:text-[11px]">{employeeReviews.length} check-ins</span>
            </div>
            <div className="grid gap-0">
              {employeeReviews.map((review, index) => {
                const average =
                  (review.output_quality + review.attendance + review.teamwork) / dimensions.length

                return (
                  <article className="grid grid-cols-[24px_minmax(0,1fr)] gap-3 max-[680px]:grid-cols-[15px_minmax(0,1fr)] max-[680px]:gap-2" key={review.id || `${review.review_month}-${index}`}>
                    <div className="flex flex-col items-center" aria-hidden="true">
                      <span className={`z-10 mt-5 size-[11px] shrink-0 rounded-full border-[3px] bg-white ${index === 0 ? 'border-[#8878dc] bg-[#8878dc] shadow-[0_0_0_4px_#f0edff]' : 'border-[#e5e2ef]'}`} />
                      {index !== employeeReviews.length - 1 && <span className="min-h-[calc(100%-20px)] w-px flex-1 bg-[#e9e7ef]" />}
                    </div>
                    <div className="mb-[13px] min-w-0 rounded-[13px] border border-[#eeedf3] bg-white px-[18px] pt-4 pb-[17px] shadow-[0_3px_12px_#2c235406] max-[680px]:mb-2.5 max-[680px]:px-3 max-[680px]:py-[13px] max-[390px]:px-2.5">
                      <div className="mb-4 flex items-center justify-between gap-3 max-[680px]:items-start">
                        <div className="flex flex-wrap items-center gap-2.5 max-[680px]:flex-col max-[680px]:items-start max-[680px]:gap-1">
                          <span className="font-display text-[15px] font-extrabold text-[#39384e]">{formatMonth(review.review_month.slice(0, 7))}</span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#aaa9b8]">
                            <Icon name="clock" size={13} />
                            {new Date(review.created_at).toLocaleDateString('en', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <ScoreBadge score={average} />
                      </div>

                      <div className="grid grid-cols-3 gap-[13px] border-b border-[#f0eff5] pb-4 max-[680px]:grid-cols-1 max-[680px]:gap-2.5 max-[680px]:pb-[13px]">
                        {dimensions.map((dimension) => (
                          <div className="grid gap-2 max-[680px]:grid-cols-[minmax(100px,.8fr)_minmax(80px,1fr)] max-[680px]:items-center max-[680px]:gap-2" key={dimension.key}>
                            <div className="flex items-center justify-between gap-[5px]">
                              <span className="text-xs text-[#8f8ea0]">{dimension.label}</span>
                              <strong className="text-xs text-[#5b5972]">{review[dimension.key]}<small className="text-[10px] font-medium text-[#b1afbd]"> / 5</small></strong>
                            </div>
                            <div
                              className="h-[5px] overflow-hidden rounded-[5px] bg-[#f0eff5] max-[680px]:h-1"
                              aria-label={`${dimension.label}: ${review[dimension.key]} out of 5`}
                            >
                              <span className="block h-full rounded-[inherit] bg-gradient-to-r from-[#b1a4f0] to-[#7866d6]" style={{ width: `${review[dimension.key] * 20}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-[13px]">
                        <div className="flex items-center gap-[7px] text-xs font-bold text-[#77758b]">
                          <span className="grid size-[23px] place-items-center rounded-[7px] bg-[#f1efff] text-[#7866d1]"><Icon name="message" size={14} /></span>
                          <span>Manager feedback</span>
                        </div>
                        <p className="mt-2 mb-0 text-xs leading-[1.65] whitespace-pre-wrap text-[#747387] max-[680px]:mt-2">{review.comment}</p>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        </>
      ) : (
        <section className="grid min-h-[280px] justify-items-center content-center rounded-[15px] border border-[#eeedf3] bg-white p-8 text-center">
          <div className="mb-[13px] grid size-[49px] place-items-center rounded-[15px] bg-[#f1efff] text-[#7765d3]"><Icon name="calendar" size={23} /></div>
          <h2 className="mb-1.5 font-display text-lg font-extrabold text-[#35344a]">Your story starts here</h2>
          <p className="mb-0 max-w-80 text-[13px] leading-[1.6] text-[#9695a5]">Your monthly check-ins and manager feedback will appear here once they’re shared.</p>
        </section>
      )}
    </div>
  )
}
