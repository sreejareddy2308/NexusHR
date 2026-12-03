import { useCallback, useEffect, useState } from 'react'
import api from './api'
import './HRMyAttendance.css'

interface Attendance {
  id: number
  employeeId: number
  attendanceDate: string
  checkIn: string | null
  checkOut: string | null
  status: string
  workingMinutes: number | null
  overtimeMinutes: number | null
  lateArrival: boolean
  earlyDeparture: boolean
}

function getToday(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatTime(value: string | null): string {
  if (!value) return '--'
  const parts = value.split(':')
  const hour = Number(parts[0])
  const minute = parts[1] || '00'

  if (Number.isNaN(hour)) return value

  const period = hour >= 12 ? 'PM' : 'AM'
  const formattedHour = hour % 12 || 12

  return `${formattedHour}:${minute} ${period}`
}

function formatMinutes(value: number | null): string {
  if (value === null || value === undefined) return '--'

  const hours = Math.floor(value / 60)
  const minutes = value % 60

  return `${hours}h ${minutes}m`
}

function formatDate(value: string): string {
  if (!value) return '--'

  const [year, month, day] = value.split('-')
  return `${day}-${month}-${year}`
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string
            error?: string
          }
        }
      }
    ).response

    return (
      response?.data?.message ||
      response?.data?.error ||
      'The attendance request could not be completed.'
    )
  }

  return 'Unable to connect to the server. Please try again.'
}

export default function HRMyAttendance() {
  const [records, setRecords] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const today = getToday()

  const loadAttendance = useCallback(async () => {
    try {
      setError('')
      const response = await api.get<Attendance[]>('/attendance/hr/me')

      const sortedRecords = [...response.data].sort((a, b) =>
        b.attendanceDate.localeCompare(a.attendanceDate)
      )

      setRecords(sortedRecords)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAttendance()
  }, [loadAttendance])

  const todayRecord = records.find(
    (record) => record.attendanceDate === today
  )

  const handleCheckIn = async () => {
    setActionLoading(true)
    setError('')
    setSuccess('')

    try {
      await api.post('/attendance/hr/me/check-in')
      setSuccess('Your check-in has been recorded successfully.')
      await loadAttendance()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const handleCheckOut = async () => {
    setActionLoading(true)
    setError('')
    setSuccess('')

    try {
      await api.put('/attendance/hr/me/check-out')
      setSuccess('Your check-out has been recorded successfully.')
      await loadAttendance()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const checkedIn = Boolean(todayRecord?.checkIn)
  const checkedOut = Boolean(todayRecord?.checkOut)

  if (loading) {
    return (
      <div className="hr-my-attendance-page">
        <div className="hr-attendance-loading">
          Loading your attendance...
        </div>
      </div>
    )
  }

  return (
    <div className="hr-my-attendance-page">
      <div className="hr-my-attendance-header">
        <div>
          <h2>My Attendance</h2>
          <p>Record and review your personal attendance.</p>
        </div>

        <div className="hr-attendance-today">
          <span>Today's Date</span>
          <strong>{formatDate(today)}</strong>
        </div>
      </div>

      {error && (
        <div className="hr-attendance-message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="hr-attendance-message success" role="status">
          {success}
        </div>
      )}

      <section className="hr-attendance-action-card">
        <div className="hr-attendance-action-heading">
          <div>
            <h3>Today's Attendance</h3>
            <p>Use the buttons below to record your working hours.</p>
          </div>

          <span
            className={`hr-attendance-status ${
              checkedOut
                ? 'completed'
                : checkedIn
                  ? 'in-progress'
                  : 'not-started'
            }`}
          >
            {checkedOut
              ? 'Completed'
              : checkedIn
                ? 'Checked In'
                : 'Not Started'}
          </span>
        </div>

        <div className="hr-attendance-times">
          <div className="hr-attendance-time-box">
            <span>Check-in Time</span>
            <strong>
              {formatTime(todayRecord?.checkIn ?? null)}
            </strong>
          </div>

          <div className="hr-attendance-time-box">
            <span>Check-out Time</span>
            <strong>
              {formatTime(todayRecord?.checkOut ?? null)}
            </strong>
          </div>
        </div>

        <div className="hr-attendance-actions">
          <button
            type="button"
            className="hr-attendance-check-in"
            onClick={handleCheckIn}
            disabled={actionLoading || checkedIn}
          >
            {actionLoading && !checkedIn
              ? 'Processing...'
              : checkedIn
                ? 'Already Checked In'
                : 'Check In'}
          </button>

          <button
            type="button"
            className="hr-attendance-check-out"
            onClick={handleCheckOut}
            disabled={actionLoading || !checkedIn || checkedOut}
          >
            {actionLoading && checkedIn && !checkedOut
              ? 'Processing...'
              : checkedOut
                ? 'Already Checked Out'
                : 'Check Out'}
          </button>
        </div>

        {todayRecord && (
          <div className="hr-attendance-today-summary">
            <span>
              Working Hours:{' '}
              <strong>{formatMinutes(todayRecord.workingMinutes)}</strong>
            </span>
            <span>
              Overtime:{' '}
              <strong>{formatMinutes(todayRecord.overtimeMinutes)}</strong>
            </span>
            <span>
              Late Arrival:{' '}
              <strong>{todayRecord.lateArrival ? 'Yes' : 'No'}</strong>
            </span>
          </div>
        )}
      </section>

      <section className="hr-attendance-history">
        <div className="hr-attendance-history-heading">
          <div>
            <h3>Attendance History</h3>
            <p>Your previously recorded attendance details.</p>
          </div>

          <button
            type="button"
            className="hr-attendance-refresh"
            onClick={() => void loadAttendance()}
            disabled={actionLoading}
          >
            Refresh
          </button>
        </div>

        {records.length === 0 ? (
          <div className="hr-attendance-empty">
            No attendance records found.
          </div>
        ) : (
          <div className="hr-attendance-table-wrapper">
            <table className="hr-attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Working Hours</th>
                  <th>Overtime</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDate(record.attendanceDate)}</td>
                    <td>{formatTime(record.checkIn)}</td>
                    <td>{formatTime(record.checkOut)}</td>
                    <td>{formatMinutes(record.workingMinutes)}</td>
                    <td>{formatMinutes(record.overtimeMinutes)}</td>
                    <td>
                      <span className="hr-attendance-table-status">
                        {record.status || '--'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
