'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

export interface Notification {
  id: string
  type: 'appointment' | 'lab' | 'billing' | 'emergency' | 'prescription' | 'system' | 'room' | 'nursing'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  timestamp: number
  read: boolean
  data?: Record<string, unknown>
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Connect via gateway - use XTransformPort query param
    const socket = io('/?XTransformPort=3005', {
      transports: ['websocket', 'polling'],
      timeout: 5000,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('[Notifications] Connected')
      setConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('[Notifications] Disconnected')
      setConnected(false)
    })

    socket.on('connect_error', (err) => {
      console.log('[Notifications] Connection error:', err.message)
      setConnected(false)
    })

    socket.on('notifications:init', (initial: Notification[]) => {
      setNotifications(initial)
      setUnreadCount(initial.filter(n => !n.read).length)
    })

    socket.on('notifications:new', (notif: Notification) => {
      setNotifications(prev => [notif, ...prev].slice(0, 50))
      setUnreadCount(prev => prev + 1)
    })

    socket.on('notifications:count', ({ unread }: { unread: number }) => {
      setUnreadCount(unread)
    })

    socket.on('notifications:updated', (updated: Notification) => {
      setNotifications(prev => prev.map(n => n.id === updated.id ? updated : n))
    })

    socket.on('notifications:allRead', () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const markAsRead = useCallback((notificationId: string) => {
    socketRef.current?.emit('notifications:read', notificationId)
  }, [])

  const markAllAsRead = useCallback(() => {
    socketRef.current?.emit('notifications:readAll')
  }, [])

  return {
    notifications,
    unreadCount,
    connected,
    markAsRead,
    markAllAsRead,
  }
}
