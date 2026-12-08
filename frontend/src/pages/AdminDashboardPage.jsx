import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Stethoscope,
  Images,
  Megaphone,
  CalendarCheck,
  FlaskConical,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  Upload,
  CheckCircle2,
  AlertCircle,
  Video,
  LogOut,
  KeyRound,
  Eye,
  EyeOff,
  Clock,
  ExternalLink,
  ChevronRight,
  Shield,
  Save,
  X,
  Search,
  ChevronDown,
  QrCode,
  Copy,
  FileText,
} from 'lucide-react'
import toast from 'react-hot-toast'
import PageTransition from '../components/PageTransition'
import BarcodeBadge from '../components/BarcodeBadge'
import {
  getAdminStats,
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  getAllNotices,
  createNotice,
  updateNotice,
  deleteNotice,
  getAdminBookings,
  getTestCatalog,
  syncTestsFromLIS,
  getSyncStatus,
  createTestItem,
  updateTestItem,
  deleteTestItem,
  changeAdminPassword,
} from '../services/api'

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview') // overview | doctors | gallery | notices | bookings | tests | settings
  const [stats, setStats] = useState(null)
  const [syncInfo, setSyncInfo] = useState(null)
  const [syncing, setSyncing] = useState(false)

  // Data lists
  const [doctors, setDoctors] = useState([])
  const [gallery, setGallery] = useState([])
  const [notices, setNotices] = useState([])
  const [bookings, setBookings] = useState([])
  const [tests, setTests] = useState([])
  const [testCategoryFilter, setTestCategoryFilter] = useState('ALL')
  const [testSearchTerm, setTestSearchTerm] = useState('')
  const [bookingSearchTerm, setBookingSearchTerm] = useState('')
  const [bookingFilter, setBookingFilter] = useState('all')
  const [loadingData, setLoadingData] = useState(false)
  const [selectedBookingBarcode, setSelectedBookingBarcode] = useState(null)
  const [previewPrescription, setPreviewPrescription] = useState(null)

  // Modals & form state
  const [doctorModalOpen, setDoctorModalOpen] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    specialization: '',
    qualification: '',
    experience: '',
    phone: '',
    about: '',
    schedule: '',
    imageFile: null,
    imageUrl: '',
  })

  const [galleryModalOpen, setGalleryModalOpen] = useState(false)
  const [editingGallery, setEditingGallery] = useState(null)
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    description: '',
    category: 'Facilities',
    youtubeUrl: '',
    featured: false,
    imageFile: null,
    imageUrl: '',
  })

  const [noticeModalOpen, setNoticeModalOpen] = useState(false)
  const [editingNotice, setEditingNotice] = useState(null)
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    content: '',
    type: 'info',
    isActive: true,
    priority: 1,
    link: '',
  })

  const [testModalOpen, setTestModalOpen] = useState(false)
  const [editingTest, setEditingTest] = useState(null)
  const [testForm, setTestForm] = useState({
    testCode: '',
    name: '',
    category: 'Pathology',
    price: '',
    turnaround: '4-6 hours',
    sampleType: 'Blood',
  })

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })

  // Auth check
  useEffect(() => {
    const token = localStorage.getItem('nlc_admin_token')
    if (!token) {
      navigate('/admin/login')
    }
  }, [navigate])

  // Load stats and sync info on mount
  const refreshStats = async () => {
    try {
      const [sData, syncData] = await Promise.all([getAdminStats(), getSyncStatus()])
      setStats(sData)
      setSyncInfo(syncData)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/admin/login?expired=true')
      }
    }
  }

  useEffect(() => {
    refreshStats()
  }, [])

  // Load tab-specific data
  useEffect(() => {
    const loadTabData = async () => {
      setLoadingData(true)
      try {
        if (activeTab === 'doctors') {
          const res = await getDoctors()
          setDoctors(Array.isArray(res) ? res : [])
        } else if (activeTab === 'gallery') {
          const res = await getGallery()
          setGallery(Array.isArray(res) ? res : [])
        } else if (activeTab === 'notices') {
          const res = await getAllNotices()
          setNotices(Array.isArray(res) ? res : [])
        } else if (activeTab === 'bookings') {
          const res = await getAdminBookings()
          setBookings(Array.isArray(res) ? res : [])
        } else if (activeTab === 'tests') {
          const res = await getTestCatalog()
          setTests(Array.isArray(res) ? res : [])
        }
      } catch (err) {
        console.error('Failed to load tab data:', err)
      } finally {
        setLoadingData(false)
      }
    }
    loadTabData()
  }, [activeTab])

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('nlc_admin_token')
    localStorage.removeItem('nlc_admin_user')
    toast.success('Logged out from Admin portal')
    navigate('/admin/login')
  }

  // Manual LIS sync trigger
  const handleTriggerSync = async () => {
    setSyncing(true)
    try {
      const res = await syncTestsFromLIS()
      toast.success(res.message || '24-Hour Sync triggered successfully!')
      refreshStats()
      if (activeTab === 'tests') {
        const t = await getTestCatalog()
        setTests(t)
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? 'Admin session expired or required. Please log in again.'
          : err.message)
      toast.error('Sync failed: ' + msg)
      if (err.response?.status === 401) {
        navigate('/admin/login?expired=true')
      }
    } finally {
      setSyncing(false)
    }
  }

  // ─── Doctor Form Handlers ──────────────────────────────────────────────────
  const handleOpenDoctorModal = (doc = null) => {
    if (doc) {
      setEditingDoctor(doc)
      setDoctorForm({
        name: doc.name || '',
        specialization: doc.specialization || '',
        qualification: doc.qualification || '',
        experience: doc.experience || '',
        phone: doc.phone || '',
        about: doc.about || '',
        schedule: Array.isArray(doc.schedule) && doc.schedule.length > 0 ? JSON.stringify(doc.schedule, null, 2) : '',
        imageUrl: doc.imageUrl || '',
        imageFile: null,
      })
    } else {
      setEditingDoctor(null)
      setDoctorForm({
        name: '',
        specialization: '',
        qualification: '',
        experience: '',
        phone: '',
        about: '',
        schedule: '',
        imageUrl: '',
        imageFile: null,
      })
    }
    setDoctorModalOpen(true)
  }

  const handleSaveDoctor = async (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('name', doctorForm.name)
    data.append('specialization', doctorForm.specialization)
    data.append('qualification', doctorForm.qualification)
    data.append('experience', doctorForm.experience)
    data.append('phone', doctorForm.phone)
    data.append('about', doctorForm.about)
    data.append('schedule', doctorForm.schedule)
    if (doctorForm.imageFile) {
      data.append('image', doctorForm.imageFile)
    } else if (doctorForm.imageUrl) {
      data.append('imageUrl', doctorForm.imageUrl)
    }

    try {
      if (editingDoctor?._id) {
        await updateDoctor(editingDoctor._id, data)
        toast.success('Doctor updated successfully via Cloudinary!')
      } else {
        await createDoctor(data)
        toast.success('New doctor registered with Cloudinary image!')
      }
      setDoctorModalOpen(false)
      const res = await getDoctors()
      setDoctors(res)
      refreshStats()
    } catch (err) {
      toast.error(err.message || 'Failed to save doctor')
    }
  }

  const handleDeleteDoctor = async (id) => {
    if (!window.confirm('Are you sure you want to remove this doctor?')) return
    try {
      await deleteDoctor(id)
      toast.success('Doctor removed')
      setDoctors(doctors.filter((d) => d._id !== id))
      refreshStats()
    } catch (err) {
      toast.error('Failed to delete doctor')
    }
  }

  // ─── Gallery Form Handlers ─────────────────────────────────────────────────
  const handleOpenGalleryModal = (item = null) => {
    if (item) {
      setEditingGallery(item)
      setGalleryForm({
        title: item.title || '',
        description: item.description || '',
        category: item.category || 'Facilities',
        youtubeUrl: item.youtubeUrl || '',
        featured: Boolean(item.featured),
        imageUrl: item.imageUrl || '',
        imageFile: null,
      })
    } else {
      setEditingGallery(null)
      setGalleryForm({
        title: '',
        description: '',
        category: 'Facilities',
        youtubeUrl: '',
        featured: false,
        imageUrl: '',
        imageFile: null,
      })
    }
    setGalleryModalOpen(true)
  }

  const handleSaveGallery = async (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('title', galleryForm.title)
    data.append('description', galleryForm.description)
    data.append('category', galleryForm.category)
    data.append('youtubeUrl', galleryForm.youtubeUrl)
    data.append('featured', galleryForm.featured)
    if (galleryForm.imageFile) {
      data.append('image', galleryForm.imageFile)
    } else if (galleryForm.imageUrl) {
      data.append('imageUrl', galleryForm.imageUrl)
    }

    try {
      if (editingGallery?._id) {
        await updateGalleryItem(editingGallery._id, data)
        toast.success('Gallery media updated!')
      } else {
        await createGalleryItem(data)
        toast.success('Photo/Video added to gallery via Cloudinary!')
      }
      setGalleryModalOpen(false)
      const res = await getGallery()
      setGallery(res)
      refreshStats()
    } catch (err) {
      toast.error(err.message || 'Failed to upload to gallery')
    }
  }

  const handleDeleteGallery = async (id) => {
    if (!window.confirm('Delete this gallery media item?')) return
    try {
      await deleteGalleryItem(id)
      toast.success('Media item deleted')
      setGallery(gallery.filter((g) => g._id !== id))
      refreshStats()
    } catch (err) {
      toast.error('Failed to delete item')
    }
  }

  // ─── Notice Form Handlers ──────────────────────────────────────────────────
  const handleOpenNoticeModal = (item = null) => {
    if (item) {
      setEditingNotice(item)
      setNoticeForm({
        title: item.title || '',
        content: item.content || '',
        type: item.type || 'info',
        isActive: item.isActive !== undefined ? item.isActive : true,
        priority: item.priority || 1,
        link: item.link || '',
      })
    } else {
      setEditingNotice(null)
      setNoticeForm({
        title: '',
        content: '',
        type: 'camp',
        isActive: true,
        priority: 2,
        link: '/contact',
      })
    }
    setNoticeModalOpen(true)
  }

  const handleSaveNotice = async (e) => {
    e.preventDefault()
    try {
      if (editingNotice?._id) {
        await updateNotice(editingNotice._id, noticeForm)
        toast.success('Notice updated!')
      } else {
        await createNotice(noticeForm)
        toast.success('New announcement broadcasted!')
      }
      setNoticeModalOpen(false)
      const res = await getAllNotices()
      setNotices(res)
      refreshStats()
    } catch (err) {
      toast.error(err.message || 'Failed to save notice')
    }
  }

  const handleDeleteNotice = async (id) => {
    if (!window.confirm('Delete this announcement?')) return
    try {
      await deleteNotice(id)
      toast.success('Notice deleted')
      setNotices(notices.filter((n) => n._id !== id))
      refreshStats()
    } catch (err) {
      toast.error('Failed to delete notice')
    }
  }

  // ─── Test CRUD Handlers ────────────────────────────────────────────────────
  const handleOpenTestModal = (t = null) => {
    if (t) {
      setEditingTest(t)
      setTestForm({
        testCode: t.testCode || t.id || '',
        name: t.name || '',
        category: t.category || 'Pathology',
        price: t.price || '',
        turnaround: t.turnaround || '4-6 hours',
        sampleType: t.sampleType || 'Blood',
      })
    } else {
      setEditingTest(null)
      setTestForm({
        testCode: '',
        name: '',
        category: 'Pathology',
        price: '',
        turnaround: 'Same Day',
        sampleType: 'Blood',
      })
    }
    setTestModalOpen(true)
  }

  const handleSaveTest = async (e) => {
    e.preventDefault()
    try {
      if (editingTest?._id) {
        await updateTestItem(editingTest._id, testForm)
        toast.success('Test item / price adjusted!')
      } else {
        await createTestItem(testForm)
        toast.success('Custom test registered on server!')
      }
      setTestModalOpen(false)
      const res = await getTestCatalog()
      setTests(res)
    } catch (err) {
      toast.error(err.message || 'Failed to save test')
    }
  }

  const handleDeleteTest = async (id) => {
    if (!window.confirm('Delete this test item?')) return
    try {
      await deleteTestItem(id)
      toast.success('Test item removed')
      setTests(tests.filter((t) => t._id !== id && t.id !== id))
    } catch (err) {
      toast.error('Failed to delete test')
    }
  }

  // ─── Change Password Handler ───────────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    try {
      await changeAdminPassword(passwordForm.currentPassword, passwordForm.newPassword)
      toast.success('Master password updated successfully in database!')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.message || 'Failed to update password')
    }
  }

  return (
    <PageTransition>
      <Helmet>
        <title>Hospital Administration Dashboard | New Life Care</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
          <div className="p-5 border-b border-slate-800 flex items-center gap-3">
            <img
              src="/images/logo.jpg"
              alt="Logo"
              className="w-10 h-10 rounded-full object-cover bg-white border border-white/20 shrink-0"
            />
            <div>
              <span className="text-[10px] uppercase tracking-wider text-sky-400 font-extrabold block">Hospital Admin</span>
              <h2 className="text-white font-bold text-base font-nunito leading-tight">
                New <span className="text-rose-400">LIFE CARE</span>
              </h2>
            </div>
          </div>

          <nav className="p-4 space-y-1.5 flex-1">
            {[
              { id: 'overview', label: 'Overview & Sync', icon: LayoutDashboard },
              { id: 'doctors', label: 'Doctor Roster', icon: Stethoscope },
              { id: 'gallery', label: 'Photo & Video Gallery', icon: Images },
              { id: 'notices', label: 'Notices & Banners', icon: Megaphone },
              { id: 'bookings', label: 'Patient Bookings', icon: CalendarCheck },
              { id: 'tests', label: 'Tests & Pricing', icon: FlaskConical },
              { id: 'settings', label: 'Security & Access', icon: KeyRound },
            ].map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white font-semibold shadow-md shadow-sky-600/30'
                      : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out Admin</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 sm:p-10 max-w-7xl overflow-y-auto">
          {/* Top header bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 capitalize">
                {activeTab.replace('-', ' ')}
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-1">
                Manage your hospital website data, Cloudinary uploads, and Main LIS Server sync.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleTriggerSync}
                disabled={syncing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing...' : 'Sync Tests (24h LIS)'}
              </button>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                <span>View Live Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* TAB 1: OVERVIEW & 24H SYNC */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Active Doctors', count: stats?.doctors ?? '—', icon: Stethoscope, color: 'text-sky-600', bg: 'bg-sky-50' },
                  { label: 'Gallery Media', count: stats?.gallery ?? '—', icon: Images, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Live Notices', count: stats?.notices ?? '—', icon: Megaphone, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Total Bookings', count: stats?.bookings ?? '—', icon: CalendarCheck, color: 'text-rose-600', bg: 'bg-rose-50' },
                ].map((stat) => {
                  const Icon = stat.icon
                  return (
                    <div key={stat.label} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-2xl font-bold text-slate-800">{stat.count}</span>
                        <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* 24-Hour Sync Status Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                      Automated 24-Hour Cycle
                    </span>
                    <h2 className="text-xl font-bold text-slate-800 mt-2">
                      Main LIS Server Gateway & Synchronization
                    </h2>
                    <p className="text-slate-500 text-xs sm:text-sm mt-1">
                      Our server runs a 24-hour background cron job to keep test names, categories, and prices up to date with the hospital's central server.
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerSync}
                    disabled={syncing}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-sky-600/20 cursor-pointer shrink-0"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    {syncing ? 'Synchronizing with Main Server...' : 'Trigger Sync Now'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-sm">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <span className="text-xs text-slate-400 font-medium">Gateway Mode</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {syncInfo?.isLisConfigured ? '🟢 Connected to Main LIS' : '🟡 Standby / Local Mock Mode'}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <span className="text-xs text-slate-400 font-medium">Last Synchronized</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {syncInfo?.lastSyncTime
                        ? new Date(syncInfo.lastSyncTime).toLocaleString('en-IN')
                        : 'Server Startup Sync (Active)'}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <span className="text-xs text-slate-400 font-medium">Items Synced</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {syncInfo?.totalItems ?? 22} Diagnostic Tests & Packages
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-sky-50/60 rounded-2xl border border-sky-100 text-xs text-sky-900 leading-relaxed">
                  <strong>Notice:</strong> As requested, the Main LIS Server API endpoint is currently kept blank in <code className="bg-white px-1.5 py-0.5 rounded border border-sky-200">.env</code>. The middleman gateway automatically serves tests from our local MongoDB database. Once you fill in <code className="bg-white px-1.5 py-0.5 rounded border border-sky-200">LIS_BASE_URL</code>, the 24-hour sync will seamlessly fetch directly from the main server.
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DOCTOR MANAGEMENT */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">
                  Doctors shown here are hosted on our dedicated server and can be updated anytime with Cloudinary photos.
                </p>
                <button
                  onClick={() => handleOpenDoctorModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Doctor
                </button>
              </div>

              {loadingData ? (
                <div className="text-center py-12 text-slate-400">Loading doctor profiles...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {doctors.map((doc) => (
                    <div key={doc._id || doc.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                      <div className="flex items-start gap-4 mb-4">
                        <img
                          src={doc.imageUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200'}
                          alt={doc.name}
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <h3 className="font-bold text-slate-800 text-base">{doc.name}</h3>
                          <span className="text-xs font-semibold text-sky-600 bg-sky-50 px-2.5 py-0.5 rounded-full inline-block mt-1">
                            {doc.specialization}
                          </span>
                          <p className="text-xs text-slate-500 mt-1">
                            {doc.qualification}{doc.experience ? ` · ${doc.experience}` : ''}
                          </p>
                        </div>
                      </div>

                      {((Array.isArray(doc.schedule) && doc.schedule.length > 0) || (typeof doc.schedule === 'string' && doc.schedule.trim())) && (
                        <div className="space-y-1.5 text-xs text-slate-600 pt-3 border-t border-slate-100 mb-4">
                          <p className="font-semibold text-slate-700">OPD Timetable:</p>
                          {Array.isArray(doc.schedule) ? (
                            doc.schedule.map((s, idx) => (
                              <p key={idx} className="text-slate-500">
                                • {s.day}: {s.time}
                              </p>
                            ))
                          ) : (
                            <p className="text-slate-500">{doc.schedule}</p>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => handleOpenDoctorModal(doc)}
                          className="p-2 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doc._id)}
                          className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GALLERY & YOUTUBE VIDEOS */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">
                  Upload high-res photos to Cloudinary or link YouTube videos for public viewing on the Gallery page.
                </p>
                <button
                  onClick={() => handleOpenGalleryModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Photo / Video
                </button>
              </div>

              {loadingData ? (
                <div className="text-center py-12 text-slate-400">Loading gallery items...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gallery.map((item) => (
                    <div key={item._id || item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm flex flex-col justify-between">
                      <div className="relative h-44 bg-slate-100">
                        <img
                          src={item.imageUrl || 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=400'}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-sky-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full">
                          {item.category}
                        </span>
                        {item.youtubeUrl && (
                          <span className="absolute bottom-3 right-3 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Video className="w-3 h-3" /> YouTube
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex-1">
                        <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{item.title}</h4>
                        {item.description && (
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                        )}
                        {item.youtubeUrl && (
                          <a
                            href={item.youtubeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 text-xs text-sky-600 hover:underline flex items-center gap-1"
                          >
                            <span>Open Video Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <div className="p-3 bg-slate-50 flex items-center justify-end gap-2 border-t border-slate-100">
                        <button
                          onClick={() => handleOpenGalleryModal(item)}
                          className="p-1.5 text-slate-600 hover:text-sky-600 rounded-md cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteGallery(item._id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: NOTICES & ANNOUNCEMENTS */}
          {activeTab === 'notices' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">
                  Broadcast health camps, holiday schedules, and emergency updates to the public homepage banner.
                </p>
                <button
                  onClick={() => handleOpenNoticeModal()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> New Announcement
                </button>
              </div>

              <div className="space-y-4">
                {notices.map((n) => (
                  <div
                    key={n._id || n.id}
                    className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      n.isActive ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-100/70 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                          {n.type}
                        </span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${n.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                          {n.isActive ? '● Live on Site' : 'Inactive'}
                        </span>
                        <h4 className="font-bold text-slate-800 text-base">{n.title}</h4>
                      </div>
                      <p className="text-slate-600 text-sm">{n.content}</p>
                      {n.link && <p className="text-xs text-sky-600">Link: {n.link}</p>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleOpenNoticeModal(n)}
                        className="p-2 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNotice(n._id)}
                        className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: BOOKINGS MANAGER */}
          {activeTab === 'bookings' && (() => {
            const getBookingTotalLabel = (b) => {
              const structured = Array.isArray(b.tests) ? b.tests : []
              const computedSum = structured.reduce((acc, t) => acc + (Number(t.price) || 0), 0)
              const total = Number(b.totalAmount) || computedSum
              const hasEnquiry = structured.some((t) => !(Number(t.price) > 0))
              if (total > 0) {
                return hasEnquiry ? `₹${total} + Enquiry` : `₹${total}`
              }
              if (structured.length > 0 || (Array.isArray(b.testsRequested) && b.testsRequested.length > 0)) {
                return 'On Enquiry'
              }
              return 'Consultation'
            }

            const isPdfRx = (b) => {
              const rxUrl = String(b.prescriptionUrl || '')
              const rxExt = String(b.prescriptionExtension || '').toUpperCase()
              return rxExt === 'PDF' || rxUrl.toLowerCase().includes('.pdf') || rxUrl.startsWith('data:application/pdf')
            }

            const withRxCount = bookings.filter((b) => Boolean(b.prescriptionUrl)).length
            const homeCount = bookings.filter((b) => b.type !== 'consultation' && b.collectionType !== 'Inside').length
            const insideCount = bookings.filter((b) => b.type !== 'consultation' && b.collectionType === 'Inside').length

            const q = bookingSearchTerm.trim().toLowerCase()
            const filteredBookings = bookings.filter((b) => {
              if (bookingFilter === 'prescription' && !b.prescriptionUrl) return false
              if (bookingFilter === 'home' && (b.type === 'consultation' || b.collectionType === 'Inside')) return false
              if (bookingFilter === 'inside' && (b.type === 'consultation' || b.collectionType !== 'Inside')) return false
              if (!q) return true
              const hay = `${b.bookingId || ''} ${b.lisReferenceId || ''} ${b.patientName || ''} ${b.phone || ''} ${b.referedDr || ''} ${b.address || ''}`.toLowerCase()
              return hay.includes(q)
            })

            const filterTabs = [
              { id: 'all', label: `All Bookings (${bookings.length})` },
              { id: 'prescription', label: `With Prescription (${withRxCount})` },
              { id: 'home', label: `Home Collection (${homeCount})` },
              { id: 'inside', label: `Walk-In Inside (${insideCount})` },
            ]

            return (
            <div className="space-y-5">
              {/* Filter & Search Bar */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {filterTabs.map((tab) => {
                    const active = bookingFilter === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setBookingFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#07478f] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                <div className="relative w-full lg:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search Booking ID, patient, phone, doctor..."
                    value={bookingSearchTerm}
                    onChange={(e) => setBookingSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Bookings Card List */}
              {filteredBookings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center text-slate-400 text-sm shadow-2xs">
                  {bookings.length === 0
                    ? 'No patient bookings registered yet.'
                    : 'No bookings match your current filter or search.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((b) => {
                    const publicCode = b.bookingId || b._id
                    const totalLabel = getBookingTotalLabel(b)
                    const structuredTests = Array.isArray(b.tests) && b.tests.length > 0 ? b.tests : null
                    const hasRx = Boolean(b.prescriptionUrl)
                    const pdfRx = hasRx && isPdfRx(b)

                    return (
                      <article
                        key={b._id}
                        className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow overflow-hidden"
                      >
                        {/* Top Header Strip */}
                        <div className="bg-slate-50/90 border-b border-slate-200/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-black text-[#07478f] bg-white border border-sky-200 px-3 py-1 rounded-lg shadow-2xs">
                              {publicCode}
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(publicCode)
                                  toast.success(`Copied ${publicCode}`)
                                }}
                                title="Copy Booking ID"
                                className="text-sky-500 hover:text-sky-700 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </span>

                            <span
                              className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                b.type === 'consultation'
                                  ? 'bg-blue-100 text-blue-700'
                                  : b.collectionType === 'Inside'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-purple-100 text-purple-700'
                              }`}
                            >
                              {b.type === 'consultation'
                                ? 'Consultation'
                                : b.collectionType === 'Inside'
                                ? 'Walk-In (Inside)'
                                : 'Home Collection'}
                            </span>

                            {b.preferredTimeSlot && (
                              <span className="inline-flex items-center text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-full">
                                {b.preferredTimeSlot}
                              </span>
                            )}

                            {hasRx && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                                <FileText className="w-3 h-3" /> Rx Attached
                              </span>
                            )}

                            {b.createdAt && (
                              <span className="text-[11px] text-slate-400 font-medium">
                                {new Date(b.createdAt).toLocaleString('en-IN', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                })}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-block font-black text-sm px-3.5 py-1 rounded-xl border ${
                                Number(b.totalAmount) > 0
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-sky-50 text-[#07478f] border-sky-200'
                              }`}
                            >
                              {totalLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedBookingBarcode(b)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#07478f] hover:bg-blue-900 text-white text-xs font-bold shadow-2xs cursor-pointer transition-colors"
                            >
                              <QrCode className="w-3.5 h-3.5" /> Details & Barcode
                            </button>
                          </div>
                        </div>

                        {/* Card Body: 3 Clean Zones */}
                        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                          {/* Zone 1: Patient, Referral & Address */}
                          <div className="lg:col-span-4 space-y-2 text-xs">
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                              Patient & Referral
                            </p>
                            <div>
                              <p className="text-base font-extrabold text-slate-900 leading-snug">
                                {b.title ? `${b.title} ` : ''}{b.patientName}
                              </p>
                              <p className="text-slate-600 font-medium mt-0.5">
                                {b.age !== undefined && b.age !== null ? `${b.age} ${b.ageUnit || 'Years'}` : ''}
                                {b.age !== undefined && b.age !== null && b.gender ? ' • ' : ''}
                                {b.gender || ''}
                                {' • '}
                                <a href={`tel:${b.phone}`} className="font-bold text-[#07478f] hover:underline">
                                  {b.phone}
                                </a>
                              </p>
                              {b.email && <p className="text-[11px] text-slate-400 mt-0.5">{b.email}</p>}
                            </div>

                            <div className="pt-1 space-y-1 text-slate-600">
                              {(b.doctorName || b.referedDr) && (
                                <p>
                                  <strong className="text-slate-800">Refer Dr:</strong>{' '}
                                  {b.doctorName || b.referedDr}
                                  {b.referedDrId ? ` (#${b.referedDrId})` : ''}
                                </p>
                              )}
                              {b.address && (
                                <p className="leading-relaxed">
                                  <strong className="text-slate-800">Address:</strong> {b.address}
                                </p>
                              )}
                              {b.notes && (
                                <p className="text-slate-500 italic">
                                  <strong className="not-italic text-slate-800">Notes:</strong> {b.notes}
                                </p>
                              )}
                              {b.lisReferenceId && (
                                <p className="text-[10px] font-mono text-slate-400">
                                  LIS Ref: {b.lisReferenceId}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Zone 2: Booked Tests & Prices */}
                          <div className="lg:col-span-5 space-y-2 text-xs">
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                              Investigations ({structuredTests ? structuredTests.length : (b.testsRequested?.length || 0)})
                            </p>
                            {structuredTests ? (
                              <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl divide-y divide-slate-100 max-h-44 overflow-y-auto">
                                {structuredTests.map((t, idx) => (
                                  <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="font-semibold text-slate-800 truncate">{t.name}</p>
                                      {(t.id || t.type) && (
                                        <span className="text-[10px] font-mono text-slate-400">
                                          {[t.id, t.type].filter(Boolean).join(' • ')}
                                        </span>
                                      )}
                                    </div>
                                    <span className={`font-bold shrink-0 ${Number(t.price) > 0 ? 'text-[#07478f]' : 'text-rose-600'}`}>
                                      {Number(t.price) > 0 ? `₹${t.price}` : 'Enquiry'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : Array.isArray(b.testsRequested) && b.testsRequested.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {b.testsRequested.map((name, idx) => (
                                  <span
                                    key={idx}
                                    className="bg-slate-100 border border-slate-200 text-slate-700 font-semibold px-2.5 py-1 rounded-lg"
                                  >
                                    {name}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-slate-400 italic">No tests listed</p>
                            )}
                          </div>

                          {/* Zone 3: Direct Prescription Viewer */}
                          <div className="lg:col-span-3 space-y-2 text-xs">
                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                              Doctor Prescription
                            </p>
                            {hasRx ? (
                              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-2.5 space-y-2">
                                {pdfRx ? (
                                  <div className="bg-white border border-emerald-200 rounded-lg p-3 flex flex-col items-center text-center gap-2">
                                    <FileText className="w-7 h-7 text-rose-600" />
                                    <span className="text-[11px] font-bold text-slate-700">
                                      PDF Prescription
                                    </span>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewPrescription({
                                        url: b.prescriptionUrl,
                                        ext: b.prescriptionExtension || 'IMAGE',
                                        patientName: b.patientName,
                                        bookingId: publicCode,
                                      })
                                    }
                                    className="block w-full overflow-hidden rounded-lg border border-emerald-200 bg-white group cursor-pointer relative"
                                    title="Click to enlarge prescription"
                                  >
                                    <img
                                      src={b.prescriptionUrl}
                                      alt={`Prescription for ${b.patientName}`}
                                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
                                    />
                                    <span className="absolute bottom-1.5 right-1.5 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                                      Zoom
                                    </span>
                                  </button>
                                )}
                                <div className="flex items-center justify-between gap-2">
                                  {!pdfRx ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewPrescription({
                                          url: b.prescriptionUrl,
                                          ext: b.prescriptionExtension || 'IMAGE',
                                          patientName: b.patientName,
                                          bookingId: publicCode,
                                        })
                                      }
                                      className="flex-1 text-center text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white py-1.5 rounded-lg cursor-pointer transition-colors"
                                    >
                                      View Fullscreen
                                    </button>
                                  ) : null}
                                  <a
                                    href={b.prescriptionUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={pdfRx ? `prescription-${publicCode}.pdf` : undefined}
                                    className={`${pdfRx ? 'w-full' : 'shrink-0 px-2.5'} inline-flex items-center justify-center gap-1 text-[11px] font-bold bg-white hover:bg-slate-50 text-[#07478f] border border-emerald-200 py-1.5 rounded-lg transition-colors`}
                                  >
                                    {pdfRx ? 'Open / Download PDF' : 'New Tab'}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center text-[11px] text-slate-400">
                                No prescription attached
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
            )
          })()}

          {/* TAB 6: TESTS & PRICING CATALOG */}
          {activeTab === 'tests' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">
                  Tests synced every 24h from the Main LIS Server. You can override prices or register new clinical tests here.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleTriggerSync}
                    disabled={syncing}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                    Sync from Main Server
                  </button>
                  <button
                    onClick={() => handleOpenTestModal()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Test
                  </button>
                </div>
              </div>

              {/* Category Dropdown & Search Toolbar */}
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search test name or code..."
                    value={testSearchTerm}
                    onChange={(e) => setTestSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">Category:</label>
                  <div className="relative">
                    <select
                      value={testCategoryFilter}
                      onChange={(e) => setTestCategoryFilter(e.target.value)}
                      className="text-xs font-bold bg-slate-50 border border-slate-200 text-slate-800 py-2 pl-3 pr-8 rounded-xl appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    >
                      <option value="ALL">All Categories ({tests.length})</option>
                      {Array.from(new Set(tests.map((t) => t.category).filter(Boolean))).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat} ({tests.filter((t) => t.category === cat).length})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-4">Test Code</th>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Price (₹)</th>
                        <th className="px-6 py-4">Turnaround</th>
                        <th className="px-6 py-4">Sample Type</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tests
                        .filter((t) => {
                          const matchesCat =
                            testCategoryFilter === 'ALL' || t.category === testCategoryFilter
                          const matchesSearch =
                            !testSearchTerm ||
                            t.name?.toLowerCase().includes(testSearchTerm.toLowerCase()) ||
                            t.testCode?.toLowerCase().includes(testSearchTerm.toLowerCase())
                          return matchesCat && matchesSearch
                        })
                        .map((t) => (
                          <tr key={t.id || t._id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-4 font-mono text-xs text-slate-500">{t.testCode || t.id}</td>
                            <td className="px-6 py-4 font-bold text-slate-800">{t.name}</td>
                            <td className="px-6 py-4">
                              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                                {t.category}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-bold text-sky-600">
                              {Number(t.price) > 0 ? `₹${t.price}` : <span className="text-xs text-rose-600 font-semibold">On Enquiry</span>}
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-500">{t.turnaround}</td>
                            <td className="px-6 py-4 text-xs text-slate-500">{t.sampleType || 'Blood'}</td>
                            <td className="px-6 py-4 text-right space-x-2">
                              <button
                                onClick={() => handleOpenTestModal(t)}
                                className="p-1.5 text-slate-600 hover:text-sky-600 rounded cursor-pointer"
                              >
                                <Edit className="w-4 h-4 inline" />
                              </button>
                              <button
                                onClick={() => handleDeleteTest(t._id || t.id)}
                                className="p-1.5 text-slate-600 hover:text-rose-600 rounded cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: SECURITY & MASTER PASSWORD */}
          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-8">
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">Change Master Admin Password</h3>
                    <p className="text-slate-500 text-xs">
                      Updates the single administrator password in the database directly.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      required
                      placeholder="Enter current password..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      New Password (Min 6 Characters)
                    </label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      required
                      placeholder="Enter new master password..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      required
                      placeholder="Repeat new master password..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm cursor-pointer"
                  >
                    Save New Master Password
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ─── MODAL: DOCTOR ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {doctorModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8"
            >
              <button
                onClick={() => setDoctorModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-slate-800 mb-4">
                {editingDoctor ? 'Edit Doctor Profile' : 'Register New Doctor'}
              </h3>

              <form onSubmit={handleSaveDoctor} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Doctor Name *</label>
                    <input
                      type="text"
                      value={doctorForm.name}
                      onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                      required
                      placeholder="Enter doctor full name"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Specialization *</label>
                    <input
                      type="text"
                      value={doctorForm.specialization}
                      onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                      required
                      placeholder="e.g. Pediatrics & Child Health"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Qualification *</label>
                    <input
                      type="text"
                      value={doctorForm.qualification}
                      onChange={(e) => setDoctorForm({ ...doctorForm, qualification: e.target.value })}
                      required
                      placeholder="e.g. MBBS, MD"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Experience</label>
                    <input
                      type="text"
                      value={doctorForm.experience}
                      onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                      placeholder="e.g. 15+ Years"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Upload Photo via Cloudinary (File Picker)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setDoctorForm({ ...doctorForm, imageFile: e.target.files[0] })}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Or paste direct image URL below if preferred:</p>
                  <input
                    type="url"
                    value={doctorForm.imageUrl}
                    onChange={(e) => setDoctorForm({ ...doctorForm, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs mt-1"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">OPD Schedule (JSON or text)</label>
                  <textarea
                    rows={3}
                    value={doctorForm.schedule}
                    onChange={(e) => setDoctorForm({ ...doctorForm, schedule: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setDoctorModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Save Doctor
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: GALLERY ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {galleryModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8"
            >
              <button
                onClick={() => setGalleryModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-slate-800 mb-4">
                {editingGallery ? 'Edit Gallery Item' : 'Upload to Gallery'}
              </h3>

              <form onSubmit={handleSaveGallery} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                  <input
                    type="text"
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    required
                    placeholder="e.g. Modern USG Scanner Room"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={galleryForm.category}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Facilities">Facilities & Lounge</option>
                    <option value="Equipment">Equipment & Lab</option>
                    <option value="Doctors">Doctors & Specialists</option>
                    <option value="Events & Camps">Events & Health Camps</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Upload Photo via Cloudinary (File Picker)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGalleryForm({ ...galleryForm, imageFile: e.target.files[0] })}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    YouTube Video URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={galleryForm.youtubeUrl}
                    onChange={(e) => setGalleryForm({ ...galleryForm, youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Allows patients to watch video tours or doctor health advisories directly in the gallery.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={galleryForm.description}
                    onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                    placeholder="Short description of facility or medical team..."
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setGalleryModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Upload Media
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: NOTICE ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {noticeModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative"
            >
              <button
                onClick={() => setNoticeModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-slate-800 mb-4">
                {editingNotice ? 'Edit Announcement' : 'Publish Announcement'}
              </h3>

              <form onSubmit={handleSaveNotice} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notice Headline *</label>
                  <input
                    type="text"
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    required
                    placeholder="e.g. Free Health Camp this Sunday"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Announcement Details *</label>
                  <textarea
                    rows={3}
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                    required
                    placeholder="Enter details visible on the top banner and noticeboard..."
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Badge Type</label>
                    <select
                      value={noticeForm.type}
                      onChange={(e) => setNoticeForm({ ...noticeForm, type: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                    >
                      <option value="camp">Health Camp</option>
                      <option value="info">General Info</option>
                      <option value="alert">Important Alert</option>
                      <option value="holiday">Holiday Schedule</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Display Status</label>
                    <select
                      value={noticeForm.isActive ? 'true' : 'false'}
                      onChange={(e) => setNoticeForm({ ...noticeForm, isActive: e.target.value === 'true' })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white"
                    >
                      <option value="true">Live Banner (Active)</option>
                      <option value="false">Draft (Hidden)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Action Link (Optional)</label>
                  <input
                    type="text"
                    value={noticeForm.link}
                    onChange={(e) => setNoticeForm({ ...noticeForm, link: e.target.value })}
                    placeholder="/contact or /book-collection"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setNoticeModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Publish
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── MODAL: TEST & PRICE ───────────────────────────────────────────── */}
      <AnimatePresence>
        {testModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm p-4 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative"
            >
              <button
                onClick={() => setTestModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-bold text-slate-800 mb-4">
                {editingTest ? 'Adjust Test Pricing' : 'Add Test Item'}
              </h3>

              <form onSubmit={handleSaveTest} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Test Name *</label>
                  <input
                    type="text"
                    value={testForm.name}
                    onChange={(e) => setTestForm({ ...testForm, name: e.target.value })}
                    required
                    placeholder="e.g. Complete Blood Count (CBC)"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                    <input
                      type="text"
                      value={testForm.category}
                      onChange={(e) => setTestForm({ ...testForm, category: e.target.value })}
                      required
                      placeholder="e.g. Pathology"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      value={testForm.price}
                      onChange={(e) => setTestForm({ ...testForm, price: e.target.value })}
                      required
                      placeholder="e.g. 250"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Turnaround</label>
                    <input
                      type="text"
                      value={testForm.turnaround}
                      onChange={(e) => setTestForm({ ...testForm, turnaround: e.target.value })}
                      placeholder="e.g. 4-6 hours"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Sample Type</label>
                    <input
                      type="text"
                      value={testForm.sampleType}
                      onChange={(e) => setTestForm({ ...testForm, sampleType: e.target.value })}
                      placeholder="e.g. Blood / Urine"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setTestModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Save Test
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Details & Barcode Preview Modal */}
      <AnimatePresence>
        {selectedBookingBarcode && (
          <div
            key="booking-details-modal"
            onClick={() => setSelectedBookingBarcode(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-3 sm:p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            >
              {/* Fixed Gradient Header */}
              <div className="bg-gradient-to-r from-[#07478f] via-sky-800 to-sky-700 text-white px-5 sm:px-7 py-4 sm:py-5 flex items-start justify-between gap-4 shrink-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full">
                      {selectedBookingBarcode.type === 'consultation'
                        ? 'Doctor Consultation'
                        : selectedBookingBarcode.collectionType === 'Inside'
                        ? 'Walk-In (Inside)'
                        : 'Home Collection'}
                    </span>
                    <span className="font-mono text-xs font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2.5 py-0.5 rounded-full">
                      {selectedBookingBarcode.bookingId || selectedBookingBarcode._id}
                    </span>
                    {selectedBookingBarcode.createdAt && (
                      <span className="text-[11px] text-sky-100">
                        {new Date(selectedBookingBarcode.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black font-nunito truncate">
                    {selectedBookingBarcode.title ? `${selectedBookingBarcode.title} ` : ''}
                    {selectedBookingBarcode.patientName}
                  </h3>
                  <p className="text-xs text-sky-100 mt-0.5">
                    {selectedBookingBarcode.age !== undefined && selectedBookingBarcode.age !== null
                      ? `${selectedBookingBarcode.age} ${selectedBookingBarcode.ageUnit || 'Years'} • `
                      : ''}
                    {selectedBookingBarcode.gender || 'Patient'} •{' '}
                    <a href={`tel:${selectedBookingBarcode.phone}`} className="font-bold underline hover:text-white">
                      {selectedBookingBarcode.phone}
                    </a>
                    {selectedBookingBarcode.email ? ` • ${selectedBookingBarcode.email}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBookingBarcode(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0 transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Two-Column Content */}
              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Left: Barcode & Metadata */}
                  <div className="md:col-span-5 space-y-4">
                    <div className="flex justify-center">
                      <BarcodeBadge
                        value={selectedBookingBarcode.bookingId || selectedBookingBarcode._id}
                        label="Scan at LIS Reception Desk"
                      />
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs space-y-2.5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Time Slot
                        </span>
                        <strong className="text-slate-800">
                          {selectedBookingBarcode.type === 'consultation' && selectedBookingBarcode.preferredDate
                            ? `${new Date(selectedBookingBarcode.preferredDate).toLocaleDateString('en-IN')} • `
                            : ''}
                          {selectedBookingBarcode.preferredTimeSlot || '—'}
                        </strong>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Refer Doctor
                        </span>
                        <strong className="text-slate-800">
                          {selectedBookingBarcode.doctorName || selectedBookingBarcode.referedDr || 'Self'}
                          {selectedBookingBarcode.referedDrId ? ` (#${selectedBookingBarcode.referedDrId})` : ''}
                        </strong>
                      </div>

                      {selectedBookingBarcode.address && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Address
                          </span>
                          <strong className="text-slate-800 leading-relaxed block">
                            {selectedBookingBarcode.address}
                          </strong>
                        </div>
                      )}

                      {selectedBookingBarcode.notes && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Notes / Instructions
                          </span>
                          <strong className="text-slate-800 leading-relaxed block">
                            {selectedBookingBarcode.notes}
                          </strong>
                        </div>
                      )}

                      {selectedBookingBarcode.lisReferenceId && (
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            LIS Reference
                          </span>
                          <span className="font-mono text-slate-600">{selectedBookingBarcode.lisReferenceId}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Prescription & Tests */}
                  <div className="md:col-span-7 space-y-4">
                    {/* Uploaded Prescription */}
                    {selectedBookingBarcode.prescriptionUrl ? (() => {
                      const rxUrl = selectedBookingBarcode.prescriptionUrl;
                      const rxExt = String(selectedBookingBarcode.prescriptionExtension || '').toUpperCase();
                      const isPdf = rxExt === 'PDF' || rxUrl.toLowerCase().includes('.pdf') || rxUrl.startsWith('data:application/pdf');
                      return (
                        <div className="border border-emerald-200 bg-emerald-50/50 rounded-2xl p-4">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                              <FileText className="w-4 h-4" />
                              Doctor Prescription ({rxExt || (isPdf ? 'PDF' : 'IMAGE')})
                            </span>
                            <a
                              href={rxUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={isPdf ? `prescription-${selectedBookingBarcode.bookingId || 'file'}.pdf` : undefined}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#07478f] hover:underline"
                            >
                              Open Full {isPdf ? 'PDF' : 'Image'} <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                          {isPdf ? (
                            <div className="bg-white border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs text-slate-700">
                              <span className="font-semibold">PDF Prescription Attached</span>
                              <a
                                href={rxUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-1.5 rounded-lg bg-[#07478f] text-white font-bold hover:bg-blue-900 transition-colors"
                              >
                                View PDF
                              </a>
                            </div>
                          ) : (
                            <a href={rxUrl} target="_blank" rel="noopener noreferrer" className="block group">
                              <img
                                src={rxUrl}
                                alt="Patient Prescription"
                                className="w-full max-h-56 object-contain rounded-xl border border-emerald-200 bg-white p-1 group-hover:opacity-95 transition-opacity"
                              />
                            </a>
                          )}
                        </div>
                      );
                    })() : (
                      <div className="border border-dashed border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-400">
                        No prescription attached to this booking
                      </div>
                    )}

                    {/* Tests & Price Breakdown */}
                    {(Array.isArray(selectedBookingBarcode.tests) && selectedBookingBarcode.tests.length > 0) ||
                    (Array.isArray(selectedBookingBarcode.testsRequested) && selectedBookingBarcode.testsRequested.length > 0) ? (
                      <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                        <div className="bg-sky-50/80 px-4 py-3 border-b border-slate-200 flex items-center justify-between font-bold text-[#07478f]">
                          <span>Tests & Price Breakdown</span>
                          <span className="bg-white border border-sky-200 px-2.5 py-0.5 rounded-lg">
                            Total: {Number(selectedBookingBarcode.totalAmount) > 0 ? `₹${selectedBookingBarcode.totalAmount}` : 'On Enquiry'}
                          </span>
                        </div>
                        <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 px-4 bg-white">
                          {Array.isArray(selectedBookingBarcode.tests) && selectedBookingBarcode.tests.length > 0
                            ? selectedBookingBarcode.tests.map((t, i) => (
                                <div key={i} className="py-2.5 flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-slate-800 font-semibold truncate">{t.name}</p>
                                    {(t.id || t.type) && (
                                      <span className="text-[10px] font-mono text-slate-400">
                                        {[t.id, t.type].filter(Boolean).join(' • ')}
                                      </span>
                                    )}
                                  </div>
                                  <span className={`font-bold shrink-0 ${Number(t.price) > 0 ? 'text-[#07478f]' : 'text-rose-600'}`}>
                                    {Number(t.price) > 0 ? `₹${t.price}` : 'On Enquiry'}
                                  </span>
                                </div>
                              ))
                            : selectedBookingBarcode.testsRequested.map((name, i) => (
                                <div key={i} className="py-2.5 flex items-center justify-between gap-2">
                                  <span className="text-slate-700 font-medium">{name}</span>
                                  <span className="font-bold text-slate-500">On Enquiry</span>
                                </div>
                              ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {previewPrescription && (
          <div
            key="rx-lightbox-modal"
            onClick={() => setPreviewPrescription(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-4 sm:p-6 max-w-3xl w-full shadow-2xl border border-slate-200 relative"
            >
              <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-mono font-bold text-[#07478f]">
                    {previewPrescription.bookingId}
                  </p>
                  <h4 className="text-base font-extrabold text-slate-900">
                    Prescription — {previewPrescription.patientName}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewPrescription.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#07478f] text-xs font-bold transition-colors"
                  >
                    Open in New Tab <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewPrescription(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-2 flex items-center justify-center max-h-[75vh] overflow-auto">
                <img
                  src={previewPrescription.url}
                  alt={`Prescription for ${previewPrescription.patientName}`}
                  className="max-h-[70vh] w-auto object-contain rounded-xl"
                />
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </PageTransition>
  )
}

