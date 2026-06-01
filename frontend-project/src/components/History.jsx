import { useState, useEffect } from 'react'
import API, { authHeaders } from '../api'

export default function History() {
  const [records, setRecords] = useState([])

  useEffect(() => {
    fetch(`${API}/visitor/history`, { headers: authHeaders() })
      .then((r) => r.json())
      .then(setRecords)
  }, [])

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-5">Visitor History</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              {['#', 'Name', 'Purpose', 'Time In', 'Time Out'].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {records.length === 0 ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">No records found</td></tr>
            ) : records.map((v, i) => (
              <tr key={v.vin_id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{v.vin_name}</td>
                <td className="px-4 py-3 text-gray-600">{v.purpose}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(v.time_in).toLocaleString()}</td>
                <td className="px-4 py-3">
                  {v.time_out
                    ? <span className="text-gray-600">{new Date(v.time_out).toLocaleString()}</span>
                    : <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Still Inside</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
