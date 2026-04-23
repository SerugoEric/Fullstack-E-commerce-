import { createContext, useContext, useState, useEffect } from 'react'
import { cartService } from '../services/api'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [itemCount, setItemCount] = useState(0)

  useEffect(() => {
    fetchCart()
  }, [])

  useEffect(() => {
    if (cart) {
      setItemCount(cart.item_count)
    }
  }, [cart])

  const fetchCart = async () => {
    try {
      const response = await cartService.getCart()
      setCart(response.data)
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    try {
      const response = await cartService.addToCart({ product: productId, quantity })
      setCart(response.data)
      return response.data
    } catch (error) {
      console.error('Error adding to cart:', error)
      throw error
    }
  }

  const updateCartItem = async (itemId, quantity) => {
    try {
      const response = await cartService.updateCartItem(itemId, { quantity })
      setCart(response.data)
      return response.data
    } catch (error) {
      console.error('Error updating cart item:', error)
      throw error
    }
  }

  const removeFromCart = async (itemId) => {
    try {
      await cartService.removeFromCart(itemId)
      await fetchCart()
    } catch (error) {
      console.error('Error removing from cart:', error)
      throw error
    }
  }

  const clearCart = () => {
    setCart(null)
    setItemCount(0)
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}