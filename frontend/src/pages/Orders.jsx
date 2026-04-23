import { useState, useEffect } from 'react'
import { Link, useSearchParams, Navigate } from 'react-router-dom'
import { orderService } from '../services/api'
import { useAuth } from '../context/AuthContext'

const Orders = () => {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      const response = await orderService.getOrders()
      setOrders(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  const newOrderNumber = searchParams.get('order')

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-8">My Orders</h2>

      {newOrderNumber && (
        <div className="bg-green-50 border border-green-200 text-green-600 p-4 rounded-lg mb-6">
          <p className="font-semibold">Order placed successfully!</p>
          <p>Your order number is: <strong>{newOrderNumber}</strong></p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">You haven't placed any orders yet</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold">Order #{order.order_number}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-sm ${
                    order.status === 'delivered'
                      ? 'bg-green-100 text-green-600'
                      : order.status === 'shipped'
                      ? 'bg-blue-100 text-blue-600'
                      : order.status === 'cancelled'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-yellow-100 text-yellow-600'
                  }`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.product_name} x {item.quantity}
                      </span>
                      <span>${item.total}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t mt-4 pt-4 flex justify-between font-bold">
                  <span>Total</span>
                  <span>${order.total}</span>
                </div>
              </div>

              <div className="border-t mt-4 pt-4">
                <h4 className="font-semibold mb-2">Shipping Address</h4>
                <p className="text-sm text-gray-600">
                  {order.shipping_name}<br />
                  {order.shipping_address}<br />
                  {order.shipping_city}, {order.shipping_state} {order.shipping_zip_code}<br />
                  {order.shipping_country}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders