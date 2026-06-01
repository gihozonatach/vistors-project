import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CheckIn from '../components/CheckIn'
import CheckOut from '../components/CheckOut'
import History from '../components/History'

const TABS = [
  { key: 'checkin', label: 'Visitor Check-In' },
  { key: 'checkout', label: 'Visitor Check-Out' },
  { key: 'history', label: 'History' },
]

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('checkin')
  const navigate = useNavigate()
  const username = localStorage.getItem('username')

  const logout = () => {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87m6-4.13a4 4 0 10-8 0 4 4 0 008 0z" />
          </svg>
          <span className="text-lg font-bold tracking-wide">Visitor System</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-blue-100">Hello, {username}</span>
          <button
            onClick={logout}
            className="text-sm border border-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2 rounded-lg text-sm font-medium shadow transition ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'checkin' && <CheckIn />}
        {activeTab === 'checkout' && <CheckOut />}
        {activeTab === 'history' && <History />}
      </div>
    </div>
  )
}
