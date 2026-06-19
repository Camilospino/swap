'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Star, Loader2, ArrowLeft, CheckCircle } from 'lucide-react'

export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [swapRequest, setSwapRequest] = useState<any>(null)
  const [reviewee, setReviewee] = useState<any>(null)
  const [existingReview, setExistingReview] = useState<any>(null)
  const [hasPartnerReviewed, setHasPartnerReviewed] = useState(false)
  
  const [ratings, setRatings] = useState({
    cleanliness: 5,
    accuracy: 5,
    communication: 5,
    location: 5,
  })
  const [comment, setComment] = useState('')

  const supabase = createClient()

  useEffect(() => {
    loadSwapRequest()
  }, [params.swapRequestId])

  const loadSwapRequest = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: swapData, error: swapError } = await supabase
        .from('swap_requests')
        .select('*, requester:users!swap_requests_requester_id_fkey(*), host:users!swap_requests_host_id_fkey(*), requester_property:properties!swap_requests_requester_property_id_fkey(*), host_property:properties!swap_requests_host_property_id_fkey(*)')
        .eq('id', params.swapRequestId)
        .single()

      if (swapError) throw swapError

      if (swapData.status !== 'completed') {
        router.push('/my-swaps')
        return
      }

      setSwapRequest(swapData)

      const revieweeId = swapData.requester_id === user.id ? swapData.host_id : swapData.requester_id
      const revieweeUser = swapData.requester_id === user.id ? swapData.host : swapData.requester
      setReviewee(revieweeUser)

      const { data: existingReviewData } = await supabase
        .from('reviews')
        .select('*')
        .eq('swap_request_id', params.swapRequestId)
        .eq('reviewer_id', user.id)
        .single()

      if (existingReviewData) {
        setExistingReview(existingReviewData)
        setRatings({
          cleanliness: existingReviewData.cleanliness || 5,
          accuracy: existingReviewData.accuracy || 5,
          communication: existingReviewData.communication || 5,
          location: existingReviewData.location || 5,
        })
        setComment(existingReviewData.comment || '')
      }

      const { data: partnerReview } = await supabase
        .from('reviews')
        .select('*')
        .eq('swap_request_id', params.swapRequestId)
        .neq('reviewer_id', user.id)
        .single()

      setHasPartnerReviewed(!!partnerReview)
    } catch (error: any) {
      console.error('Error loading swap request:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRatingChange = (category: string, value: number) => {
    setRatings(prev => ({ ...prev, [category]: value }))
  }

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const revieweeId = swapRequest.requester_id === user.id ? swapRequest.host_id : swapRequest.requester_id

      const overall = Math.round((ratings.cleanliness + ratings.accuracy + ratings.communication + ratings.location) / 4)

      const { error } = await supabase
        .from('reviews')
        .upsert({
          swap_request_id: params.swapRequestId,
          reviewer_id: user.id,
          reviewee_id: revieweeId,
          cleanliness: ratings.cleanliness,
          accuracy: ratings.accuracy,
          communication: ratings.communication,
          location: ratings.location,
          overall,
          comment: comment.trim(),
          is_published: hasPartnerReviewed,
        })

      if (error) throw error

      if (hasPartnerReviewed) {
        await publishBothReviews()
      }

      router.push('/my-swaps')
    } catch (error: any) {
      console.error('Error submitting review:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const publishBothReviews = async () => {
    const { error } = await supabase
      .from('reviews')
      .update({ is_published: true })
      .eq('swap_request_id', params.swapRequestId)

    if (error) console.error('Error publishing reviews:', error)
  }

  const StarRating = ({ category, value, onChange }: { category: string, value: number, onChange: (value: number) => void }) => {
    const labels = {
      cleanliness: 'Limpieza',
      accuracy: 'Exactitud',
      communication: 'Comunicación',
      location: 'Ubicación',
    }

    return (
      <div className="space-y-2">
        <Label>{labels[category as keyof typeof labels]}</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="focus:outline-none"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (existingReview?.is_published) {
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
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Reseña enviada</h2>
              <p className="text-gray-600">Tu reseña ya ha sido publicada</p>
              <Button className="mt-6 bg-emerald-600 hover:bg-emerald-700" onClick={() => router.push('/my-swaps')}>
                Volver a mis intercambios
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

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
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Escribe una reseña</h2>
          <p className="text-gray-600 mt-2">
            {hasPartnerReviewed 
              ? 'Tu reseña será visible una vez que la envíes'
              : 'Tu reseña será visible cuando ambas partes hayan enviado sus reseñas (sistema ciego)'
            }
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={reviewee?.avatar_url} />
                <AvatarFallback>
                  {reviewee?.full_name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{reviewee?.full_name}</CardTitle>
                <CardDescription>
                  {swapRequest?.requester_property?.title} ↔ {swapRequest?.host_property?.title}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <StarRating
                  category="cleanliness"
                  value={ratings.cleanliness}
                  onChange={(value) => handleRatingChange('cleanliness', value)}
                />
                <StarRating
                  category="accuracy"
                  value={ratings.accuracy}
                  onChange={(value) => handleRatingChange('accuracy', value)}
                />
                <StarRating
                  category="communication"
                  value={ratings.communication}
                  onChange={(value) => handleRatingChange('communication', value)}
                />
                <StarRating
                  category="location"
                  value={ratings.location}
                  onChange={(value) => handleRatingChange('location', value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Comentario *</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Comparte tu experiencia con este anfitrión..."
                  rows={6}
                  required
                  minLength={50}
                  maxLength={1000}
                />
                <p className="text-xs text-gray-500">{comment.length}/1000 caracteres (mínimo 50)</p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Sistema de reseñas ciego:</strong> Tu reseña no será visible hasta que ambas partes hayan enviado sus reseñas. Esto garantiza opiniones honestas y sin sesgos.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                disabled={submitting || comment.length < 50}
              >
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Enviar reseña'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
