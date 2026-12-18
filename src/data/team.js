const employeeNames = [
  'Maya Chen',
  'Ethan Brooks',
  'Olivia Patel',
  'Noah Williams',
  'Ava Thompson',
  'Liam Garcia',
  'Sophia Kim',
  'Lucas Rivera',
  'Isabella Moore',
  'Mason Lee',
  'Mia Johnson',
  'James Clark',
  'Amelia Davis',
  'Benjamin Hall',
  'Charlotte Wright',
  'Henry Young',
  'Harper Scott',
  'Daniel Green',
  'Evelyn Baker',
  'Sebastian Adams',
]

const roles = [
  'Product designer',
  'Software engineer',
  'Customer success',
  'Marketing manager',
  'Data analyst',
  'Operations specialist',
]

const departments = ['Product', 'Engineering', 'Customer', 'Marketing', 'Operations']

export const EMPLOYEES = employeeNames.map((name, index) => ({
  id: `employee-${String(index + 1).padStart(2, '0')}`,
  name,
  email: `employee${String(index + 1).padStart(2, '0')}@crystalgroup.team`,
  password: 'welcome2026',
  title: roles[index % roles.length],
  department: departments[index % departments.length],
}))

export const MANAGER_ACCOUNT = {
  id: 'manager-01',
  name: 'Jordan Lee',
  email: 'manager@crystalgroup.team',
  password: 'crystal2026',
  title: 'People manager',
  role: 'manager',
}

export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function getMonthKeyOffset(offset) {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() + offset)
  return getMonthKey(date)
}

export function monthKeyToDate(monthKey) {
  return `${monthKey}-01`
}

export function formatMonth(monthKey) {
  if (!monthKey) return 'No check-ins yet'
  return new Date(`${monthKey}-01T12:00:00`).toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  })
}

const demoComments = [
  'You brought a thoughtful, dependable approach to the work this month. Keep sharing your perspective early in projects.',
  'Strong progress and a positive presence across the team. Next month, make space to document what you learn along the way.',
  'Your follow-through made a real difference. A useful next step is to flag blockers sooner so we can solve them together.',
  'A steady month with good collaboration. Let’s identify one stretch opportunity that helps you build on this momentum.',
]

export function createDemoReviews() {
  return EMPLOYEES.flatMap((employee, employeeIndex) =>
    [-3, -2, -1].map((monthOffset, reviewIndex) => {
      const month = getMonthKeyOffset(monthOffset)
      const seed = employeeIndex + reviewIndex
      return {
        id: `${employee.id}-${month}`,
        employee_id: employee.id,
        employee_name: employee.name,
        review_month: monthKeyToDate(month),
        output_quality: 3 + ((seed + 1) % 3),
        attendance: 3 + ((seed + 2) % 3),
        teamwork: 3 + (seed % 3),
        comment: demoComments[(employeeIndex + reviewIndex) % demoComments.length],
        created_at: new Date(`${month}-15T12:00:00`).toISOString(),
      }
    }),
  )
}
