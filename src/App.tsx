import { useEffect, useMemo, useState } from 'react'
import {
  Home, CalendarDays, BookOpen, ChartNoAxesColumnIncreasing, Settings, Plus,
  Bell, CheckCircle2, Circle, Clock3, NotebookPen, Timer, GraduationCap,
  Languages, Trash2, Flame, Target, Menu, X, ChevronRight, AlarmClock,
  BookMarked, Sparkles, ListTodo
} from 'lucide-react'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

type Task = { id: string; title: string; subject: string; date: string; time: string; done: boolean }
type Note = { id: string; title: string; body: string; updated: string }
type Subject = { id: string; name: string; color: string }
type Tab = 'home' | 'schedule' | 'subjects' | 'progress' | 'notes' | 'english'
const today = () => new Date().toISOString().slice(0, 10)
const uid = () => Math.random().toString(36).slice(2, 10)
const quotes = [
  'Small progress every day adds up to big results.',
  'You do not have to be perfect. You just have to keep learning.',
  'Your future is built by what you do today.',
  'One focused hour is better than a day of distraction.',
  'Every expert was once a beginner.'
]
const starterSubjects: Subject[] = [
  { id: 's1', name: 'Mathematics', color: '#8b7cff' },
  { id: 's2', name: 'English', color: '#38bdf8' },
  { id: 's3', name: 'Physics', color: '#f59e0b' },
  { id: 's4', name: 'Biology', color: '#34d399' }
]
function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback }
}
function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [tasks, setTasks] = useState<Task[]>(() => read('zs_tasks', []))
  const [notes, setNotes] = useState<Note[]>(() => read('zs_notes', []))
  const [subjects, setSubjects] = useState<Subject[]>(() => read('zs_subjects', starterSubjects))
  const [studyMinutes, setStudyMinutes] = useState<number>(() => read('zs_minutes', 0))
  const [showTask, setShowTask] = useState(false)
  const [showNote, setShowNote] = useState(false)
  const [menu, setMenu] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState('Mathematics')
  const [taskDate, setTaskDate] = useState(today())
  const [taskTime, setTaskTime] = useState('17:00')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [quoteIndex, setQuoteIndex] = useState(new Date().getDate() % quotes.length)
  const [notice, setNotice] = useState('')
  const [englishDone, setEnglishDone] = useState<string[]>(() => read('zs_english', []))

  useEffect(() => { localStorage.setItem('zs_tasks', JSON.stringify(tasks)) }, [tasks])
  useEffect(() => { localStorage.setItem('zs_notes', JSON.stringify(notes)) }, [notes])
  useEffect(() => { localStorage.setItem('zs_subjects', JSON.stringify(subjects)) }, [subjects])
  useEffect(() => { localStorage.setItem('zs_minutes', JSON.stringify(studyMinutes)) }, [studyMinutes])
  useEffect(() => { localStorage.setItem('zs_english', JSON.stringify(englishDone)) }, [englishDone])
  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => setTimerSeconds(s => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])
  const todaysTasks = tasks.filter(t => t.date === today())
  const completedToday = todaysTasks.filter(t => t.done).length
  const weekTasks = tasks.filter(t => {
    const d = new Date(t.date + 'T12:00:00')
    const now = new Date()
    const start = new Date(now); start.setDate(now.getDate() - now.getDay())
    const end = new Date(start); end.setDate(start.getDate() + 7)
    return d >= start && d < end
  })
  const weekDone = weekTasks.filter(t => t.done).length
  const weeklyMinutes = studyMinutes
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const timeLabel = (n: number) => `${Math.floor(n / 60)}h ${n % 60}m`
  const timerLabel = `${String(Math.floor(timerSeconds / 3600)).padStart(2, '0')}:${String(Math.floor(timerSeconds / 60) % 60).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`

  async function requestNotifications() {
    if (!Capacitor.isNativePlatform()) {
      setNotice('Browser preview: notifications work after installing the Android app.'); return false
    }
    const permission = await LocalNotifications.requestPermissions()
    return permission.display === 'granted'
  }
  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!taskTitle.trim()) return
    const task: Task = { id: uid(), title: taskTitle.trim(), subject: taskSubject, date: taskDate, time: taskTime, done: false }
    setTasks(old => [...old, task])
    setShowTask(false); setTaskTitle('')
    if (taskDate >= today()) {
      const granted = await requestNotifications()
      if (granted) {
        const at = new Date(`${taskDate}T${taskTime}:00`)
        if (at.getTime() > Date.now()) {
          try {
            await LocalNotifications.schedule({ notifications: [{
              id: Math.floor(Date.now() % 2000000000), title: 'ZEDO SUMER reminder',
              body: `${task.title} · ${task.subject}`, schedule: { at },
              sound: 'default', smallIcon: 'ic_stat_icon_config_sample'
            }] })
            setNotice('Task saved and reminder scheduled.')
          } catch { setNotice('Task saved. Notification could not be scheduled on this device.') }
        } else setNotice('Task saved. Choose a future time for its reminder.')
      }
    } else setNotice('Task saved offline.')
  }
  function finishTimer() {
    const mins = Math.max(1, Math.round(timerSeconds / 60))
    setStudyMinutes(v => v + mins); setTimerSeconds(0); setTimerRunning(false)
    setNotice(`${mins} study minutes added to your progress.`)
  }
  function addNote(e: React.FormEvent) {
    e.preventDefault()
    if (!noteTitle.trim() && !noteBody.trim()) return
    setNotes(old => [{ id: uid(), title: noteTitle.trim() || 'Untitled note', body: noteBody.trim(), updated: new Date().toLocaleString() }, ...old])
    setNoteTitle(''); setNoteBody(''); setShowNote(false)
  }
  function toggleTask(id: string) { setTasks(old => old.map(t => t.id === id ? { ...t, done: !t.done } : t)) }
  function nav(to: Tab) { setTab(to); setMenu(false) }
  const navItems: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home }, { id: 'schedule', label: 'Planner', icon: CalendarDays },
    { id: 'subjects', label: 'Subjects', icon: BookOpen }, { id: 'progress', label: 'Progress', icon: ChartNoAxesColumnIncreasing },
    { id: 'notes', label: 'Notes', icon: NotebookPen }, { id: 'english', label: 'English', icon: Languages }
  ]
  const pageTitle = navItems.find(n => n.id === tab)?.label ?? 'Home'

  return <div className="app-shell">
    <aside className={`sidebar ${menu ? 'open' : ''}`}>
      <div className="brand"><div className="brand-icon"><GraduationCap size={22}/></div><div><b>ZEDO SUMER</b><small>STUDENT SPACE</small></div><button className="close-menu" onClick={() => setMenu(false)}><X/></button></div>
      <div className="side-label">WORKSPACE</div>
      {navItems.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => nav(item.id)}><Icon size={18}/>{item.label}</button> })}
      <div className="side-bottom"><div className="offline-pill"><span/> Offline-ready</div><small>Your learning, your pace.</small></div>
    </aside>
    {menu && <div className="scrim" onClick={() => setMenu(false)}/>}
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMenu(true)}><Menu/></button><div><span className="eyebrow">MY STUDENT LIFE</span><h1>{pageTitle}</h1></div><button className="icon-btn" title="Notifications" onClick={() => setNotice('Your reminders are managed from Planner.') }><Bell size={19}/></button></header>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}

      {tab === 'home' && <div className="content">
        <section className="welcome"><div><span className="eyebrow">YOUR PERSONAL STUDY COMPANION</span><h2>{greeting}, learner <span>✦</span></h2><p>Every small step takes you closer to your goals.</p></div><div className="welcome-art"><GraduationCap size={54}/></div></section>
        <section className="quote-card"><div className="quote-icon"><Sparkles size={18}/></div><div><span className="eyebrow">TODAY'S MOTIVATION</span><p>“{quotes[quoteIndex]}”</p></div><button className="subtle-btn" onClick={() => setQuoteIndex((quoteIndex + 1) % quotes.length)}>New quote ↗</button></section>
        <div className="section-heading"><div><span className="eyebrow">AT A GLANCE</span><h3>Your overview</h3></div><span className="date-chip">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span></div>
        <div className="stats-grid">
          <Stat icon={<ListTodo/>} label="Today's tasks" value={`${completedToday}/${todaysTasks.length}`} tone="purple"/>
          <Stat icon={<Clock3/>} label="Study time" value={timeLabel(studyMinutes)} tone="blue"/>
          <Stat icon={<BookOpen/>} label="Subjects" value={`${subjects.length}`} tone="orange"/>
          <Stat icon={<Target/>} label="Weekly tasks done" value={`${weekDone}/${weekTasks.length}`} tone="green"/>
        </div>
        <div className="section-heading"><div><span className="eyebrow">STAY ON TRACK</span><h3>Today's plan</h3></div><button className="text-btn" onClick={() => nav('schedule')}>View planner <ChevronRight size={15}/></button></div>
        <TaskList tasks={todaysTasks.slice().sort((a,b) => a.time.localeCompare(b.time)).slice(0,4)} onToggle={toggleTask}/>
        <div className="quick-row"><button className="quick-card" onClick={() => setShowTask(true)}><span className="quick-icon purple"><Plus/></span><b>Add a task</b><small>Plan your next study session</small></button><button className="quick-card" onClick={() => nav('progress')}><span className="quick-icon blue"><Timer/></span><b>Study timer</b><small>Track focused study time</small></button></div>
      </div>}

      {tab === 'schedule' && <div className="content">
        <section className="page-intro"><span className="eyebrow">PLAN YOUR DAY</span><h2>Make time for what matters.</h2><p>Add study sessions, assignments and reminders.</p><button className="primary-btn" onClick={() => setShowTask(true)}><Plus size={17}/> Add task & reminder</button></section>
        <div className="section-heading"><div><span className="eyebrow">YOUR TASKS</span><h3>All planned tasks</h3></div><span className="date-chip">{tasks.length} total</span></div>
        <TaskList tasks={tasks.slice().sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))} onToggle={toggleTask} onDelete={id => setTasks(old => old.filter(t => t.id !== id))} showDate/>
        {tasks.length === 0 && <Empty icon={<CalendarDays/>} title="Your planner is clear" text="Add your first task and set a reminder."/>}
      </div>}

      {tab === 'subjects' && <div className="content">
        <section className="page-intro"><span className="eyebrow">YOUR LEARNING LIST</span><h2>My subjects</h2><p>Keep the school subjects you are currently studying in one place.</p></section>
        <div className="subject-grid">{subjects.map(s => <div className="subject-card" key={s.id}><span className="subject-dot" style={{background:s.color}}/><div><b>{s.name}</b><small>{tasks.filter(t => t.subject === s.name && !t.done).length} open tasks</small></div><button className="mini-icon" onClick={() => setSubjects(old => old.filter(x => x.id !== s.id))} aria-label={`Delete ${s.name}`}><Trash2 size={15}/></button></div>)}</div>
        <AddSubject onAdd={name => setSubjects(old => [...old, {id:uid(), name, color:['#8b7cff','#38bdf8','#f59e0b','#34d399'][old.length%4]}])}/>
      </div>}

      {tab === 'progress' && <div className="content">
        <section className="page-intro"><span className="eyebrow">CONSISTENCY BUILDS SUCCESS</span><h2>Your progress</h2><p>A simple weekly view of your effort and completed tasks.</p></section>
        <div className="stats-grid"><Stat icon={<Clock3/>} label="Tracked study time" value={timeLabel(studyMinutes)} tone="blue"/><Stat icon={<CheckCircle2/>} label="Tasks completed" value={`${tasks.filter(t=>t.done).length}`} tone="green"/><Stat icon={<Flame/>} label="Tasks this week" value={`${weekDone}/${weekTasks.length}`} tone="purple"/><Stat icon={<BookMarked/>} label="Saved notes" value={`${notes.length}`} tone="orange"/></div>
        <section className="panel timer-panel"><div className="panel-head"><div><span className="eyebrow">FOCUS SESSION</span><h3>Study timer</h3></div><span className="timer-badge"><Timer size={15}/> Focus mode</span></div><div className="timer-display">{timerLabel}</div><p className="muted center">Pause whenever you need a break. Finish to save your study time.</p><div className="timer-actions"><button className="primary-btn" onClick={() => setTimerRunning(v => !v)}>{timerRunning ? 'Pause timer' : 'Start studying'}</button><button className="secondary-btn" disabled={timerSeconds===0} onClick={finishTimer}>Finish & save</button><button className="secondary-btn" disabled={timerSeconds===0} onClick={() => {setTimerSeconds(0);setTimerRunning(false)}}>Reset</button></div></section>
        <section className="panel"><div className="panel-head"><div><span className="eyebrow">WEEKLY STUDY REPORT</span><h3>Task completion</h3></div><span className="date-chip">{weekDone} completed</span></div><div className="progress-track"><div style={{width:`${weekTasks.length ? weekDone/weekTasks.length*100 : 0}%`}}/></div><p className="muted">{weekTasks.length ? Math.round(weekDone/weekTasks.length*100) : 0}% of tasks scheduled this week completed.</p><div className="report-line"><span>Study time recorded</span><b>{timeLabel(weeklyMinutes)}</b></div><div className="report-line"><span>Tasks remaining</span><b>{weekTasks.length-weekDone}</b></div></section>
      </div>}

      {tab === 'notes' && <div className="content"><section className="page-intro"><span className="eyebrow">YOUR PERSONAL SPACE</span><h2>Notes & ideas</h2><p>Save class notes, reminders and thoughts privately on this device.</p><button className="primary-btn" onClick={() => setShowNote(true)}><Plus size={17}/> Create note</button></section>
        {notes.length ? <div className="notes-grid">{notes.map(n => <article className="note-card" key={n.id}><div className="note-top"><NotebookPen size={18}/><button className="mini-icon" onClick={() => setNotes(old => old.filter(x => x.id !== n.id))}><Trash2 size={15}/></button></div><h3>{n.title}</h3><p>{n.body}</p><small>{n.updated}</small></article>)}</div> : <Empty icon={<NotebookPen/>} title="No notes yet" text="Create your first note. It will be saved on this device."/>}
      </div>}

      {tab === 'english' && <div className="content"><section className="page-intro"><span className="eyebrow">PRACTICE A LITTLE EVERY DAY</span><h2>English learning</h2><p>Short beginner-friendly practice. Mark each activity when you finish.</p></section><div className="english-card"><div className="english-icon"><Languages size={25}/></div><span className="eyebrow">DAILY PRACTICE</span><h3>Build your English step by step</h3><p>Try these small activities and practise speaking aloud.</p>{[{id:'vocab',title:'Learn 5 new words',desc:'Write each word and its meaning.'},{id:'speaking',title:'Speak for 2 minutes',desc:'Introduce yourself and describe your day.'},{id:'writing',title:'Write 5 sentences',desc:'Use simple present tense.'},{id:'reading',title:'Read a short paragraph',desc:'Read slowly and explain the meaning.'}].map(a=><button className="english-task" key={a.id} onClick={() => setEnglishDone(old => old.includes(a.id)?old.filter(x=>x!==a.id):[...old,a.id])}><span className={englishDone.includes(a.id)?'checked-box checked':'checked-box'}>{englishDone.includes(a.id)?'✓':''}</span><span><b>{a.title}</b><small>{a.desc}</small></span></button>)}</div><p className="muted center">{englishDone.length}/4 activities completed. Your progress is saved offline.</p></div>}

      <footer>© {new Date().getFullYear()} ZEDO SUMER <span>•</span> Learn. Plan. Grow.</footer>
    </main>
    {showTask && <Modal title="Add task & reminder" onClose={() => setShowTask(false)}><form onSubmit={addTask} className="form-stack"><label>Task name<input required value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="e.g. Revise algebra"/></label><label>Subject<select value={taskSubject} onChange={e=>setTaskSubject(e.target.value)}>{subjects.map(s=><option key={s.id}>{s.name}</option>)}{subjects.length===0&&<option>General</option>}</select></label><div className="form-two"><label>Date<input type="date" required value={taskDate} onChange={e=>setTaskDate(e.target.value)}/></label><label>Reminder time<input type="time" required value={taskTime} onChange={e=>setTaskTime(e.target.value)}/></label></div><p className="form-hint"><Bell size={14}/> Android notification permission is requested when you save. Tasks also stay saved offline.</p><button className="primary-btn full" type="submit">Save task & reminder</button></form></Modal>}
    {showNote && <Modal title="Create a personal note" onClose={() => setShowNote(false)}><form onSubmit={addNote} className="form-stack"><label>Title<input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Note title"/></label><label>Your note<textarea rows={6} value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="Write your ideas here..."/></label><button className="primary-btn full" type="submit">Save note</button></form></Modal>}
  </div>
}

function Stat({icon,label,value,tone}:{icon:React.ReactNode;label:string;value:string;tone:string}) {
  return <div className="stat-card"><span className={`stat-icon ${tone}`}>{icon}</span><span className="stat-label">{label}</span><b>{value}</b></div>
}
function TaskList({tasks,onToggle,onDelete,showDate=false}:{tasks:Task[];onToggle:(id:string)=>void;onDelete?:(id:string)=>void;showDate?:boolean}) {
  if (!tasks.length) return <Empty icon={<CheckCircle2/>} title="Nothing planned here" text="Enjoy the free space or add a task to get started."/>
  return <div className="task-list">{tasks.map(t=><div className={`task-row ${t.done?'task-done':''}`} key={t.id}><button className="check-task" onClick={()=>onToggle(t.id)}>{t.done?<CheckCircle2 size={21}/>:<Circle size={21}/>}</button><div className="task-main"><b>{t.title}</b><small>{t.subject} · {showDate ? t.date : 'Today'} · {t.time}</small></div><span className="task-time"><Clock3 size={13}/>{t.time}</span>{onDelete&&<button className="mini-icon" onClick={()=>onDelete(t.id)}><Trash2 size={15}/></button>}</div>)}</div>
}
function Empty({icon,title,text}:{icon:React.ReactNode;title:string;text:string}) {
  return <div className="empty-state"><span>{icon}</span><b>{title}</b><p>{text}</p></div>
}
function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:React.ReactNode}) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>{children}</div></div>
}
function AddSubject({onAdd}:{onAdd:(name:string)=>void}) {
  const [name,setName]=useState('')
  return <form className="add-subject" onSubmit={e=>{e.preventDefault();if(name.trim()){onAdd(name.trim());setName('')}}}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Add a subject, e.g. Chemistry"/><button className="primary-btn" type="submit"><Plus size={16}/> Add subject</button></form>
}
