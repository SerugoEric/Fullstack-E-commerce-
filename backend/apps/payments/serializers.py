from rest_framework import serializers
from .models import Payment, Coupon, CouponUsage
from apps.orders.serializers import OrderSerializer


class PaymentSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'order', 'payment_method', 'amount', 'status', 'transaction_id', 'created_at']
        read_only_fields = ['id', 'transaction_id', 'created_at']


class PaymentCreateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    payment_method = serializers.CharField()
    payment_token = serializers.CharField(required=False)


class CouponSerializer(serializers.ModelSerializer):
    is_valid = serializers.SerializerMethodField()

    class Meta:
        model = Coupon
        fields = ['id', 'code', 'description', 'discount_type', 'discount_value',
                  'min_order_amount', 'max_uses', 'used_count', 'valid_from',
                  'valid_until', 'is_active', 'is_valid']
        read_only_fields = ['id', 'used_count']

    def get_is_valid(self, obj):
        return obj.is_valid()


class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField()
    order_id = serializers.IntegerField()


class VerifyCouponSerializer(serializers.Serializer):
    code = serializers.CharField()
    order_total = serializers.DecimalField(max_digits=10, decimal_places=2)