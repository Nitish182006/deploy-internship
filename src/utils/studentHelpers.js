import {
  addDemoStudent,
  deleteDemoStudent,
  getDemoStudents,
  getDemoUser,
  isJsonResponse,
} from './demoApi'

export const STUDENTS_API_URL = '/api/students'

export async function loadStudentsRequest(
  signal,
  { onSuccess, onError, onComplete },
) {
  try {
    const response = await fetch(STUDENTS_API_URL, {
      signal,
      credentials: 'include',
    })

    if (!isJsonResponse(response) || (response.status === 401 && getDemoUser())) {
      onSuccess(getDemoStudents())
      return
    }

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`)
    }

    const data = await response.json()
    onSuccess(Array.isArray(data) ? data : [])
  } catch (err) {
    if (err.name === 'AbortError') return
    if (err instanceof TypeError) {
      onSuccess(getDemoStudents())
      return
    }
    onError(
      err.message || 'Unable to connect to the student directory service.',
    )
  } finally {
    if (!signal.aborted) {
      onComplete()
    }
  }
}

export async function addStudentRequest(student) {
  let response
  try {
    response = await fetch(STUDENTS_API_URL, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(student),
    })
  } catch {
    return addDemoStudent(student)
  }

  if (!isJsonResponse(response) || (response.status === 401 && getDemoUser())) {
    return addDemoStudent(student)
  }

  const data = await response.json()
  if (!response.ok) {
    throw new Error(
      data.details?.email ||
        data.details?.name ||
        data.error ||
        'Unable to add student.',
    )
  }

  return data
}

export async function deleteStudentRequest(studentId) {
  let response
  try {
    response = await fetch(`${STUDENTS_API_URL}/${studentId}`, {
      method: 'DELETE',
      credentials: 'include',
    })
  } catch {
    deleteDemoStudent(studentId)
    return
  }

  if (!isJsonResponse(response) || (response.status === 401 && getDemoUser())) {
    deleteDemoStudent(studentId)
    return
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'Unable to delete student.')
  }
}

const AVATAR_PALETTES = [
  { background: '#eef2ff', color: '#4338ca' },
  { background: '#ecfdf5', color: '#047857' },
  { background: '#fef3c7', color: '#b45309' },
  { background: '#fce7f3', color: '#be185d' },
  { background: '#e0f2fe', color: '#0369a1' },
  { background: '#f3e8ff', color: '#7e22ce' },
]

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'ST'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function getAvatarPalette(seed = 0) {
  const numericSeed =
    typeof seed === 'number'
      ? Math.abs(seed)
      : Array.from(String(seed)).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return AVATAR_PALETTES[numericSeed % AVATAR_PALETTES.length]
}

export function filterStudents(students, query) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return students

  return students.filter((student) => {
    const searchableFields = [
      student.name,
      student.email,
      student.username,
      student.phone,
      student.address?.city,
      student.company?.name,
    ]
    return searchableFields.some((field) =>
      String(field || '')
        .toLowerCase()
        .includes(normalized),
    )
  })
}

export function validateStudentForm({ name, email }) {
  const errors = {}
  const trimmedName = name.trim()
  const trimmedEmail = email.trim()

  if (!trimmedName) {
    errors.name = 'Full name is required.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. alex@university.edu).'
  }

  return errors
}
