'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { ChevronLeft, ChevronRight, Loader2, ArrowLeft, Save } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns'
import { es } from 'date-fns/locale'

const STATUS_COLORS = {
  available: 'bg-green-100 text-green-800 hover:bg-green-200',
  blocked: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  swapped: 'bg-blue-100 text-blue-800 cursor-not-allowed',
}

const STATUS_LABELS = {
  available: 'Disponible',
  blocked: 'Bloqueado',
  swapped: 'Swap',
}

export default function PropertyCalendarPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [property, setProperty] = useState<any>(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [availability, setAvailability] = useState<Record<string, 'available' | 'blocked' | 'swapped'>>({})
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set())
  const [selectedStatus, setSelectedStatus] = useState<'available' | 'blocked'>('available')
  const supabase = createClient()

  useEffect(() => {
    loadProperty()
    loadAvailability()
  }, [params.id, currentMonth])

  const loadProperty = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error
      setProperty(data)
    } catch (error: any) {
      console.error('Error loading property:', error)
    }
  }

  const loadAvailability = async () => {
    try {
      const monthStart = startOfMonth(currentMonth)
      const monthEnd = endOfMonth(currentMonth)

      const { data, error } = await supabase
        .from('availability')
        .select('*')
        .eq('property_id', params.id)
        .gte('date', monthStart.toISOString().split('T')[0])
        .lte('date', monthEnd.toISOString().split('T')[0])

      if (error) throw error

      const availabilityMap: Record<string, 'available' | 'blocked' | 'swapped'> = {}
      data?.forEach((item) => {
        availabilityMap[item.date] = item.status
      })

      setAvailability(availabilityMap)
    } catch (error: any) {
      console.error('Error loading availability:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDateClick = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    
    if (availability[dateStr] === 'swapped') return

    const newSelected = new Set(selectedDates)
    if (newSelected.has(dateStr)) {
      newSelected.delete(dateStr)
    } else {
      newSelected.add(dateStr)
    }
    setSelectedDates(newSelected)
  }

  const handleSaveAvailability = async () => {
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const updates = Array.from(selectedDates).map(date => ({
        property_id: params.id,
        date,
        status: selectedStatus,
      }))

      const { error } = await supabase
        .from('availability')
        .upsert(updates, { onConflict: 'property_id,date' })

      if (error) throw error

      setSelectedDates(new Set())
      await loadAvailability()
    } catch (error: any) {
      console.error('Error saving availability:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleMonthChange = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const getDaysInMonth = () => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }

  const getDaysBeforeMonth = () => {
    const start = startOfMonth(currentMonth)
    const dayOfWeek = start.getDay()
    const days = []
    for (let i = dayOfWeek - 1; i >= 0; i--) {
      const date = new Date(start)
      date.setDate(date.getDate() - (i + 1))
      days.push(date)
    }
    return days
  }

  const getDaysAfterMonth = () => {
    const end = endOfMonth(currentMonth)
    const dayOfWeek = end.getDay()
    const days = []
    for (let i = 1; i <= 6 - dayOfWeek; i++) {
      const date = new Date(end)
      date.setDate(date.getDate() + i)
      days.push(date)
    }
    return days
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const daysBefore = getDaysBeforeMonth()
  const daysInMonth = getDaysInMonth()
  const daysAfter = getDaysAfterMonth()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
          </div>
          <Button variant="ghost" asChild>
            <a href="/dashboard">Dashboard</a>
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Calendario de disponibilidad</h2>
          <p className="text-gray-600 mt-2">{property?.title}</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Gestiona tu disponibilidad</CardTitle>
                <CardDescription>
                  Selecciona fechas y marca su estado
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleMonthChange('prev')}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-lg font-semibold min-w-[200px] text-center">
                  {format(currentMonth, 'MMMM yyyy', { locale: es })}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleMonthChange('next')}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-100" />
                <span className="text-sm">Disponible</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gray-100" />
                <span className="text-sm">Bloqueado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-100" />
                <span className="text-sm">Swap confirmado</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="available"
                  name="status"
                  value="available"
                  checked={selectedStatus === 'available'}
                  onChange={(e) => setSelectedStatus(e.target.value as 'available' | 'blocked')}
                  className="accent-emerald-600"
                />
                <Label htmlFor="available" className="cursor-pointer">Marcar como disponible</Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="blocked"
                  name="status"
                  value="blocked"
                  checked={selectedStatus === 'blocked'}
                  onChange={(e) => setSelectedStatus(e.target.value as 'available' | 'blocked')}
                  className="accent-emerald-600"
                />
                <Label htmlFor="blocked" className="cursor-pointer">Marcar como bloqueado</Label>
              </div>
              {selectedDates.size > 0 && (
                <Button
                  onClick={handleSaveAvailability}
                  disabled={saving}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Guardar ({selectedDates.size})
                </Button>
              )}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
                <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}

              {daysBefore.map((date) => (
                <div
                  key={`before-${date.toISOString()}`}
                  className="h-12 p-1 text-gray-400"
                >
                  {format(date, 'd')}
                </div>
              ))}

              {daysInMonth.map((date) => {
                const dateStr = date.toISOString().split('T')[0]
                const status = availability[dateStr] || 'available'
                const isSelected = selectedDates.has(dateStr)
                const isCurrentMonth = isSameMonth(date, currentMonth)

                return (
                  <button
                    key={dateStr}
                    onClick={() => handleDateClick(date)}
                    disabled={status === 'swapped'}
                    className={`
                      h-12 p-1 rounded-lg text-sm font-medium transition-colors
                      ${isToday(date) ? 'ring-2 ring-emerald-600' : ''}
                      ${isSelected ? 'ring-2 ring-emerald-600 ring-offset-2' : ''}
                      ${status === 'swapped' ? 'cursor-not-allowed' : 'cursor-pointer'}
                      ${!isCurrentMonth ? 'text-gray-400' : ''}
                      ${STATUS_COLORS[status]}
                    `}
                  >
                    {format(date, 'd')}
                  </button>
                )
              })}

              {daysAfter.map((date) => (
                <div
                  key={`after-${date.toISOString()}`}
                  className="h-12 p-1 text-gray-400"
                >
                  {format(date, 'd')}
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-gray-600">
                <strong>Tip:</strong> Selecciona múltiples fechas manteniendo presionado Ctrl (Windows) o Cmd (Mac) mientras haces clic.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
