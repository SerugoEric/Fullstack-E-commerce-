import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { productService } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const ProductDetail = () => {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const { addToCart } = useCart()
  const { user } = useAuth()

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productService.getProduct(slug)
        setProduct(response.data)
      } catch (error) {
        console.error('Error fetching product:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [slug])

  const handleAddToCart = async () => {
    setAdding(true)
    setError('')
    try {
      await addToCart(product.id, quantity)
    } catch (err) {
      setError('Failed to add to cart. Please try again.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  if (!product) {
    return <div className="text-center py-8">Product not found</div>
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400">No Image</span>
          )}
        </div>

        <div>
          <Link to="/products" className="text-primary-600 hover:underline mb-4 inline-block">
            Back to Products
          </Link>

          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-2xl font-bold text-primary-600">
              ${product.price}
            </span>
            {product.compare_price && (
              <span className="text-gray-500 line-through text-lg">
                ${product.compare_price}
              </span>
            )}
            {product.discount_percentage > 0 && (
              <span className="bg-green-100 text-green-600 px-2 py-1 rounded text-sm">
                -{product.discount_percentage}% off
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-yellow-500">
              {'★'.repeat(Math.floor(product.average_rating || 0))}
            </span>
            <span className="text-gray-500">
              ({product.reviews_count || 0} reviews)
            </span>
          </div>

          <p className="text-gray-600 mb-6">{product.description}</p>

          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">
              {product.stock > 0 ? (
                <span className="text-green-600">In Stock ({product.stock} available)</span>
              ) : (
                <span className="text-red-600">Out of Stock</span>
              )}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-gray-100"
                >
                  -
                </button>
                <span className="px-4 py-2">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-4 py-2 hover:bg-gray-100"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={adding || !user}
                className="btn btn-primary flex-1"
              >
                {adding ? 'Adding...' : !user ? 'Login to Add to Cart' : 'Add to Cart'}
              </button>
            </div>
          )}

          <div className="border-t pt-4">
            <p className="text-sm text-gray-500">
              Category:{' '}
              <Link
                to={`/products?category=${product.category?.id}`}
                className="text-primary-600 hover:underline"
              >
                {product.category?.name}
              </Link>
            </p>
            {product.sku && (
              <p className="text-sm text-gray-500">SKU: {product.sku}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail