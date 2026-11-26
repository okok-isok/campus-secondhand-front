import http from './request.js'

export const adminListUsers = (params) => http.get('/admin/users', { params })
export const adminGetUser = (id) => http.get(`/admin/users/${encodeURIComponent(id)}`)
export const adminUpdateUser = (id, input) => http.patch(`/admin/users/${encodeURIComponent(id)}`, input)
export const adminDeleteUser = (id) => http.delete(`/admin/users/${encodeURIComponent(id)}`)
export const adminAuditUser = (id, input) => http.put(`/admin/users/${encodeURIComponent(id)}/audit`, input)
export const adminSetMerchantLevel = (id, level) => http.put(`/admin/users/${encodeURIComponent(id)}/merchant-level`, { level })
export const adminRecharge = (id, amount, idempotencyKey) => http.post(`/admin/users/${encodeURIComponent(id)}/recharges`, { amount }, { headers: { 'Idempotency-Key': idempotencyKey } })
export const adminListProducts = (params) => http.get('/admin/products', { params })
export const adminAuditProduct = (id, input) => http.put(`/admin/products/${encodeURIComponent(id)}/audit`, input)
