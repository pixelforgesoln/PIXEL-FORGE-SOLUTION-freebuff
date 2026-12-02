export type Role = 'admin' | 'employee'
export type AccountStatus = 'active' | 'suspended'

export type StaffUser = {
  id: string
  email: string
  name: string
  role: Role
  permissions: string[]
  status: AccountStatus
  mustChangePassword: boolean
  createdAt: number
  lastLoginAt: number | null
}

export type Lead = {
  id: string
  name: string
  email: string
  phone: string | null
  projectType: string | null
  budget: string | null
  message: string
  status: 'new' | 'contacted' | 'won' | 'lost'
  createdAt: number
}

export type ActivityEntry = {
  id: string
  actorEmail: string
  action: string
  detail: string | null
  createdAt: number
}

export type Overview = {
  leads: { total: number; new: number; won: number }
  team: { total: number; active: number } | null
}

export const LEAD_STATUSES = ['new', 'contacted', 'won', 'lost'] as const

export const PERMISSIONS = [
  { key: 'leads.view', label: 'View enquiries', hint: 'Read the enquiry inbox.' },
  { key: 'leads.manage', label: 'Update enquiries', hint: 'Move enquiries between statuses.' },
  { key: 'team.view', label: 'View team directory', hint: 'See colleagues and their roles.' },
  { key: 'activity.view', label: 'Read activity log', hint: 'Audit what staff have done.' },
] as const

export type PermissionKey = (typeof PERMISSIONS)[number]['key']
