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
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData
  if (auth && token) headers.set('Authorization', `Bearer ${token}`)
  if (fetchOptions.body !== undefined && !isFormData) headers.set('Content-Type', 'application/json')

  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...fetchOptions,
    headers,
    body: fetchOptions.body === undefined || isFormData ? fetchOptions.body : JSON.stringify(fetchOptions.body),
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

function resolveImagePath(image) {
  if (!image || /^(https?:|data:|blob:)/i.test(image)) return image
  return `${API_BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`
}

function resolveVehicleImages(vehicle) {
  const images = vehicle.images?.length ? vehicle.images : [vehicle.image]
  return {
    ...vehicle,
    image: resolveImagePath(vehicle.image || images[0]),
    images: images.map(resolveImagePath),
  }
}

function resolveOrderImage(order) {
  return { ...order, image: resolveImagePath(order.image) }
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
    list: async () => (await request('/vehicles', { auth: false })).map(resolveVehicleImages),
  },
  orders: {
    create: async (order) => resolveOrderImage(await request('/orders', { method: 'POST', body: order, auth: false })),
    track: async (reference, email) => resolveOrderImage(await request(`/orders/${encodeURIComponent(reference)}?email=${encodeURIComponent(email)}`, { auth: false })),
  },
  customer: {
    orders: async () => (await request('/customer/orders')).map(resolveOrderImage),
  },
  admin: {
    orders: () => request('/admin/orders'),
    uploadVehicleImages: async (files) => {
      const images = []
      for (const file of files) {
        const body = new FormData()
        body.append('file', file)
        const response = await request('/admin/vehicles/images', { method: 'POST', body })
        images.push(response.image)
      }
      return images
    },
    updateOrderStatus: (orderNumber, status) => request(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
    createVehicle: async (vehicle) => resolveVehicleImages(await request('/admin/vehicles', { method: 'POST', body: vehicle })),
  },
}
