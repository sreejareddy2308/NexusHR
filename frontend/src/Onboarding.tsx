import { useCallback, useEffect, useState } from 'react'
import api from './api'
import './Onboarding.css'

interface Employee {
  id: number
  employeeName: string
  email: string
  department?: string
  jobTitle?: string
}

interface OnboardingTask {
  id: number
  taskName: string
  mandatory: boolean
  status: 'PENDING' | 'COMPLETED'
}

interface OnboardingRecord {
  id: number
  employee: Employee
  joiningDate: string
  status: 'IN_PROGRESS' | 'COMPLETED'
  createdAt: string
  completedAt: string | null
  tasks: OnboardingTask[]
}

interface Progress {
  onboardingId: number
  employeeId: number
  status: string
  totalTasks: number
  completedTasks: number
  progressPercentage: number
}

export default function Onboarding() {
  const [records, setRecords] = useState<OnboardingRecord[]>([])
  const [selected, setSelected] = useState<OnboardingRecord | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)

  const [employeeId, setEmployeeId] = useState('')
  const [joiningDate, setJoiningDate] = useState('')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadRecords = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/onboarding')
      setRecords(Array.isArray(response.data) ? response.data : [])
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load onboarding records.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const loadDetails = async (id: number) => {
    try {
      setError('')
      setSuccess('')

      const [detailsResponse, progressResponse] = await Promise.all([
        api.get(`/onboarding/${id}`),
        api.get(`/onboarding/${id}/progress`)
      ])

      setSelected(detailsResponse.data)
      setProgress(progressResponse.data)
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load onboarding details.'
      )
    }
  }

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const createOnboarding = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!employeeId || !joiningDate) {
      setError('Please enter employee ID and joining date.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await api.post('/onboarding', {
        employeeId: Number(employeeId),
        joiningDate
      })

      setSuccess('Employee onboarding created successfully.')
      setEmployeeId('')
      setJoiningDate('')

      await loadRecords()
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to create onboarding. Check employee ID and existing onboarding records.'
      )
    } finally {
      setSaving(false)
    }
  }

  const updateTask = async (
    taskId: number,
    status: 'PENDING' | 'COMPLETED'
  ) => {
    if (!selected) return

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await api.patch(
        `/onboarding/${selected.id}/tasks/${taskId}`,
        { status }
      )

      await loadDetails(selected.id)
      await loadRecords()

      setSuccess('Onboarding task updated successfully.')
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to update onboarding task.'
      )
    } finally {
      setSaving(false)
    }
  }

  const completeOnboarding = async () => {
    if (!selected) return

    if (!window.confirm('Are you sure you want to complete this onboarding?')) {
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await api.patch(`/onboarding/${selected.id}/complete`)

      await loadDetails(selected.id)
      await loadRecords()

      setSuccess('Employee onboarding completed successfully.')
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to complete onboarding. Check that all mandatory tasks are completed.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="onboarding-page">

      <div className="onboarding-heading">
        <div>
          <span className="onboarding-eyebrow">EMPLOYEE LIFECYCLE</span>
          <h2>Employee Onboarding</h2>
          <p>Manage new employee onboarding and track task completion.</p>
        </div>

        <button
          className="onboarding-refresh"
          onClick={loadRecords}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="onboarding-alert error">{error}</div>
      )}

      {success && (
        <div className="onboarding-alert success">{success}</div>
      )}

      <section className="onboarding-create-card">
        <h3>Create New Onboarding</h3>

        <form onSubmit={createOnboarding} className="onboarding-form">
          <div className="onboarding-field">
            <label htmlFor="onboarding-employee-id">Employee ID</label>
            <input
              id="onboarding-employee-id"
              type="number"
              min="1"
              value={employeeId}
              onChange={e => setEmployeeId(e.target.value)}
              placeholder="Enter employee ID"
              required
            />
          </div>

          <div className="onboarding-field">
            <label htmlFor="onboarding-joining-date">Joining Date</label>
            <input
              id="onboarding-joining-date"
              type="date"
              value={joiningDate}
              onChange={e => setJoiningDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={saving}>
            {saving ? 'Processing...' : 'Create Onboarding'}
          </button>
        </form>
      </section>

      <section className="onboarding-records-card">
        <div className="onboarding-section-heading">
          <div>
            <h3>Onboarding Records</h3>
            <p>View and manage employee onboarding activities.</p>
          </div>
          <span className="onboarding-count">
            {records.length} Records
          </span>
        </div>

        {loading && <p className="onboarding-message">Loading records...</p>}

        {!loading && records.length === 0 && (
          <p className="onboarding-message">
            No onboarding records found.
          </p>
        )}

        {records.length > 0 && (
          <div className="onboarding-table-wrapper">
            <table className="onboarding-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {records.map(record => {
                  const completed = record.tasks?.filter(
                    task => task.status === 'COMPLETED'
                  ).length || 0

                  const total = record.tasks?.length || 0
                  const percentage = total
                    ? Math.round((completed / total) * 100)
                    : 0

                  return (
                    <tr key={record.id}>
                      <td>
                        <strong>{record.employee?.employeeName || `Employee ${record.employee?.id ?? 'Unknown'}`}</strong>
                        <small>{record.employee?.email || ''}</small>
                      </td>
                      <td>{record.employee?.department || '—'}</td>
                      <td>{record.joiningDate}</td>
                      <td>
                        <span className={`onboarding-status ${record.status.toLowerCase()}`}>
                          {record.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <div className="onboarding-progress-cell">
                          <div className="onboarding-progress-track">
                            <div
                              className="onboarding-progress-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <small>{percentage}%</small>
                        </div>
                      </td>
                      <td>
                        <button
                          className="onboarding-view-button"
                          onClick={() => loadDetails(record.id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <section className="onboarding-details-card">
          <div className="onboarding-section-heading">
            <div>
              <h3>Onboarding Details</h3>
              <p>
                {selected.employee?.employeeName} · Employee ID: {selected.employee?.id}
              </p>
            </div>

            <button
              className="onboarding-close"
              onClick={() => {
                setSelected(null)
                setProgress(null)
              }}
            >
              Close
            </button>
          </div>

          <div className="onboarding-detail-summary">
            <div>
              <span>Status</span>
              <strong>{selected.status.replace('_', ' ')}</strong>
            </div>
            <div>
              <span>Joining Date</span>
              <strong>{selected.joiningDate}</strong>
            </div>
            <div>
              <span>Completed Tasks</span>
              <strong>
                {progress?.completedTasks ?? 0} / {progress?.totalTasks ?? selected.tasks.length}
              </strong>
            </div>
            <div>
              <span>Progress</span>
              <strong>{progress?.progressPercentage ?? 0}%</strong>
            </div>
          </div>

          <div className="onboarding-detail-progress">
            <div
              className="onboarding-progress-fill"
              style={{
                width: `${progress?.progressPercentage ?? 0}%`
              }}
            />
          </div>

          <h4>Onboarding Tasks</h4>

          <div className="onboarding-task-list">
            {selected.tasks.map(task => (
              <div className="onboarding-task" key={task.id}>
                <div>
                  <strong>{task.taskName}</strong>
                  <small>
                    {task.mandatory ? 'Mandatory' : 'Optional'}
                  </small>
                </div>

                <div className="onboarding-task-action">
                  <span className={`onboarding-status ${task.status.toLowerCase()}`}>
                    {task.status}
                  </span>

                  {selected.status === 'IN_PROGRESS' && (
                    <button
                      disabled={saving}
                      onClick={() =>
                        updateTask(
                          task.id,
                          task.status === 'COMPLETED'
                            ? 'PENDING'
                            : 'COMPLETED'
                        )
                      }
                    >
                      {task.status === 'COMPLETED'
                        ? 'Mark Pending'
                        : 'Mark Completed'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {selected.status === 'IN_PROGRESS' && (
            <button
              className="onboarding-complete-button"
              disabled={
                saving ||
                selected.tasks.some(
                  task => task.mandatory && task.status !== 'COMPLETED'
                )
              }
              onClick={completeOnboarding}
            >
              {saving ? 'Processing...' : 'Complete Onboarding'}
            </button>
          )}

          {selected.completedAt && (
            <p className="onboarding-completed-date">
              Completed on: {new Date(selected.completedAt).toLocaleString()}
            </p>
          )}
        </section>
      )}
    </div>
  )
}



