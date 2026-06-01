import { useState, useEffect } from 'react'
import API, { authHeaders } from '../api'

export default function CheckOut() {
  const [visitors, setVisitors] = useState([])
  const [msg, setMsg] = useState({ text: '', ok: null })

  const loadActive = async () => {
    const res = await fetch(`${API}/visitor/active`, { headers: authHeaders() })
    setVisitors(await res.json())
  }

  useEffect(() => { loadActive() }, [])

  const handleCheckOut = async (vin_id) => {
    const res = await fetch(`${API}/visitor/checkout`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ vin_id }),
    })
    const data = await res.json()
    setMsg({ text: data.message, ok: res.ok })
    if (res.ok) loadActive()
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-5">Active Visitors</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              {['#', 'Name', 'Purpose', 'Time In', 'Action'].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visitors.length === 0 ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">No active visitors</td></tr>
            ) : visitors.map((v, i) => (
              <tr key={v.vin_id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{v.vin_name}</td>
                <td className="px-4 py-3 text-gray-600">{v.purpose}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(v.time_in).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleCheckOut(v.vin_id)}
                    className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1.5 rounded-lg transition"
                  >
                    Check Out
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {msg.text && (
        <p className={`mt-4 text-sm ${msg.ok ? 'text-green-600' : 'text-red-500'}`}>{msg.text}</p>
      )}
    </div>
  )
}
