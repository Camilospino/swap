import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home as HomeIcon, Globe, Shield, Heart, Star, ArrowRight } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Iniciar sesión</Link>
            </Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
              <Link href="/signup">Registrarse</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Intercambia tu hogar, descubre el mundo
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Conecta con viajeros de todo el mundo e intercambia hogares de forma segura. Ahorra en alojamiento y vive experiencias auténticas.
            </p>
            <div className="flex gap-4 justify-center">
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-lg px-8 py-6" asChild>
                <Link href="/signup">
                  Comienza gratis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" className="text-lg px-8 py-6" asChild>
                <Link href="/properties">Explorar propiedades</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h3 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            ¿Por qué SwapHome?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Globe className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle>Alcance Global</CardTitle>
                <CardDescription>
                  Accede a hogares en más de 150 países. Conecta con anfitriones locales y vive como un verdadero residente.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle>Seguridad Garantizada</CardTitle>
                <CardDescription>
                  Sistema de verificación de identidad, reseñas verificadas y protección de pagos para intercambios seguros.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Heart className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle>Comunidad Confiable</CardTitle>
                <CardDescription>
                  Únete a una comunidad de viajeros que comparten los mismos valores de confianza y respeto mutuo.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-12 text-center">
              ¿Cómo funciona?
            </h3>
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-emerald-600">1</span>
                </div>
                <h4 className="font-semibold mb-2">Regístrate</h4>
                <p className="text-gray-600 text-sm">Crea tu perfil y verifica tu identidad</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-emerald-600">2</span>
                </div>
                <h4 className="font-semibold mb-2">Publica tu hogar</h4>
                <p className="text-gray-600 text-sm">Agrega fotos y descripciones de tu propiedad</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-emerald-600">3</span>
                </div>
                <h4 className="font-semibold mb-2">Encuentra intercambios</h4>
                <p className="text-gray-600 text-sm">Busca y contacta anfitriones interesados</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-emerald-600">4</span>
                </div>
                <h4 className="font-semibold mb-2">Intercambia</h4>
                <p className="text-gray-600 text-sm">Confirma y disfruta tu intercambio</p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h3 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Lo que dicen nuestros usuarios
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "Increíble experiencia. Intercambiamos nuestro apartamento en Madrid por una casa en Tokio. Ahorramos miles en alojamiento."
                </p>
                <p className="font-semibold">María García</p>
                <p className="text-sm text-gray-500">Madrid, España</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "La plataforma es muy segura y fácil de usar. Hemos hecho 5 intercambios y todos han sido fantásticos."
                </p>
                <p className="font-semibold">John Smith</p>
                <p className="text-sm text-gray-500">Nueva York, USA</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "Conocimos personas maravillosas y vivimos experiencias auténticas que nunca hubiéramos tenido en un hotel."
                </p>
                <p className="font-semibold">Sophie Martin</p>
                <p className="text-sm text-gray-500">París, Francia</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-emerald-600 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">
              ¿Listo para comenzar tu aventura?
            </h2>
            <p className="text-xl text-emerald-100 mb-8">
              Únete a miles de viajeros que ya están intercambiando hogares alrededor del mundo.
            </p>
            <Button className="bg-white text-emerald-600 hover:bg-gray-100 text-lg px-8 py-6" asChild>
              <Link href="/signup">
                Únete ahora gratis
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">SwapHome</h3>
              <p className="text-gray-400 text-sm">
                La plataforma líder en intercambio de hogares seguro y confiable.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Explorar</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/properties" className="hover:text-white">Propiedades</Link></li>
                <li><Link href="/destinations" className="hover:text-white">Destinos</Link></li>
                <li><Link href="/about" className="hover:text-white">Sobre nosotros</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Soporte</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/help" className="hover:text-white">Centro de ayuda</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contacto</Link></li>
                <li><Link href="/faq" className="hover:text-white">Preguntas frecuentes</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/terms" className="hover:text-white">Términos de servicio</Link></li>
                <li><Link href="/privacy" className="hover:text-white">Privacidad</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 SwapHome. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
