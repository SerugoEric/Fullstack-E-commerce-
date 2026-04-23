import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { orderService } from '../services/api'
import { formatPrice } from '../utils/normalize'

const Checkout = () => {
  const { user } = useAuth()
  const { cart, clearCart } = useCart()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [debugInfo, setDebugInfo] = useState(null)

  useEffect(() => {
    const fetchDebug = async () => {
      try {
        const res = await orderService.debug()
        setDebugInfo(res.data)
      } catch (err) {
        console.error('Debug error:', err)
      }
    }
    if (user) fetchDebug()
  }, [user])

  const [formData, setFormData] = useState({
    shipping_name: user ? `${user.first_name} ${user.last_name}` : '',
    shipping_email: user?.email || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_zip_code: user?.zip_code || '',
    shipping_country: user?.country || '',
    notes: '',
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const payload = {
        shipping_name: formData.shipping_name,
        shipping_email: formData.shipping_email,
        shipping_phone: formData.shipping_phone || '',
        shipping_address: formData.shipping_address,
        shipping_city: formData.shipping_city || '',
        shipping_state: formData.shipping_state || '',
        shipping_zip_code: formData.shipping_zip_code || '',
        shipping_country: formData.shipping_country || '',
        notes: formData.notes || '',
      }

      const response = await orderService.checkout(payload)
      clearCart()
      navigate(`/orders?order=${response.data.order_number}`)
    } catch (err) {
      console.error('Checkout error:', err.response?.data)
      const errorData = err.response?.data

      if (errorData) {
        if (errorData.error) {
          setError(errorData.error)
        } else if (errorData.errors) {
          const messages = Object.entries(errorData.errors)
            .map(([field, value]) => Array.isArray(value) ? value.join(', ') : value)
            .filter(Boolean)
            .join('; ')
          setError(messages)
        } else if (typeof errorData === 'string') {
          setError(errorData)
        } else if (typeof errorData === 'object') {
          const messages = Object.entries(errorData)
            .map(([field, value]) => Array.isArray(value) ? value.join(', ') : value)
            .filter(Boolean)
            .join('; ')
          setError(messages || 'Checkout failed. Please try again.')
        }
      } else if (err.message) {
        setError(err.message)
      } else {
        setError('Checkout failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Checkout</h2>
        <p className="text-gray-500 mb-4">Please login to checkout</p>
        <Link to="/login" className="btn btn-primary">
          Login
        </Link>
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Checkout</h2>
        <p className="text-gray-500 mb-4">Your cart is empty</p>
        <Link to="/products" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const cartItems = cart?.items || []
  const subtotal = cart?.total ?? 0
  const tax = subtotal * 0.1
  const shipping = subtotal >= 100 ? 0 : 10
  const total = subtotal + tax + shipping

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-8">Checkout</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="card">
            <h3 className="font-semibold mb-4">Shipping Information</h3>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            {debugInfo && (
              <div className="bg-blue-50 text-blue-600 p-3 rounded-lg mb-4 text-sm">
                Debug: user={debugInfo.user_email}, cart={debugInfo.has_cart ? `${debugInfo.cart_items_count} items` : 'none'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="shipping_name"
                  value={formData.shipping_name}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="shipping_email"
                  value={formData.shipping_email}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  name="shipping_phone"
                  value={formData.shipping_phone}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  name="shipping_address"
                  value={formData.shipping_address}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    name="shipping_city"
                    value={formData.shipping_city}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    name="shipping_state"
                    value={formData.shipping_state}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    name="shipping_zip_code"
                    value={formData.shipping_zip_code}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    name="shipping_country"
                    value={formData.shipping_country}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  className="input"
                  rows={3}
                />
              </div>
            </form>
          </div>
        </div>

        <div>
          <div className="card">
            <h3 className="font-semibold mb-4">Order Summary</h3>

            <div className="space-y-2 mb-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.product_name} x {item.quantity}
                  </span>
                  <span>${formatPrice(item.total)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (10%)</span>
                <span>${formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${formatPrice(shipping)}`}</span>
              </div>
            </div>

            <div className="border-t pt-4 flex justify-between font-bold text-lg mt-4">
              <span>Total</span>
              <span>${formatPrice(total)}</span>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary w-full mt-4"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout