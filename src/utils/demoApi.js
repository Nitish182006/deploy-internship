const DEMO_USER_KEY = 'scholarhub_demo_user'
const DEMO_STUDENTS_KEY = 'scholarhub_demo_students'

const DEMO_ACCOUNTS = [
  {
    email: 'admin@scholarhub.com',
    password: 'Admin123!',
    user: {
      id: 'demo-admin',
      name: 'Admin User',
      email: 'admin@scholarhub.com',
      role: 'admin',
    },
  },
  {
    email: 'student@scholarhub.com',
    password: 'Student123!',
    user: {
      id: 'demo-student',
      name: 'Student User',
      email: 'student@scholarhub.com',
      role: 'student',
    },
  },
]

const DEFAULT_DEMO_STUDENTS = [
  {
    id: 1,
    name: 'Aarav Sharma',
    username: 'aarav.sharma',
    email: 'aarav.sharma@scholarhub.edu',
    phone: '+91 98765 43210',
    address: { city: 'Bengaluru' },
    company: { name: 'Computer Science' },
    website: 'scholarhub.edu/aarav',
  },
  {
    id: 2,
    name: 'Meera Nair',
    username: 'meera.nair',
    email: 'meera.nair@scholarhub.edu',
    phone: '+91 98450 11223',
    address: { city: 'Kochi' },
    company: { name: 'Data Science' },
    website: 'scholarhub.edu/meera',
  },
  {
    id: 3,
    name: 'Rohan Verma',
    username: 'rohan.verma',
    email: 'rohan.verma@scholarhub.edu',
    phone: '+91 99100 55667',
    address: { city: 'Delhi' },
    company: { name: 'Artificial Intelligence' },
    website: 'scholarhub.edu/rohan',
  },
  {
    id: 4,
    name: 'Priya Iyer',
    username: 'priya.iyer',
    email: 'priya.iyer@scholarhub.edu',
    phone: '+91 97890 33445',
    address: { city: 'Chennai' },
    company: { name: 'Information Technology' },
    website: 'scholarhub.edu/priya',
  },
  {
    id: 5,
    name: 'Kabir Patel',
    username: 'kabir.patel',
    email: 'kabir.patel@scholarhub.edu',
    phone: '+91 98250 77889',
    address: { city: 'Ahmedabad' },
    company: { name: 'Electronics & Comm.' },
    website: 'scholarhub.edu/kabir',
  },
  {
    id: 6,
    name: 'Ananya Rao',
    username: 'ananya.rao',
    email: 'ananya.rao@scholarhub.edu',
    phone: '+91 96630 99001',
    address: { city: 'Hyderabad' },
    company: { name: 'Cybersecurity' },
    website: 'scholarhub.edu/ananya',
  },
]

export function isJsonResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  return contentType.includes('application/json')
}

export function getDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function demoLogin(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const match = DEMO_ACCOUNTS.find(
    (account) =>
      account.email === normalizedEmail && account.password === password,
  )
  if (!match) {
    throw new Error('Invalid email or password.')
  }
  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(match.user))
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
  return match.user
}

export function clearDemoUser() {
  try {
    localStorage.removeItem(DEMO_USER_KEY)
  } catch {
    // Ignore storage errors.
  }
}

export function getDemoStudents() {
  try {
    const raw = localStorage.getItem(DEMO_STUDENTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
    localStorage.setItem(
      DEMO_STUDENTS_KEY,
      JSON.stringify(DEFAULT_DEMO_STUDENTS),
    )
    return DEFAULT_DEMO_STUDENTS
  } catch {
    return DEFAULT_DEMO_STUDENTS
  }
}

export function addDemoStudent(student) {
  const current = getDemoStudents()
  const nextId =
    current.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
  const created = {
    ...student,
    id: nextId,
    username:
      student.username ||
      student.email?.split('@')[0] ||
      `student.${nextId}`,
    address: student.address || { city: student.city || 'Campus' },
    company: student.company || { name: student.department || 'General Studies' },
    isLocal: true,
  }
  const updated = [created, ...current]
  try {
    localStorage.setItem(DEMO_STUDENTS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage errors.
  }
  return created
}

export function deleteDemoStudent(studentId) {
  const updated = getDemoStudents().filter(
    (student) => student.id !== studentId,
  )
  try {
    localStorage.setItem(DEMO_STUDENTS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage errors.
  }
}
