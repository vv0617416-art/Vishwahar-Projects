import { useAuth } from '../context/AuthContext'
import {
  BriefcaseBusiness,
  Users,
  FileText,
  CalendarDays,
} from 'lucide-react'

function DashboardHome({ role }) {
  const { user } = useAuth()

  const descriptions = {
    Admin: 'Manage users and oversee recruitment activities.',
    Recruiter: 'Manage job postings, applications and interviews.',
    Candidate: 'Explore job opportunities and track your applications.',
  }

  const cards = {
    Admin: [
      { title: 'User Management', icon: Users, description: 'Manage platform users' },
      { title: 'Job Management', icon: BriefcaseBusiness, description: 'Monitor published jobs' },
    ],
    Recruiter: [
      { title: 'My Jobs', icon: BriefcaseBusiness, description: 'Manage your job postings' },
      { title: 'Applications', icon: FileText, description: 'Review candidate applications' },
      { title: 'Interviews', icon: CalendarDays, description: 'Manage scheduled interviews' },
    ],
    Candidate: [
      { title: 'Browse Jobs', icon: BriefcaseBusiness, description: 'Explore available jobs' },
      { title: 'My Applications', icon: FileText, description: 'Track your applications' },
      { title: 'Interviews', icon: CalendarDays, description: 'View interview schedules' },
    ],
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome, {user?.name || role}!
        </h1>

        <p className="mt-2 text-slate-500">
          {descriptions[role]}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards[role]?.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <Icon size={24} />
              </div>

              <h2 className="font-semibold text-slate-800">
                {card.title}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {card.description}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DashboardHome