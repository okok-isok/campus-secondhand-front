import http from './request.js'

export function checkout(input, idempotencyKey) {
  return http.post('/checkouts', input, { headers: { 'Idempotency-Key': idempotencyKey } })
}
