'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Search, Map, List, Heart, Star, MapPin, Users, Calendar, Filter } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { es } from 'date-fns/locale'

const AMENITIES_FILTERS = [
  'WiFi', 'Parking', 'Piscina', 'Lavadora', 'Cocina equipada',
  'Aire acondicionado', 'Acceso para silla de ruedas', 'Mascotas permitidas'
]

const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartamento' },
  { value: 'house', label: 'Casa' },
  { value: 'villa', label: 'Villa' },
  { value: 'cabin', label: 'Cabaña' },
  { value: 'loft', label: 'Loft' },
  { value: 'studio', label: 'Estudio' },
]

export default function SearchPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(false)
  const [properties, setProperties] = useState<any[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  
  const [searchParams, setSearchParams] = useState({
    destination: '',
    checkIn: format(new Date(), 'yyyy-MM-dd'),
    checkOut: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    guests: '1',
    propertyType: '',
    swapType: '',
    amenities: [] as string[],
    allowPets: false,
    allowKids: false,
    minRating: 0,
  })

  const supabase = createClient()

  useEffect(() => {
    loadFavorites()
    if (searchParams.destination) {
      searchProperties()
    }
  }, [])

  const loadFavorites = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: favs } = await supabase
      .from('favorites')
      .select('property_id')
      .eq('user_id', user.id)

    if (favs) {
      setFavorites(new Set(favs.map(f => f.property_id)))
    }
  }

  const searchProperties = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('properties')
        .select('*, users!properties_user_id_fkey(full_name, avatar_url, verification_level)')
        .eq('is_active', true)

      if (searchParams.destination) {
        query = query.or(`city.ilike.%${searchParams.destination}%,country.ilike.%${searchParams.destination}%`)
      }

      if (searchParams.propertyType) {
        query = query.eq('type', searchParams.propertyType)
      }

      if (searchParams.minRating > 0) {
        // This would need a more complex query with reviews aggregation
        // For now, we'll skip this filter
      }

      const { data, error } = await query

      if (error) throw error

      let filtered = data || []

      // Client-side filtering for amenities
      if (searchParams.amenities.length > 0) {
        filtered = filtered.filter(p =>
          searchParams.amenities.every(a => p.amenities?.includes(a))
        )
      }

      setProperties(filtered)
    } catch (error: any) {
      console.error('Error searching properties:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = async (propertyId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const newFavorites = new Set(favorites)
    
    if (newFavorites.has(propertyId)) {
      newFavorites.delete(propertyId)
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('property_id', propertyId as string)
    } else {
      newFavorites.add(propertyId)
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, property_id: propertyId })
    }

    setFavorites(newFavorites)
  }

  const getVerificationBadge = (level: number) => {
    if (level >= 3) return <Badge className="bg-green-100 text-green-800 text-xs">Verificado</Badge>
    if (level >= 2) return <Badge className="bg-blue-100 text-blue-800 text-xs">Teléfono verificado</Badge>
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-emerald-600 cursor-pointer" onClick={() => window.location.href = '/'}>
              SwapHome
            </h1>
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <a href="/dashboard">Dashboard</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Buscar intercambios</h2>
          <p className="text-gray-600 mt-2">Encuentra la casa perfecta para tu próximo viaje</p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="destination">Destino</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="destination"
                    placeholder="Ciudad, región o país"
                    value={searchParams.destination}
                    onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkIn">Llegada</Label>
                <Input
                  id="checkIn"
                  type="date"
                  value={searchParams.checkIn}
                  onChange={(e) => setSearchParams({ ...searchParams, checkIn: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkOut">Salida</Label>
                <Input
                  id="checkOut"
                  type="date"
                  value={searchParams.checkOut}
                  onChange={(e) => setSearchParams({ ...searchParams, checkOut: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="guests">Viajeros</Label>
                <Select value={searchParams.guests} onValueChange={(value) => setSearchParams({ ...searchParams, guests: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? 'viajero' : 'viajeros'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-4 mt-4">
              <Button
                onClick={searchProperties}
                className="bg-emerald-600 hover:bg-emerald-700"
                disabled={loading}
              >
                <Search className="mr-2 h-4 w-4" />
                Buscar
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filtros
              </Button>
            </div>

            {showFilters && (
              <div className="mt-6 pt-6 border-t space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Tipo de propiedad</Label>
                    <Select
                      value={searchParams.propertyType}
                      onValueChange={(value) => setSearchParams({ ...searchParams, propertyType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Todos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Todos</SelectItem>
                        {PROPERTY_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo de swap</Label>
                    <Select
                      value={searchParams.swapType}
                      onValueChange={(value) => setSearchParams({ ...searchParams, swapType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Todos" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Todos</SelectItem>
                        <SelectItem value="simultaneous">Simultáneo</SelectItem>
                        <SelectItem value="points">Con puntos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Calificación mínima</Label>
                    <Select
                      value={searchParams.minRating.toString()}
                      onValueChange={(value) => setSearchParams({ ...searchParams, minRating: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Todas" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Todas</SelectItem>
                        <SelectItem value="3">3+ estrellas</SelectItem>
                        <SelectItem value="4">4+ estrellas</SelectItem>
                        <SelectItem value="5">5 estrellas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Amenidades</Label>
                  <div className="flex flex-wrap gap-3">
                    {AMENITIES_FILTERS.map(amenity => (
                      <div key={amenity} className="flex items-center space-x-2">
                        <Checkbox
                          id={`amenity-${amenity}`}
                          checked={searchParams.amenities.includes(amenity)}
                          onCheckedChange={(checked) => {
                            setSearchParams({
                              ...searchParams,
                              amenities: checked
                                ? [...searchParams.amenities, amenity]
                                : searchParams.amenities.filter(a => a !== amenity)
                            })
                          }}
                        />
                        <Label htmlFor={`amenity-${amenity}`} className="text-sm font-normal cursor-pointer">
                          {amenity}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="allowPets"
                      checked={searchParams.allowPets}
                      onCheckedChange={(checked) => setSearchParams({ ...searchParams, allowPets: !!checked })}
                    />
                    <Label htmlFor="allowPets" className="text-sm font-normal cursor-pointer">
                      Acepta mascotas
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="allowKids"
                      checked={searchParams.allowKids}
                      onCheckedChange={(checked) => setSearchParams({ ...searchParams, allowKids: !!checked })}
                    />
                    <Label htmlFor="allowKids" className="text-sm font-normal cursor-pointer">
                      Acepta niños
                    </Label>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            {properties.length} propiedades encontradas
          </p>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <List className="h-4 w-4 mr-2" />
              Lista
            </Button>
            <Button
              variant={viewMode === 'map' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('map')}
            >
              <Map className="h-4 w-4 mr-2" />
              Mapa
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            <p className="mt-4 text-gray-600">Buscando propiedades...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={property.photos?.[0] || '/placeholder.jpg'}
                    alt={property.title}
                    className="w-full h-48 object-cover"
                  />
                  <button
                    onClick={() => toggleFavorite(property.id)}
                    className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:bg-white"
                  >
                    <Heart
                      className={`h-5 w-5 ${favorites.has(property.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                    />
                  </button>
                </div>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{property.title}</h3>
                      <p className="text-sm text-gray-600 flex items-center mt-1">
                        <MapPin className="h-3 w-3 mr-1" />
                        {property.city}, {property.country}
                      </p>
                    </div>
                    {getVerificationBadge(property.users?.verification_level)}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {property.max_guests} huéspedes
                    </span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {property.bedrooms} hab
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {property.amenities?.slice(0, 3).map((amenity: string) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                    {property.amenities?.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{property.amenities.length - 3}
                      </Badge>
                    )}
                  </div>

                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" asChild>
                    <a href={`/properties/${property.id}`}>
                      Ver detalles
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="h-[600px] flex items-center justify-center">
            <CardContent>
              <p className="text-gray-600">Mapa view - Integración con Mapbox pendiente</p>
            </CardContent>
          </Card>
        )}

        {!loading && properties.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No se encontraron propiedades</p>
            <p className="text-sm text-gray-500 mt-2">Intenta ajustar tus filtros de búsqueda</p>
          </div>
        )}
      </main>
    </div>
  )
}
