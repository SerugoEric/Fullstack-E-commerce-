from django.urls import path
from .views import (
    CartView, CartDetailView, CartItemView,
    CheckoutView, OrderListView, OrderDetailView,
    OrderAdminListView, OrderAdminUpdateView, DebugCheckoutView
)

urlpatterns = [
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/<int:pk>/', CartDetailView.as_view(), name='cart-detail'),
    path('cart/item/<int:item_id>/', CartItemView.as_view(), name='cart-item'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('debug/', DebugCheckoutView.as_view(), name='debug-checkout'),
    path('orders/', OrderListView.as_view(), name='order-list'),
    path('orders/<str:order_number>/', OrderDetailView.as_view(), name='order-detail'),
    path('admin/orders/', OrderAdminListView.as_view(), name='order-admin-list'),
    path('admin/orders/<str:order_number>/', OrderAdminUpdateView.as_view(), name='order-admin-update'),
]