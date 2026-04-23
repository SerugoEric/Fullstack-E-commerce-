from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.conf import settings
from .models import Payment, Coupon, CouponUsage
from .serializers import (
    PaymentSerializer, PaymentCreateSerializer,
    CouponSerializer, ApplyCouponSerializer, VerifyCouponSerializer
)
from apps.orders.models import Order
import stripe
import secrets


class PaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            order = Order.objects.get(
                id=serializer.validated_data['order_id'],
                user=request.user
            )
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        payment_method = serializer.validated_data['payment_method']
        payment_token = serializer.validated_data.get('payment_token')

        with transaction.atomic():
            payment = Payment.objects.create(
                order=order,
                user=request.user,
                payment_method=payment_method,
                amount=order.total,
                status='pending'
            )

            if payment_method == 'stripe':
                stripe.api_key = settings.STRIPE_SECRET_KEY

                try:
                    stripe_payment = stripe.PaymentIntent.create(
                        amount=int(order.total * 100),
                        currency='usd',
                        payment_method=payment_token,
                        confirm=True,
                        automatic_payment_methods={'enabled': True, 'allow_redirects': 'never'},
                        metadata={'payment_id': payment.id}
                    )
                    payment.transaction_id = stripe_payment.id
                    payment.payment_token = payment_token
                    payment.status = 'completed'
                    payment.save()

                    order.status = 'processing'
                    order.save()
                except stripe.error.CardError as e:
                    payment.status = 'failed'
                    payment.save()
                    return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(PaymentSerializer(payment).data)


class PaymentWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        payload = request.body
        sig_header = request.headers.get('stripe-signature')

        try:
            stripe.api_key = settings.STRIPE_SECRET_KEY
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
            )
        except ValueError:
            return Response({'error': 'Invalid payload'}, status=status.HTTP_400_BAD_REQUEST)
        except stripe.error.SignatureVerificationError:
            return Response({'error': 'Invalid signature'}, status=status.HTTP_400_BAD_REQUEST)

        if event['type'] == 'payment_intent.succeeded':
            payment_intent = event['data']['object']
            payment = Payment.objects.filter(transaction_id=payment_intent['id']).first()
            if payment:
                payment.status = 'completed'
                payment.save()

                order = payment.order
                order.status = 'processing'
                order.save()

        return Response({'received': True})


class CouponListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        coupons = Coupon.objects.filter(is_active=True)
        serializer = CouponSerializer(coupons, many=True)
        return Response(serializer.data)


class ApplyCouponView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ApplyCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            coupon = Coupon.objects.get(code=serializer.validated_data['code'])
        except Coupon.DoesNotExist:
            return Response({'error': 'Invalid coupon code'}, status=status.HTTP_404_NOT_FOUND)

        try:
            order = Order.objects.get(
                id=serializer.validated_data['order_id'],
                user=request.user
            )
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        if not coupon.is_valid():
            return Response({'error': 'Coupon is invalid or expired'}, status=status.HTTP_400_BAD_REQUEST)

        discount = coupon.calculate_discount(order.total)

        with transaction.atomic():
            coupon.used_count += 1
            coupon.save()

            CouponUsage.objects.create(
                user=request.user,
                coupon=coupon,
                order=order,
                discount_amount=discount
            )

            order.total -= discount
            order.save()

        return Response({
            'discount': discount,
            'new_total': order.total,
            'message': f'Coupon applied! You saved ${discount}'
        })


class VerifyCouponView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = VerifyCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            coupon = Coupon.objects.get(code=serializer.validated_data['code'])
        except Coupon.DoesNotExist:
            return Response({'valid': False, 'error': 'Invalid coupon code'})

        order_total = serializer.validated_data['order_total']

        if not coupon.is_valid():
            return Response({'valid': False, 'error': 'Coupon is invalid or expired'})

        if order_total < coupon.min_order_amount:
            return Response({
                'valid': False,
                'error': f'Minimum order amount is ${coupon.min_order_amount}'
            })

        discount = coupon.calculate_discount(order_total)

        return Response({
            'valid': True,
            'discount': discount,
            'new_total': order_total - discount,
            'description': coupon.description
        })