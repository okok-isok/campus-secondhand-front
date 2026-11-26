import http from './request.js'

export const listOrders = (params) => http.get('/orders', { params })
export const getOrder = (id) => http.get(`/orders/${encodeURIComponent(id)}`)
export const updateMeeting = (id, input) => http.put(`/orders/${encodeURIComponent(id)}/meeting`, input)
export const confirmMeeting = (id) => http.put(`/orders/${encodeURIComponent(id)}/meeting-confirmation`)
export const confirmReceipt = (id) => http.put(`/orders/${encodeURIComponent(id)}/receipt`)
export const requestReturn = (id, reason) => http.post(`/orders/${encodeURIComponent(id)}/return`, { reason })
export const listReturns = (params) => http.get('/returns', { params })
export const decideReturn = (id, input) => http.put(`/returns/${encodeURIComponent(id)}/decision`, input)
export const receiveReturn = (id) => http.put(`/returns/${encodeURIComponent(id)}/receipt`)
