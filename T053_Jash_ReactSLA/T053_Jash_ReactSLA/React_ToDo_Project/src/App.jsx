import React, { useEffect, useMemo, useState } from 'react'

const starterEvents = [
  { id: 1, title: 'React & UI Workshop', category: 'Technical', date: '2026-09-12', registrationDeadline: '2026-09-10', venue: 'Seminar Hall', time: '8:30 AM - 10:30 AM', seats: 80, desc: 'Learn JSX, components and responsive CSS with a small practical activity.', covered: 'JSX basics, React components, props, events, CSS Grid, Flexbox and responsive design.', image: '/event-tech.svg' },
  { id: 2, title: 'Node JS Lab Day', category: 'Technical', date: '2026-09-14', registrationDeadline: '2026-09-12', venue: 'Computer Lab 2', time: '9:00 AM - 11:00 AM', seats: 45, desc: 'Practice modules, HTTP, File System, URL, streams and events.', covered: 'Node modules, npm, HTTP server, File System, URL module, EventEmitter, Buffers and Streams.', image: '/event-node.svg' },
  { id: 3, title: 'Campus Music Night', category: 'Cultural', date: '2026-09-18', registrationDeadline: '2026-09-16', venue: 'Open Air Stage', time: '5:30 PM - 8:30 PM', seats: 200, desc: 'A student-run evening of music and performances.', covered: 'Live music, student performances, open mic and cultural activities.', image: '/event-cultural.svg' },
  { id: 4, title: 'Sports Meet 2026', category: 'Sports', date: '2026-09-20', registrationDeadline: '2026-09-18', venue: 'College Ground', time: '7:30 AM - 12:00 PM', seats: 120, desc: 'Inter-class sports, football, badminton and team events.', covered: 'Football, badminton, relay races, team games and prize distribution.', image: '/event-sports.svg' },
  { id: 5, title: 'Eco Innovation Fair', category: 'Academic', date: '2026-09-24', registrationDeadline: '2026-09-22', venue: 'Main Block', time: '10:00 AM - 1:00 PM', seats: 60, desc: 'Student projects and simple ideas related to sustainability.', covered: 'Student project displays, recycling ideas, green technology and short presentations.', image: '/event-academic.svg' },
  { id: 6, title: 'Photography Walk', category: 'Club', date: '2026-09-27', registrationDeadline: '2026-09-25', venue: 'Campus Garden', time: '4:00 PM - 6:00 PM', seats: 30, desc: 'A relaxed campus photo walk for students.', covered: 'Basic composition, framing, campus photography and sharing photos.', image: '/event-club.svg' }
]

const defaultImages = {
  Technical: '/event-tech.svg',
  Cultural: '/event-cultural.svg',
  Sports: '/event-sports.svg',
  Academic: '/event-academic.svg',
  Club: '/event-club.svg'
}

const EVENTS_KEY = 'college_event_hub_events_v1'
const REGISTRATIONS_KEY = 'college_event_hub_registrations_v1'

function formatDate(value) {
  if (!value) return 'Date not added'
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

function isRegistrationOpen(event) {
  if (!event.registrationDeadline) return true
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const deadline = new Date(`${event.registrationDeadline}T23:59:59`)
  return today <= deadline
}

function defaultRegistrationDeadline(date) {
  if (!date) return ''
  const eventDate = new Date(`${date}T00:00:00`)
  eventDate.setDate(eventDate.getDate() - 2)
  return eventDate.toISOString().slice(0, 10)
}

function validateSapId(sapId) {
  if (!/^\d{11}$/.test(sapId)) return false
  const value = Number(sapId)
  return value >= 57508240001 && value <= 57508240999
}

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function normalizeEvents(events) {
  return events.map(event => ({
    ...event,
    registrationDeadline: event.registrationDeadline || defaultRegistrationDeadline(event.date)
  }))
}

function EventCard({ event, registered, onRegister, onOpen }) {
  const registrationOpen = isRegistrationOpen(event)
  return (
    <article className="event-card" onClick={() => onOpen(event)}>
      <div className="event-image">
        <img src={event.image || defaultImages[event.category]} alt={`${event.title} poster`} />
        <span className="event-category badge bg-primary">{event.category}</span>
      </div>
      <div className="event-body">
        <p className="date">{formatDate(event.date)} · {event.venue}</p>
        {event.time && <p className="event-time">🕒 {event.time}</p>}
        <p className={registrationOpen ? 'registration-deadline' : 'registration-deadline expired'}>
          {registrationOpen ? `Registration closes ${formatDate(event.registrationDeadline)}` : 'Registration closed'}
        </p>
        <h3>{event.title}</h3>
        {event.desc ? <p className="description">{event.desc}</p> : <p className="description muted">No description added.</p>}
        <div className="card-bottom">
          <span>{event.seats} seats</span>
          <button className="btn btn-outline-primary" onClick={(e) => { e.stopPropagation(); onRegister(event.id) }} disabled={registered || !registrationOpen}>
            {registered ? 'Registered ✓' : !registrationOpen ? 'Registration Closed' : 'Register'}
          </button>
        </div>
      </div>
    </article>
  )
}

function EventForm({ onSave, initialEvent = null, submitLabel = 'Add Event' }) {
  const [form, setForm] = useState({
    title: initialEvent?.title || '', category: initialEvent?.category || 'Technical', date: initialEvent?.date || '',
    registrationDeadline: initialEvent?.registrationDeadline || defaultRegistrationDeadline(initialEvent?.date || ''),
    venue: initialEvent?.venue || '', time: initialEvent?.time || '', seats: initialEvent?.seats || 40,
    desc: initialEvent?.desc || '', covered: initialEvent?.covered || '', image: initialEvent?.image || ''
  })
  const [imageName, setImageName] = useState(initialEvent?.image?.startsWith('data:') ? 'Existing uploaded image' : 'No image selected')

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const chooseImage = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageName('Please choose an image file')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setForm(prev => ({ ...prev, image: reader.result }))
      setImageName(file.name)
    }
    reader.readAsDataURL(file)
  }

  const submit = e => {
    e.preventDefault()
    if (!form.title.trim() || !form.date || !form.registrationDeadline || !form.venue.trim()) {
      alert('Please fill Event Name, Registration Deadline, Date and Venue.')
      return
    }
    if (form.registrationDeadline > form.date) {
      alert('Registration deadline cannot be after the event date.')
      return
    }
    onSave({
      ...form,
      title: form.title.trim(), venue: form.venue.trim(), desc: form.desc.trim(), covered: form.covered.trim(),
      seats: Math.max(1, Number(form.seats) || 1), image: form.image || defaultImages[form.category]
    })
  }

  return (
    <form className="create-form" onSubmit={submit}>
      <div className="form-note"><strong>Required:</strong> Event Name, Registration Deadline, Date and Venue.<span> Registration closes after the deadline. Time, What will be covered, Description and Image are optional.</span></div>
      <div className="form-grid">
        <label>Event name *<input className="form-control" value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Coding Club Meetup" /></label>
        <label>Category<select className="form-select" value={form.category} onChange={e => update('category', e.target.value)}><option>Technical</option><option>Cultural</option><option>Sports</option><option>Academic</option><option>Club</option></select></label>
        <label>Registration deadline *<input className="form-control" type="date" value={form.registrationDeadline} max={form.date || undefined} onChange={e => update('registrationDeadline', e.target.value)} /><span className="file-name">Students cannot register after this date.</span></label>
        <label>Date *<input className="form-control" type="date" value={form.date} min={form.registrationDeadline || undefined} onChange={e => update('date', e.target.value)} /></label>
        <label>Venue *<input className="form-control" value={form.venue} onChange={e => update('venue', e.target.value)} placeholder="e.g. Room 204" /></label>
        <label>Seats<input className="form-control" type="number" min="1" value={form.seats} onChange={e => update('seats', e.target.value)} /></label>
        <label>Time duration <span className="optional">(optional)</span><input className="form-control" value={form.time} onChange={e => update('time', e.target.value)} placeholder="e.g. 8:30 AM - 10:30 AM" /></label>
        <label>What will be covered <span className="optional">(optional)</span><textarea className="form-control" value={form.covered} onChange={e => update('covered', e.target.value)} placeholder="e.g. JSX, components, props and responsive CSS..." rows="4" /></label>
        <label>Description <span className="optional">(optional)</span><textarea className="form-control" value={form.desc} onChange={e => update('desc', e.target.value)} placeholder="Add a short description..." rows="4" /></label>
        <label className="image-upload">Event image <span className="optional">(optional)</span><input className="form-control" type="file" accept="image/*" onChange={chooseImage} /><span className="file-name">{imageName}</span></label>
        {form.image && <div className="image-preview"><img src={form.image} alt="Selected event preview" /><span>Image preview</span></div>}
      </div>
      <button className="btn btn-primary primary wide" type="submit">{submitLabel}</button>
    </form>
  )
}

function RegistrationForm({ event, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: '', department: '', sapId: '', rollNo: '', semester: '' })
  const allowedDepartments = ['Computer Engineering', 'Information Technology', 'Cybersecurity', 'AI and Data Science', 'AI and Machine Learning', 'Computer Science']
  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const submit = e => {
    e.preventDefault()
    if (!form.name.trim() || !form.department.trim() || !form.sapId.trim() || !form.rollNo.trim() || !form.semester) {
      alert('Please fill Name, Department, SAP ID, Roll No. and Semester.')
      return
    }
    if (!validateSapId(form.sapId.trim())) {
      alert('Invalid SAP ID')
      return
    }
    const semester = Number(form.semester)
    if (!allowedDepartments.includes(form.department)) {
      alert('Invalid Department. Please select a department from the approved college list.')
      return
    }
    if (!Number.isInteger(semester) || semester < 1 || semester > 6) {
      alert('Invalid semester. Please enter a semester from 1 to 6.')
      return
    }
    onSubmit({ name: form.name.trim(), department: form.department.trim(), sapId: form.sapId.trim(), rollNo: form.rollNo.trim(), semester })
  }
  return (
    <form className="registration-form" onSubmit={submit}>
      <div className="form-note"><strong>Registration Details:</strong> Name, Department, SAP ID, Roll No. and Semester are required. Registration is accepted only before the event deadline.</div>
      <div className="registration-grid">
        <label>Full Name *<input className="form-control" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Enter your full name" autoFocus /></label>
        <label>Department *<select className="form-select" value={form.department} onChange={e => update('department', e.target.value)}><option value="">Select department</option>{allowedDepartments.map(department => <option key={department} value={department}>{department}</option>)}</select></label>
        <label>SAP ID *<input className="form-control" value={form.sapId} onChange={e => update('sapId', e.target.value.replace(/\D/g, '').slice(0, 11))} inputMode="numeric" maxLength="11" placeholder="Enter SAP ID" /></label>
        <label>Roll No. *<input className="form-control" value={form.rollNo} onChange={e => update('rollNo', e.target.value)} placeholder="Enter roll number" /></label>
        <label>Semester *<select className="form-select" value={form.semester} onChange={e => update('semester', e.target.value)}><option value="">Select semester</option>{[1,2,3,4,5,6].map(value => <option key={value} value={value}>Semester {value}</option>)}</select><span className="file-name">Only semesters 1 to 6 are accepted.</span></label>
      </div>
      <div className="registration-actions"><button type="button" className="secondary" onClick={onCancel}>Cancel</button><button className="btn btn-primary primary" type="submit">Confirm Registration</button></div>
    </form>
  )
}

function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const submit = e => {
    e.preventDefault()
    if (username === 'admin' && password === 'admin123') onLogin()
    else alert('Invalid credentials')
  }
  return (
    <section className="auth-panel">
      <div className="auth-card">
        <p className="eyebrow">ADMIN PORTAL</p>
        <h1>College Event Administration</h1>
        <form onSubmit={submit} className="auth-form">
          <label>Username<input className="form-control" value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter Username" /></label>
          <label>Password<input className="form-control" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" /></label>
          <button className="btn btn-primary primary wide" type="submit">Admin Login</button>
        </form>
      </div>
    </section>
  )
}

function AdminDashboard({ events, registrations, onAdd, onEdit, onDelete, onLogout }) {
  const [editingEvent, setEditingEvent] = useState(null)
  const [showCreate, setShowCreate] = useState(false)

  const saveNew = event => {
    onAdd(event)
    setShowCreate(false)
  }
  const saveEdit = event => {
    onEdit({ ...event, id: editingEvent.id })
    setEditingEvent(null)
  }

  return (
    <section className="admin-dashboard">
      <div className="admin-header">
        <div><p className="eyebrow">ADMIN PORTAL</p><h1>Event Management Dashboard</h1><p className="page-intro">Manage campus events and review student registrations.</p></div>
        <button className="secondary" onClick={onLogout}>Logout</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><strong>{events.length}</strong><span>Total Events</span></div>
        <div className="stat-card"><strong>{registrations.length}</strong><span>Total Registrations</span></div>
        <div className="stat-card"><strong>{new Set(registrations.map(r => r.sapId)).size}</strong><span>Students Registered</span></div>
      </div>

      <div className="admin-section">
        <div className="section-head"><div><p className="eyebrow">EVENT MANAGEMENT</p><h2>Events</h2></div><button className="btn btn-primary primary" onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Close Form' : '+ Add Event'}</button></div>
        {showCreate && <EventForm onSave={saveNew} submitLabel="Publish Event" />}
        <div className="admin-event-list">
          {events.map(event => (
            <div className="admin-event-row" key={event.id}>
              <img src={event.image || defaultImages[event.category]} alt="" />
              <div className="admin-event-info"><strong>{event.title}</strong><span>{formatDate(event.date)} · Registration closes {formatDate(event.registrationDeadline)} · {event.venue} · {event.category}</span></div>
              <span className="registration-count">{registrations.filter(r => r.eventId === event.id).length} registrations</span>
              <div className="row-actions"><button onClick={() => setEditingEvent(event)}>Edit</button><button className="danger" onClick={() => onDelete(event.id)}>Delete</button></div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-section">
        <div className="section-head"><div><p className="eyebrow">STUDENT DATA</p><h2>Event Registrations</h2></div></div>
        {registrations.length === 0 ? <div className="empty">No student registrations yet.</div> : (
          <div className="table-wrap"><table className="table table-hover align-middle mb-0"><thead><tr><th>Student</th><th>Department</th><th>SAP ID</th><th>Roll No.</th><th>Semester</th><th>Event</th><th>Registered On</th></tr></thead><tbody>
            {registrations.map(reg => <tr key={reg.id}><td>{reg.name}</td><td>{reg.department}</td><td>{reg.sapId}</td><td>{reg.rollNo}</td><td>{reg.semester}</td><td>{reg.eventTitle}</td><td>{new Date(reg.registeredAt).toLocaleString('en-IN')}</td></tr>)}
          </tbody></table></div>
        )}
      </div>

      {editingEvent && <div className="modal-backdrop" onClick={() => setEditingEvent(null)}><div className="admin-edit-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setEditingEvent(null)}>×</button><div className="modal-content"><p className="eyebrow">EDIT EVENT</p><h2>{editingEvent.title}</h2><EventForm initialEvent={editingEvent} onSave={saveEdit} submitLabel="Save Changes" /></div></div></div>}
    </section>
  )
}

class ClassDemo extends React.Component {
  render() {
    return <div className="class-demo"><strong>React Class Component</strong><span>This small component demonstrates the Unit III class-component topic.</span></div>
  }
}

function NodeLab() {
  const [result, setResult] = useState('Click a topic to see its simple Node.js explanation.')
  const run = name => setResult({
    http: 'HTTP Server: receives a request and sends a response.', fs: 'File System: reads and writes files using the fs module.',
    events: 'EventEmitter: listeners can respond when an event happens.', buffer: 'Buffer: stores binary data and can combine request chunks.',
    stream: 'Streams: process data in smaller chunks instead of loading everything at once.', db: 'MySQL uses tables and SQL; events.json shows a simple document-style NoSQL idea.'
  }[name])
  return <section className="lab-panel"><div className="section-head"><div><p className="eyebrow">UNIT II</p><h2>Node JS Practice</h2></div><span className="pill">Node.js</span></div><p className="lab-intro">Small buttons below demonstrate the Node.js topics used in the project.</p><div className="node-buttons">{[['http','HTTP Server'],['fs','File System'],['events','EventEmitter'],['buffer','Buffer'],['stream','Streams'],['db','MySQL / NoSQL']].map(([id,label]) => <button className="btn btn-outline-secondary btn-sm" key={id} onClick={() => run(id)}>{label}</button>)}</div><pre>{result}</pre></section>
}

function MediaLab() {
  return <section className="media-lab"><div className="section-head"><div><p className="eyebrow">UNIT I</p><h2>Responsive Media Practice</h2></div></div><div className="media-grid"><div className="picture-demo"><picture><source media="(max-width: 600px)" srcSet="/mobile-poster.svg" /><img src="/event-poster.svg" alt="Responsive campus event poster" /></picture><span>HTML5 picture · responsive image · max-width</span></div><div className="video-demo"><video controls muted loop poster="/event-poster.svg"><source src="/event-demo.mp4" type="video/mp4" />Your browser does not support video.</video><span>HTML5 video demonstration</span></div></div><div className="fireworks" aria-label="CSS3 fireworks animation">{[1,2,3,4,5].map(n => <i key={n}></i>)}</div><p className="center-note">CSS3 animation · Grid · Flexbox · media queries · responsive media</p></section>
}

function App() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [tab, setTab] = useState('student')
  const [events, setEvents] = useState(() => normalizeEvents(loadStorage(EVENTS_KEY, starterEvents)))
  const [registrations, setRegistrations] = useState(() => loadStorage(REGISTRATIONS_KEY, []))
  const [studentProfile, setStudentProfile] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [registrationEvent, setRegistrationEvent] = useState(null)
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)

  useEffect(() => localStorage.setItem(EVENTS_KEY, JSON.stringify(events)), [events])
  useEffect(() => localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(registrations)), [registrations])

  const filtered = useMemo(() => {
    const text = query.toLowerCase().trim()
    return events.filter(event => (filter === 'All' || event.category === filter) && `${event.title} ${event.category} ${event.venue}`.toLowerCase().includes(text))
  }, [events, filter, query])

  const registeredFor = eventId => studentProfile ? registrations.some(r => r.eventId === eventId && r.sapId === studentProfile.sapId) : false

  const addEvent = event => setEvents(prev => [{ ...event, id: Date.now() }, ...prev])

  const editEvent = updated => setEvents(prev => prev.map(event => event.id === updated.id ? updated : event))

  const deleteEvent = id => {
    const event = events.find(item => item.id === id)
    if (!event) return
    if (!window.confirm(`Delete "${event.title}"? This will also remove its registrations.`)) return
    setEvents(prev => prev.filter(item => item.id !== id))
    setRegistrations(prev => prev.filter(reg => reg.eventId !== id))
  }

  const openRegistration = id => {
    const event = events.find(item => item.id === id)
    if (!event || registeredFor(id)) return
    if (!isRegistrationOpen(event)) {
      alert(`Registration for ${event.title} closed on ${formatDate(event.registrationDeadline)}.`)
      return
    }
    setRegistrationEvent(event)
  }

  const completeRegistration = details => {
    if (!registrationEvent) return
    if (!isRegistrationOpen(registrationEvent)) {
      alert(`Registration for ${registrationEvent.title} is closed. The deadline was ${formatDate(registrationEvent.registrationDeadline)}.`)
      setRegistrationEvent(null)
      return
    }
    if (!validateSapId(details.sapId)) {
      alert('Invalid SAP ID')
      return
    }
    if (!Number.isInteger(Number(details.semester)) || Number(details.semester) < 1 || Number(details.semester) > 6) {
      alert('Invalid semester. Please select a semester from 1 to 6.')
      return
    }
    const alreadyRegistered = registrations.some(r => r.eventId === registrationEvent.id && r.sapId === details.sapId)
    if (alreadyRegistered) {
      alert('This SAP ID is already registered for this event.')
      return
    }
    const registration = { id: Date.now(), eventId: registrationEvent.id, eventTitle: registrationEvent.title, ...details, registeredAt: new Date().toISOString() }
    setRegistrations(prev => [...prev, registration])
    setStudentProfile(details)
    setRegistrationEvent(null)
    setSelectedEvent(null)
    alert(`Registration successful for ${registrationEvent.title}.`)
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="brand"><div className="logo">CE</div><div><strong>College Event Hub</strong><span>Student & Admin Event Management</span></div></div>
        <nav>
          <button className={tab === 'student' ? 'active' : ''} onClick={() => setTab('student')}>Student Portal</button>
          <button className={tab === 'admin' ? 'active' : ''} onClick={() => setTab('admin')}>Admin Portal</button>
        </nav>
      </header>

      <main>
        {tab === 'student' && <>
          <section className="hero"><div><p className="eyebrow">STUDENT PORTAL</p><h1>Find what is happening<br /><em>around campus.</em></h1><p>Discover college events, view complete details and register using your student information.</p>{studentProfile ? <div className="student-badge"><strong>Logged in as {studentProfile.name}</strong><span>{studentProfile.department} · SAP ID {studentProfile.sapId} · Roll No. {studentProfile.rollNo} · Semester {studentProfile.semester}</span></div> : <p className="student-hint">You can browse events without logging in. Registration collects your student details.</p>}</div><div className="hero-note"><strong>{events.length}</strong><span>published events</span><small>Technical · Cultural · Sports · Academic · Club</small></div></section>
          <section className="toolbar"><div className="search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search events..." /></div><div className="filters">{['All','Technical','Cultural','Sports','Academic','Club'].map(category => <button key={category} className={filter === category ? 'selected' : ''} onClick={() => setFilter(category)}>{category}</button>)}</div></section>
          <section className="event-grid">{filtered.map(event => <EventCard key={event.id} event={event} registered={registeredFor(event.id)} onRegister={openRegistration} onOpen={setSelectedEvent} />)}{filtered.length === 0 && <div className="empty">No events found. Try another search or category.</div>}</section>
          <MediaLab /><NodeLab />
        </>}

        {tab === 'admin' && !adminLoggedIn && <AdminLogin onLogin={() => setAdminLoggedIn(true)} />}
        {tab === 'admin' && adminLoggedIn && <AdminDashboard events={events} registrations={registrations} onAdd={addEvent} onEdit={editEvent} onDelete={deleteEvent} onLogout={() => setAdminLoggedIn(false)} />}
      </main>

      {selectedEvent && <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}><div className="event-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelectedEvent(null)}>×</button><img className="modal-image" src={selectedEvent.image || defaultImages[selectedEvent.category]} alt={`${selectedEvent.title} poster`} /><div className="modal-content"><span className="modal-category">{selectedEvent.category}</span><h2>{selectedEvent.title}</h2><p className="modal-meta">📅 {formatDate(selectedEvent.date)} · 📍 {selectedEvent.venue}</p><p className="modal-meta">🕒 {selectedEvent.time || 'Time not added'}</p><p className={isRegistrationOpen(selectedEvent) ? 'modal-deadline' : 'modal-deadline expired'}>{isRegistrationOpen(selectedEvent) ? `Registration closes ${formatDate(selectedEvent.registrationDeadline)}` : `Registration closed on ${formatDate(selectedEvent.registrationDeadline)}`}</p><h4>What will be covered</h4><p>{selectedEvent.covered || 'No topics were added for this event.'}</p>{selectedEvent.desc && <><h4>About the event</h4><p>{selectedEvent.desc}</p></>}<div className="modal-bottom"><span>{selectedEvent.seats} seats available</span><button className="btn btn-primary primary" onClick={() => openRegistration(selectedEvent.id)} disabled={registeredFor(selectedEvent.id) || !isRegistrationOpen(selectedEvent)}>{registeredFor(selectedEvent.id) ? 'Registered ✓' : !isRegistrationOpen(selectedEvent) ? 'Registration Closed' : 'Register'}</button></div></div></div></div>}

      {registrationEvent && <div className="modal-backdrop" onClick={() => setRegistrationEvent(null)}><div className="registration-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setRegistrationEvent(null)}>×</button><div className="registration-content"><p className="eyebrow">EVENT REGISTRATION</p><h2>Register for {registrationEvent.title}</h2><p className="registration-intro">Enter your student details to complete the registration.</p><RegistrationForm event={registrationEvent} onSubmit={completeRegistration} onCancel={() => setRegistrationEvent(null)} /></div></div></div>}
      <footer><strong>College Event Hub</strong><br /><span>React JS · Bootstrap · Node.js · HTML5 · CSS3 · Student Portal + Admin Portal</span></footer>
    </div>
  )
}

export default App
