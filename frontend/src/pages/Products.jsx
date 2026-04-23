import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { productService } from '../services/api'

const Products = () => {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    is_featured: searchParams.get('is_featured') === 'true',
  })

  const [pagination, setPagination] = useState({
    page: 1,
    next: null,
    previous: null,
    count: 0,
  })

  useEffect(() => {
    fetchProducts()
  }, [searchParams])

  useEffect(() => {
    productService.getCategories().then((res) => setCategories(res.data))
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(searchParams)
      const response = await productService.getProducts(params)
      setProducts(response.data.results || response.data)
      if (response.data.count !== undefined) {
        setPagination({
          page: parseInt(searchParams.get('page') || '1'),
          next: response.data.next,
          previous: response.data.previous,
          count: response.data.count,
        })
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    updateFilters({ search: filters.search })
  }

  const handleFilterChange = (key, value) => {
    updateFilters({ [key]: value })
  }

  const updateFilters = (newFilters) => {
    const updated = { ...filters, ...newFilters }
    setFilters(updated)
    const params = new URLSearchParams()
    Object.entries(updated).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    setSearchParams(params)
  }

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', page)
    setSearchParams(params)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64">
          <div className="card">
            <h3 className="font-semibold mb-4">Filters</h3>

            <form onSubmit={handleSearch} className="mb-6">
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input mb-2"
              />
              <button type="submit" className="btn btn-primary w-full">
                Search
              </button>
            </form>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                {Array.isArray(categories) && categories.map(category => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.is_featured}
                  onChange={(e) => handleFilterChange('is_featured', e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm">Featured Only</span>
              </label>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    <p className="text-sm text-gray-500 mb-2">{product.category_name}</p>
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
                  </Link>
                ))}
              </div>

              {products.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No products found
                </div>
              )}

              {pagination.count > 10 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={!pagination.previous}
                    className="btn btn-secondary"
                  >
                    Previous
                  </button>
                  <span className="flex items-center px-4">
                    Page {pagination.page}
                  </span>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={!pagination.next}
                    className="btn btn-secondary"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Products