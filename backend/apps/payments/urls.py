from django.urls import path
from .views import (
    PaymentView, PaymentWebhookView,
    CouponListView, ApplyCouponView, VerifyCouponView
)

urlpatterns = [
    path('', PaymentView.as_view(), name='payment'),
    path('webhook/', PaymentWebhookView.as_view(), name='payment-webhook'),
    path('coupons/', CouponListView.as_view(), name='coupon-list'),
    path('coupons/apply/', ApplyCouponView.as_view(), name='coupon-apply'),
    path('coupons/verify/', VerifyCouponView.as_view(), name='coupon-verify'),
]