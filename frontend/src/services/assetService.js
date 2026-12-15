import api from './api'

export const assetService = {
  getStats: async (signal) => {
    const response = await api.get('/assets/stats', { signal })
    return response.data.data
  },

  getAssets: async (params = {}, signal) => {
    const response = await api.get('/assets', { params, signal })
    return response.data
  },

  getAsset: async (id) => {
    const response = await api.get(`/assets/${id}`)
    return response.data
  },

  createAsset: async (payload) => {
    const response = await api.post('/assets', payload)
    return response.data
  },

  updateAsset: async (id, payload) => {
    const response = await api.patch(`/assets/${id}`, payload)
    return response.data
  },

  deleteAsset: async (id) => {
    const response = await api.delete(`/assets/${id}`)
    return response.data
  },

  allocateAsset: async (id, payload) => {
    const response = await api.patch(`/assets/${id}/allocate`, payload)
    return response.data
  },

  returnAsset: async (id, payload = {}) => {
    const response = await api.patch(`/assets/${id}/return`, payload)
    return response.data
  },

  startMaintenance: async (id, payload = {}) => {
    const response = await api.patch(`/assets/${id}/maintenance/start`, payload)
    return response.data
  },

  completeMaintenance: async (id, payload = {}) => {
    const response = await api.patch(`/assets/${id}/maintenance/complete`, payload)
    return response.data
  },

  retireAsset: async (id, payload = {}) => {
    const response = await api.patch(`/assets/${id}/retire`, payload)
    return response.data
  },

    getHistory: async (id) => {
    const response = await api.get(`/assets/${id}/history`)
    return response.data
  },

  getGlobalActivity: async (params = {}, signal) => {
    const response = await api.get('/assets/activity', {
      params,
      signal,
    })
    return response.data
  },
}
