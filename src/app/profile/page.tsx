'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Camera, CheckCircle, Shield, ShieldAlert } from 'lucide-react'

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    city: '',
    country: '',
    languages: [] as string[],
    phone: '',
  })
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string>('')
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) return

      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (error) throw error

      setUser(userData)
      setFormData({
        full_name: userData.full_name || '',
        bio: userData.bio || '',
        city: userData.city || '',
        country: userData.country || '',
        languages: userData.languages || [],
        phone: userData.phone || '',
      })
      setAvatarPreview(userData.avatar_url || '')
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      let avatarUrl = user?.avatar_url

      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop()
        const fileName = `${user.id}-${Math.random()}.${fileExt}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName)

        avatarUrl = publicUrl
      }

      const { error } = await supabase
        .from('users')
        .update({
          full_name: formData.full_name,
          bio: formData.bio,
          city: formData.city,
          country: formData.country,
          languages: formData.languages,
          phone: formData.phone,
          avatar_url: avatarUrl,
        })
        .eq('id', user.id)

      if (error) throw error

      setMessage({ type: 'success', text: 'Perfil actualizado correctamente' })
      await loadProfile()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const getVerificationBadge = () => {
    if (!user) return null

    const badges = [
      { level: 1, icon: CheckCircle, color: 'bg-gray-100 text-gray-600', label: 'Email verificado' },
      { level: 2, icon: Shield, color: 'bg-blue-100 text-blue-600', label: 'Teléfono verificado' },
      { level: 3, icon: ShieldAlert, color: 'bg-green-100 text-green-600', label: 'Identidad verificada' },
    ]

    return badges
      .filter(b => user.verification_level >= b.level)
      .map(b => (
        <Badge key={b.level} className={b.color}>
          <b.icon className="h-3 w-3 mr-1" />
          {b.label}
        </Badge>
      ))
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
          <h1 className="text-2xl font-bold text-emerald-600">SwapHome</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Mi perfil</h2>
          <p className="text-gray-600 mt-2">Gestiona tu información y verificaciones</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Información de verificación</CardTitle>
              <CardDescription>Tu nivel de verificación actual</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {getVerificationBadge()}
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <p><strong>Nivel 1:</strong> Email confirmado</p>
                <p><strong>Nivel 2:</strong> Teléfono verificado (requerido para swaps)</p>
                <p><strong>Nivel 3:</strong> Documento de identidad validado</p>
              </div>
              {user.verification_level < 2 && (
                <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700" asChild>
                  <a href="/profile/verify-phone">Verificar teléfono</a>
                </Button>
              )}
              {user.verification_level < 3 && user.verification_level >= 2 && (
                <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700" asChild>
                  <a href="/profile/verify-identity">Verificar identidad</a>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Editar perfil</CardTitle>
              <CardDescription>Actualiza tu información personal</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={avatarPreview} />
                    <AvatarFallback className="text-2xl">
                      {formData.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Label htmlFor="avatar" className="cursor-pointer">
                      <div className="flex items-center gap-2 text-sm text-emerald-600 hover:underline">
                        <Camera className="h-4 w-4" />
                        Cambiar foto
                      </div>
                    </Label>
                    <Input
                      id="avatar"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                    <p className="text-xs text-gray-500 mt-1">JPG, PNG o GIF. Máximo 2MB</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nombre completo</Label>
                    <Input
                      id="fullName"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Ciudad</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Ej: Bogotá"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country">País</Label>
                    <Input
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      placeholder="Ej: Colombia"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+57 300 123 4567"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="languages">Idiomas (separados por coma)</Label>
                  <Input
                    id="languages"
                    value={formData.languages.join(', ')}
                    onChange={(e) => setFormData({
                      ...formData,
                      languages: e.target.value.split(',').map(l => l.trim()).filter(l => l)
                    })}
                    placeholder="Español, Inglés, Francés"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Sobre mí</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Cuéntanos sobre ti, tus intereses y hábitos de viaje..."
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500">{formData.bio.length}/500 caracteres</p>
                </div>

                {message && (
                  <div className={`p-3 rounded-md text-sm ${
                    message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                  }`}>
                    {message.text}
                  </div>
                )}

                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Guardar cambios'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
