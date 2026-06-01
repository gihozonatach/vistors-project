import { useState } from 'react'
import API, { authHeaders } from '../api'

export default function CheckIn() {
  const [form, setForm] = useState({ vin_name: '', purpose: '' })
  const [msg, setMsg] = useState({ text: '', ok: null })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API}/visitor/checkin`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setMsg({ text: data.message, ok: res.ok })
    if (res.ok) setForm({ vin_name: '', purpose: '' })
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
            onChange={(e) => setForm({ ...form, vin_name: e.target.value })}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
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
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg transition text-sm">
          Check In
        </button>
      </form>
      {msg.text && (
        <p className={`mt-4 text-sm ${msg.ok ? 'text-green-600' : 'text-red-500'}`}>{msg.text}</p>
      )}
    </div>
  )
}
