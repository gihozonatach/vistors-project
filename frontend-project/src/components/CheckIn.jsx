import { useState } from 'react'
import API, { authHeaders } from '../api'

export default function CheckIn() {
  const [form, setForm] = useState({ vin_name: '', purpose: '' })
  const [msg, setMsg] = useState({ text: '', ok: null })
  const [activeError, setActiveError] = useState('')
  const [loading, setLoading] = useState(false)

  const checkActive = async (name) => {
    if (!name.trim()) return
    try {
      const res = await fetch(`${API}/visitor/check/${encodeURIComponent(name.trim())}`, {
        headers: authHeaders(),
      })
      const data = await res.json()
      setActiveError(data.active ? `"${name.trim()}" is already checked in and has not checked out yet.` : '')
    } catch {
      setActiveError('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg({ text: '', ok: null })
    try {
      const checkRes = await fetch(`${API}/visitor/check/${encodeURIComponent(form.vin_name.trim())}`, {
        headers: authHeaders(),
      })
      const checkData = await checkRes.json()
      if (checkData.active) {
        setActiveError(`"${form.vin_name.trim()}" is already checked in and has not checked out yet.`)
        setLoading(false)
        return
      }

      const res = await fetch(`${API}/visitor/checkin`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(form),
      })
      const data = await res.json()
      setMsg({ text: data.message, ok: res.ok })
      if (res.ok) {
        setForm({ vin_name: '', purpose: '' })
        setActiveError('')
      }
    } catch {
      setMsg({ text: 'Network error. Please check your connection and try again.', ok: false })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-5">Register Visitor Check-In</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Visitor Name</label>
          <input
            type="text" placeholder="Full name" required
            value={form.vin_name}
            onChange={(e) => { setForm({ ...form, vin_name: e.target.value }); setActiveError(''); setMsg({ text: '', ok: null }) }}
            onBlur={(e) => checkActive(e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 ${
              activeError ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-500'
            }`}
          />
          {activeError && (
            <div className="mt-2 flex items-start gap-2 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg">
              <span className="text-red-500 mt-0.5">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-.75-11.25a.75.75 0 011.5 0v4.5a.75.75 0 01-1.5 0v-4.5zm.75 7.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd"/>
                </svg>
              </span>
              <p className="text-sm text-red-700 font-medium">{activeError}</p>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Purpose of Visit</label>
          <input
            type="text" placeholder="e.g. Meeting, Delivery" required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg transition text-sm"
        >
          {loading ? 'Processing...' : 'Check In'}
        </button>
      </form>

      {msg.text && (
        <div className={`mt-4 flex items-start gap-2 px-4 py-3 rounded-lg text-sm font-medium ${
          msg.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          <span>{msg.ok ? '✅' : '🚫'}</span>
          <span>{msg.text}</span>
        </div>
      )}
    </div>
  )
}
