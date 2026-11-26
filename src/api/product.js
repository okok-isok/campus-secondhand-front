import http from './request.js'

export const searchProducts = (params) => http.get('/products', { params })
export const getProduct = (id) => http.get(`/products/${encodeURIComponent(id)}`)
export const createProduct = (input) => http.post('/products', input)
export const replaceProduct = (id, input) => http.put(`/products/${encodeURIComponent(id)}`, input)
export const unlistProduct = (id) => http.delete(`/products/${encodeURIComponent(id)}/listing`)
export const listMyProducts = (params) => http.get('/me/products', { params })
export const getShop = (sellerId) => http.get(`/shops/${encodeURIComponent(sellerId)}`)
export const listProductReviews = (id, params) => http.get(`/products/${encodeURIComponent(id)}/reviews`, { params })
export const createReview = (orderId, input) => http.post(`/orders/${encodeURIComponent(orderId)}/reviews`, input)
export const listBuyerReviews = (userId, params) => http.get(`/users/${encodeURIComponent(userId)}/reviews`, { params })
export async function uploadProductImages(files) {
  const uploaded = []
  for (const file of files) {
    const body = new FormData()
    body.append('purpose', 'PRODUCT')
    body.append('file', file)
    const { data } = await http.post('/files', body)
    uploaded.push(data.fileId)
  }
  return uploaded
}
