import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { productService } from '../services/api'
import { normalizeArray } from '../utils/normalize'

const Home = () => {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productService.getProducts({ is_featured: true }),
          productService.getCategories(),
        ])
        setProducts(normalizeArray(productsRes.data))
        setCategories(normalizeArray(categoriesRes.data))
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div>
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Welcome to ShopEasy
          </h1>
          <p className="text-xl mb-8">
            Discover amazing products at great prices
          </p>
          <Link
            to="/products"
            className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3"
          >
            Shop Now
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.slice(0, 5).map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.id}`}
              className="card text-center hover:shadow-md transition-shadow"
            >
              <div className="text-primary-600 text-4xl mb-2">
                {category.name?.charAt(0) || '?'}
              </div>
              <h3 className="font-semibold">{category.name || 'Unnamed'}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold mb-8">Featured Products</h2>
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No products available</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                className="card hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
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
                <h3 className="font-semibold mb-1 line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-primary-600">
                    ${product.price}
                  </span>
                  {product.compare_price && (
                    <span className="text-gray-500 line-through text-sm">
                      ${product.compare_price}
                    </span>
                  )}
                </div>
                {product.discount_percentage > 0 && (
                  <span className="text-sm text-green-600">
                    -{product.discount_percentage}% off
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home