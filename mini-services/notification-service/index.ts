import { Server } from 'socket.io'

const PORT = 3005

const io = new Server(PORT, {
  cors: {
    origin: ['http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
})

console.log(`[MedCore Notification Service] Running on port ${PORT}`)

// In-memory notifications store
const notifications: Array<{
  id: string
  type: 'appointment' | 'lab' | 'billing' | 'emergency' | 'prescription' | 'system' | 'room' | 'nursing'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  timestamp: number
  read: boolean
  userId?: string
  data?: Record<string, unknown>
}> = []

// Simulated notification templates
const templates = [
  { type: 'appointment' as const, title: 'New Appointment', message: 'New appointment booked for Sarah Johnson - Cardiology', priority: 'medium' as const },
  { type: 'lab' as const, title: 'Lab Results Ready', message: 'Blood panel results for Ahmed Hassan are ready for review', priority: 'high' as const },
  { type: 'billing' as const, title: 'Payment Received', message: 'Payment of $450.00 received from Michael Brown', priority: 'low' as const },
  { type: 'emergency' as const, title: 'Emergency Alert', message: 'Critical patient alert - Room 3 ICU requires immediate attention', priority: 'critical' as const },
  { type: 'prescription' as const, title: 'Prescription Ready', message: 'Prescription #RX-2025-0842 is ready for pickup at pharmacy', priority: 'medium' as const },
  { type: 'room' as const, title: 'Room Status Change', message: 'Room 205 is now available - housekeeping completed', priority: 'low' as const },
  { type: 'nursing' as const, title: 'Medication Due', message: 'Scheduled medication due for patient in Room 12 - Ward B', priority: 'high' as const },
  { type: 'system' as const, title: 'System Update', message: 'Database backup completed successfully', priority: 'low' as const },
  { type: 'appointment' as const, title: 'Appointment Reminder', message: 'Dr. Sarah Miller has an appointment in 15 minutes', priority: 'medium' as const },
  { type: 'lab' as const, title: 'Urgent Lab Order', message: 'STAT lab order received for ER patient - priority processing', priority: 'critical' as const },
  { type: 'billing' as const, title: 'Invoice Overdue', message: 'Invoice #INV-2025-1203 is 30 days overdue - $1,250.00', priority: 'high' as const },
  { type: 'emergency' as const, title: 'Code Blue', message: 'Code Blue alert activated in Emergency Department', priority: 'critical' as const },
  { type: 'prescription' as const, title: 'Drug Interaction Alert', message: 'Potential drug interaction detected in prescription for James Wilson', priority: 'critical' as const },
  { type: 'nursing' as const, title: 'Vitals Alert', message: 'Abnormal vitals detected for patient in ICU Bed 4', priority: 'high' as const },
]

let counter = 0

function generateNotification() {
  const template = templates[Math.floor(Math.random() * templates.length)]
  counter++
  return {
    id: `NTF-${String(counter).padStart(4, '0')}`,
    ...template,
    timestamp: Date.now(),
    read: false,
  }
}

// Connection handling
io.on('connection', (socket) => {
  console.log(`[Client connected] ${socket.id}`)

  // Send existing notifications on connect
  socket.emit('notifications:init', notifications.slice(-20))

  // Send current counts
  const unread = notifications.filter(n => !n.read).length
  socket.emit('notifications:count', { unread })

  // Handle mark as read
  socket.on('notifications:read', (notificationId: string) => {
    const notif = notifications.find(n => n.id === notificationId)
    if (notif) {
      notif.read = true
      const unreadCount = notifications.filter(n => !n.read).length
      io.emit('notifications:count', { unread: unreadCount })
      socket.emit('notifications:updated', notif)
    }
  })

  // Handle mark all as read
  socket.on('notifications:readAll', () => {
    notifications.forEach(n => { n.read = true })
    io.emit('notifications:count', { unread: 0 })
    socket.emit('notifications:allRead')
  })

  socket.on('disconnect', () => {
    console.log(`[Client disconnected] ${socket.id}`)
  })
})

// Simulate real-time notifications every 15-30 seconds
function sendRandomNotification() {
  const notif = generateNotification()
  notifications.push(notif)
  
  // Keep only last 100
  if (notifications.length > 100) {
    notifications.splice(0, notifications.length - 100)
  }
  
  io.emit('notifications:new', notif)
  
  const unread = notifications.filter(n => !n.read).length
  io.emit('notifications:count', { unread })

  console.log(`[Notification] ${notif.type}: ${notif.title}`)
  
  // Schedule next notification
  const delay = 15000 + Math.random() * 15000 // 15-30 seconds
  setTimeout(sendRandomNotification, delay)
}

// Start sending notifications after 5 seconds
setTimeout(sendRandomNotification, 5000)
