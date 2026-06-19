'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, MapPin, Users, Home, Loader2, Check, X, MessageSquare, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const STATUS_CONFIG = {
  pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Aceptado', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rechazado', color: 'bg-red-100 text-red-800' },
  counter: { label: 'Contraoferta', color: 'bg-orange-100 text-orange-800' },
  confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  active: { label: 'En curso', color: 'bg-purple-100 text-purple-800' },
  completed: { label: 'Completado', color: 'bg-gray-100 text-gray-800' },
  cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800' },
}

export default function MySwapsPage() {
  const [loading, setLoading] = useState(true)
  const [incomingRequests, setIncomingRequests] = useState<any[]>([])
  const [outgoingRequests, setOutgoingRequests] = useState<any[]>([])
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [showCounterForm, setShowCounterForm] = useState(false)
  const [counterMessage, setCounterMessage] = useState('')
  const [counterDates, setCounterDates] = useState({ startDate: '', endDate: '' })
  const [processing, setProcessing] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadSwapRequests()
  }, [])

  const loadSwapRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: incoming } = await supabase
        .from('swap_requests')
        .select('*, requester:users!swap_requests_requester_id_fkey(*), requester_property:properties!swap_requests_requester_property_id_fkey(*), host_property:properties!swap_requests_host_property_id_fkey(*)')
        .eq('host_id', user.id)
        .order('created_at', { ascending: false })

      const { data: outgoing } = await supabase
        .from('swap_requests')
        .select('*, host:users!swap_requests_host_id_fkey(*), requester_property:properties!swap_requests_requester_property_id_fkey(*), host_property:properties!swap_requests_host_property_id_fkey(*)')
        .eq('requester_id', user.id)
        .order('created_at', { ascending: false })

      setIncomingRequests(incoming || [])
      setOutgoingRequests(outgoing || [])
    } catch (error: any) {
      console.error('Error loading swap requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = async (requestId: string) => {
    setProcessing(true)
    try {
      const { error } = await supabase
        .from('swap_requests')
        .update({ status: 'confirmed' })
        .eq('id', requestId)

      if (error) throw error
      await loadSwapRequests()
    } catch (error: any) {
      console.error('Error accepting request:', error)
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async (requestId: string) => {
    setProcessing(true)
    try {
      const { error } = await supabase
        .from('swap_requests')
        .update({ status: 'rejected' })
        .eq('id', requestId)

      if (error) throw error
      await loadSwapRequests()
    } catch (error: any) {
      console.error('Error rejecting request:', error)
    } finally {
      setProcessing(false)
    }
  }

  const handleCounter = async (requestId: string) => {
    setProcessing(true)
    try {
      const { error } = await supabase
        .from('swap_requests')
        .update({
          status: 'counter',
          counter_message: counterMessage,
          start_date: counterDates.startDate,
          end_date: counterDates.endDate,
        })
        .eq('id', requestId)

      if (error) throw error
      setShowCounterForm(false)
      setCounterMessage('')
      setCounterDates({ startDate: '', endDate: '' })
      await loadSwapRequests()
    } catch (error: any) {
      console.error('Error counter-offering:', error)
    } finally {
      setProcessing(false)
    }
  }

  const SwapRequestCard = ({ request, isIncoming }: { request: any, isIncoming: boolean }) => {
    const status = STATUS_CONFIG[request.status as keyof typeof STATUS_CONFIG]
    const otherUser = isIncoming ? request.requester : request.host
    const otherProperty = isIncoming ? request.requester_property : request.host_property
    const myProperty = isIncoming ? request.host_property : request.requester_property

    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={otherUser?.avatar_url} />
                <AvatarFallback>
                  {otherUser?.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-lg">{otherUser?.full_name}</CardTitle>
                <CardDescription>
                  {isIncoming ? 'Quiere intercambiar contigo' : 'Tú solicitaste intercambio'}
                </CardDescription>
              </div>
            </div>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-600">Su propiedad</p>
              <p className="font-semibold">{otherProperty?.title}</p>
              <p className="text-sm text-gray-500 flex items-center">
                <MapPin className="h-3 w-3 mr-1" />
                {otherProperty?.city}, {otherProperty?.country}
              </p>
            </div>
            {myProperty && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600">Tu propiedad</p>
                <p className="font-semibold">{myProperty.title}</p>
                <p className="text-sm text-gray-500 flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {myProperty.city}, {myProperty.country}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center">
              <Calendar className="h-4 w-4 mr-1 text-gray-600" />
              {format(new Date(request.start_date), 'dd MMM', { locale: es })} - {format(new Date(request.end_date), 'dd MMM yyyy', { locale: es })}
            </span>
            <span className="flex items-center">
              <Clock className="h-4 w-4 mr-1 text-gray-600" />
              {request.nights} noches
            </span>
            <Badge variant="outline">{request.type === 'simultaneous' ? 'Simultáneo' : 'Con puntos'}</Badge>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-700">{request.message}</p>
          </div>

          {request.counter_message && (
            <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
              <p className="text-sm font-medium text-orange-800 mb-1">Contraoferta:</p>
              <p className="text-sm text-orange-700">{request.counter_message}</p>
            </div>
          )}

          {isIncoming && request.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                onClick={() => handleAccept(request.id)}
                disabled={processing}
              >
                <Check className="h-4 w-4 mr-2" />
                Aceptar
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSelectedRequest(request)
                  setShowCounterForm(true)
                }}
                disabled={processing}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Contraofrecer
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleReject(request.id)}
                disabled={processing}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {showCounterForm && selectedRequest?.id === request.id && (
            <div className="space-y-3 pt-3 border-t">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nueva fecha de llegada</Label>
                  <Input
                    type="date"
                    value={counterDates.startDate}
                    onChange={(e) => setCounterDates({ ...counterDates, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nueva fecha de salida</Label>
                  <Input
                    type="date"
                    value={counterDates.endDate}
                    onChange={(e) => setCounterDates({ ...counterDates, endDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mensaje de contraoferta</Label>
                <Textarea
                  value={counterMessage}
                  onChange={(e) => setCounterMessage(e.target.value)}
                  placeholder="Explica tu contraoferta..."
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleCounter(request.id)}
                  disabled={processing || !counterMessage}
                >
                  Enviar contraoferta
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowCounterForm(false)
                    setSelectedRequest(null)
                    setCounterMessage('')
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {request.status === 'confirmed' && (
            <Button className="w-full" asChild>
              <a href={`/messages/${request.id}`}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Abrir chat
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
            <Button variant="ghost" asChild>
              <a href="/dashboard">Dashboard</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Mis intercambios</h2>
          <p className="text-gray-600 mt-2">Gestiona tus solicitudes de intercambio</p>
        </div>

        <Tabs defaultValue="incoming" className="space-y-6">
          <TabsList>
            <TabsTrigger value="incoming">
              Solicitudes recibidas ({incomingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="outgoing">
              Mis solicitudes ({outgoingRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="incoming" className="space-y-4">
            {incomingRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No tienes solicitudes pendientes</p>
                </CardContent>
              </Card>
            ) : (
              incomingRequests.map((request) => (
                <SwapRequestCard key={request.id} request={request} isIncoming={true} />
              ))
            )}
          </TabsContent>

          <TabsContent value="outgoing" className="space-y-4">
            {outgoingRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No has enviado solicitudes aún</p>
                  <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700" asChild>
                    <a href="/search">Buscar propiedades</a>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              outgoingRequests.map((request) => (
                <SwapRequestCard key={request.id} request={request} isIncoming={false} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
