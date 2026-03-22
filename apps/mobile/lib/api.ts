import ky from 'ky'
import { supabase } from './supabase'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001'

export const api = ky.create({
  prefixUrl: `${API_URL}/api/v1`,
  hooks: {
    beforeRequest: [
      async (request) => {
        const { data } = await supabase.auth.getSession()
        const token = data.session?.access_token
        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`)
        }
      },
    ],
    afterResponse: [
      async (request, _options, response) => {
        if (response.status === 401) {
          // Attempt token refresh
          const { data } = await supabase.auth.refreshSession()
          if (data.session) {
            request.headers.set('Authorization', `Bearer ${data.session.access_token}`)
            return ky(request)
          }
        }
      },
    ],
  },
})
