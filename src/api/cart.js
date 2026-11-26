import http from './request.js'

export const getCart = () => http.get('/cart/items')
export const addCartItem = (productId, quantity = 1) => http.post('/cart/items', { productId, quantity })
export const updateCartItem = (id, quantity) => http.patch(`/cart/items/${encodeURIComponent(id)}`, { quantity })
export const deleteCartItem = (id) => http.delete(`/cart/items/${encodeURIComponent(id)}`)
