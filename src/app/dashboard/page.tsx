import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, MessageSquare, Calendar, Star, LogOut } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: properties } = await supabase
    .from('properties')
    .select('*')
    .eq('user_id', user.id)

  const { data: swapRequests } = await supabase
    .from('swap_requests')
    .select('*, properties!host_property_id(*)')
    .or(`requester_id.eq.${user.id},host_id.eq.${user.id}`)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {userData?.full_name || user.email}
            </span>
            <form action="/auth/signout" method="post">
              <Button variant="ghost" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar sesión
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Bienvenido, {userData?.full_name?.split(' ')[0] || 'viajero'}!
          </h2>
          <p className="text-gray-600 mt-2">
            Gestiona tus intercambios y descubre nuevos destinos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mis propiedades</CardTitle>
              <Home className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{properties?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {properties?.length === 0 ? 'Publica tu primera casa' : 'Propiedades activas'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Intercambios</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {swapRequests?.filter((s: any) => s.status === 'confirmed' || s.status === 'active').length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Intercambios confirmados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Puntos</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userData?.points_balance || 0}</div>
              <p className="text-xs text-muted-foreground">Puntos disponibles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mensajes</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Mensajes sin leer</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Acciones rápidas</CardTitle>
              <CardDescription>Comienza a usar SwapHome</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline" asChild>
                <a href="/my-properties/new">
                  <Home className="mr-2 h-4 w-4" />
                  Publicar una propiedad
                </a>
              </Button>
              <Button className="w-full justify-start" variant="outline" asChild>
                <a href="/search">
                  <Calendar className="mr-2 h-4 w-4" />
                  Buscar intercambios
                </a>
              </Button>
              <Button className="w-full justify-start" variant="outline" asChild>
                <a href="/profile">
                  <Star className="mr-2 h-4 w-4" />
                  Completar mi perfil
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Solicitudes recientes</CardTitle>
              <CardDescription>Tus últimos intercambios</CardDescription>
            </CardHeader>
            <CardContent>
              {swapRequests && swapRequests.length > 0 ? (
                <div className="space-y-3">
                  {swapRequests.map((swap: any) => (
                    <div key={swap.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">
                          {swap.type === 'simultaneous' ? 'Swap simultáneo' : 'Swap con puntos'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(swap.start_date).toLocaleDateString('es-ES')} - {new Date(swap.end_date).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        swap.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        swap.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {swap.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  No tienes solicitudes aún
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
