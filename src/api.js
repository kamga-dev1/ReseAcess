const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'reseacess-access-token'

export class ApiError extends Error {
  constructor(message, status, validationErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.validationErrors = validationErrors
  }
}

async function request(path, options = {}) {
  const { auth = true, ...fetchOptions } = options
  const headers = new Headers(fetchOptions.headers || {})
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (auth && token) headers.set('Authorization', `Bearer ${token}`)
  if (fetchOptions.body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...fetchOptions,
    headers,
    body: fetchOptions.body === undefined ? undefined : JSON.stringify(fetchOptions.body),
  })

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : null
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem(TOKEN_KEY)
    throw new ApiError(
      payload?.message || 'Une erreur est survenue. Veuillez réessayer.',
      response.status,
      payload?.validationErrors || {},
    )
  }
  return payload
}

function storeSession(response) {
  sessionStorage.setItem(TOKEN_KEY, response.token)
  return {
    id: response.id,
    name: response.name,
    email: response.email,
    phone: response.phone,
    country: response.country,
    role: response.role,
  }
}

export const api = {
  auth: {
    hasToken: () => Boolean(sessionStorage.getItem(TOKEN_KEY)),
    clearSession: () => sessionStorage.removeItem(TOKEN_KEY),
    login: async (credentials) => storeSession(await request('/auth/login', {
      method: 'POST',
      body: credentials,
      auth: false,
    })),
    register: async (account) => storeSession(await request('/auth/register', {
      method: 'POST',
      body: account,
      auth: false,
    })),
    me: async () => {
      const current = await request('/auth/me')
      return {
        id: current.id,
        name: current.name,
        email: current.email,
        phone: current.phone,
        country: current.country,
        role: current.role,
      }
    },
  },
  vehicles: {
    list: () => request('/vehicles', { auth: false }),
  },
  orders: {
    create: (order) => request('/orders', { method: 'POST', body: order, auth: false }),
    track: (reference, email) => request(`/orders/${encodeURIComponent(reference)}?email=${encodeURIComponent(email)}`, { auth: false }),
  },
  customer: {
    orders: () => request('/customer/orders'),
  },
  admin: {
    orders: () => request('/admin/orders'),
    updateOrderStatus: (orderNumber, status) => request(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
    createVehicle: (vehicle) => request('/admin/vehicles', { method: 'POST', body: vehicle }),
  },
}
