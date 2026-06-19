'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin, Users, Calendar, Home, Star, Heart, Shield, CheckCircle, Loader2, ArrowLeft } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'

export default function PropertyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [property, setProperty] = useState<any>(null)
  const [host, setHost] = useState<any>(null)
  const [userProperties, setUserProperties] = useState<any[]>([])
  const [isFavorite, setIsFavorite] = useState(false)
  const [showRequestForm, setShowRequestForm] = useState(false)
  
  const [requestForm, setRequestForm] = useState({
    requesterPropertyId: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    type: 'simultaneous',
    message: '',
  })

  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadProperty()
    loadUserProperties()
    checkFavorite()
  }, [params.id])

  const loadProperty = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*, users!properties_user_id_fkey(*)')
        .eq('id', params.id)
        .single()

      if (error) throw error

      setProperty(data)
      setHost(data.users)
    } catch (error: any) {
      console.error('Error loading property:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUserProperties = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('properties')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)

    if (data) {
      setUserProperties(data)
      if (data.length > 0) {
        setRequestForm({ ...requestForm, requesterPropertyId: data[0].id })
      }
    }
  }

  const checkFavorite = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', user.id)
      .eq('property_id', params.id)
      .single()

    setIsFavorite(!!data)
  }

  const toggleFavorite = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (isFavorite) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('property_id', params.id)
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, property_id: params.id as string })
    }

    setIsFavorite(!isFavorite)
  }

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('No autenticado')

      const startDate = new Date(requestForm.startDate)
      const endDate = new Date(requestForm.endDate)
      const nights = differenceInDays(endDate, startDate)

      if (nights < 1) throw new Error('La estancia debe ser de al menos 1 noche')

      const { error } = await supabase
        .from('swap_requests')
        .insert({
          requester_id: user.id,
          requester_property_id: requestForm.requesterPropertyId || null,
          host_id: property.user_id,
          host_property_id: property.id,
          start_date: requestForm.startDate,
          end_date: requestForm.endDate,
          nights,
          type: requestForm.type,
          status: 'pending',
          message: requestForm.message,
        })

      if (error) throw error

      setMessage({ type: 'success', text: 'Solicitud enviada correctamente' })
      setShowRequestForm(false)
      setTimeout(() => router.push('/my-swaps'), 2000)
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  const getVerificationBadge = (level: number) => {
    if (level >= 3) return <Badge className="bg-green-100 text-green-800"><Shield className="h-3 w-3 mr-1" />Identidad verificada</Badge>
    if (level >= 2) return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="h-3 w-3 mr-1" />Teléfono verificado</Badge>
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Propiedad no encontrada</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <a href="/dashboard">Dashboard</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative">
              <img
                src={property.photos?.[0] || '/placeholder.jpg'}
                alt={property.title}
                className="w-full h-96 object-cover rounded-lg"
              />
              <button
                onClick={toggleFavorite}
                className="absolute top-4 right-4 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow"
              >
                <Heart className={`h-6 w-6 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
              </button>
            </div>

            {property.photos && property.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {property.photos.slice(1, 5).map((photo: string, index: number) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Foto ${index + 2}`}
                    className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80"
                  />
                ))}
              </div>
            )}

            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{property.title}</CardTitle>
                    <CardDescription className="flex items-center mt-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      {property.city}, {property.country}
                    </CardDescription>
                  </div>
                  {getVerificationBadge(host?.verification_level)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-6 text-sm">
                  <span className="flex items-center">
                    <Users className="h-4 w-4 mr-2 text-gray-600" />
                    {property.max_guests} huéspedes
                  </span>
                  <span className="flex items-center">
                    <Home className="h-4 w-4 mr-2 text-gray-600" />
                    {property.bedrooms} habitaciones
                  </span>
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-gray-600" />
                    {property.bathrooms} baños
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Descripción</h3>
                  <p className="text-gray-600 whitespace-pre-line">{property.description}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Amenidades</h3>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities?.map((amenity: string) => (
                      <Badge key={amenity} variant="secondary">{amenity}</Badge>
                    ))}
                  </div>
                </div>

                {property.rules && property.rules.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Reglas de la casa</h3>
                    <div className="flex flex-wrap gap-2">
                      {property.rules.map((rule: string) => (
                        <Badge key={rule} variant="outline">{rule}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Solicitar intercambio</CardTitle>
                <CardDescription>Envía una solicitud al anfitrión</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b">
                  <Avatar>
                    <AvatarImage src={host?.avatar_url} />
                    <AvatarFallback>
                      {host?.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{host?.full_name}</p>
                    <p className="text-sm text-gray-600">Anfitrión</p>
                  </div>
                </div>

                {!showRequestForm ? (
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => setShowRequestForm(true)}
                  >
                    Solicitar swap
                  </Button>
                ) : (
                  <form onSubmit={handleSubmitRequest} className="space-y-4">
                    {userProperties.length > 0 && (
                      <div className="space-y-2">
                        <Label htmlFor="requesterProperty">Tu propiedad</Label>
                        <Select
                          value={requestForm.requesterPropertyId}
                          onValueChange={(value) => setRequestForm({ ...requestForm, requesterPropertyId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona tu propiedad" />
                          </SelectTrigger>
                          <SelectContent>
                            {userProperties.map(p => (
                              <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="type">Tipo de swap</Label>
                      <Select
                        value={requestForm.type}
                        onValueChange={(value) => setRequestForm({ ...requestForm, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="simultaneous">Simultáneo</SelectItem>
                          <SelectItem value="points">Con puntos</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Llegada</Label>
                        <Input
                          id="startDate"
                          type="date"
                          value={requestForm.startDate}
                          onChange={(e) => setRequestForm({ ...requestForm, startDate: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate">Salida</Label>
                        <Input
                          id="endDate"
                          type="date"
                          value={requestForm.endDate}
                          onChange={(e) => setRequestForm({ ...requestForm, endDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Mensaje de presentación *</Label>
                      <Textarea
                        id="message"
                        value={requestForm.message}
                        onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                        placeholder="Preséntate y explica por qué te gustaría hacer este intercambio..."
                        rows={4}
                        required
                        minLength={50}
                      />
                      <p className="text-xs text-gray-500">{requestForm.message.length}/500 caracteres</p>
                    </div>

                    {message && (
                      <div className={`p-3 rounded-md text-sm ${
                        message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                      }`}>
                        {message.text}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setShowRequestForm(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        disabled={submitting}
                      >
                        {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Enviar solicitud'}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
