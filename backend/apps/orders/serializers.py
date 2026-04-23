from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.ImageField(source='product.image', read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_name', 'product_price', 'product_image', 'quantity', 'total', 'created_at']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total', 'item_count', 'created_at', 'updated_at']


class CartItemCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CartItem
        fields = ['product', 'quantity']


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(read_only=True)
    product_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'product_price', 'quantity', 'total']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'order_number', 'status', 'subtotal', 'tax', 'shipping_cost', 'total',
                  'shipping_name', 'shipping_email', 'shipping_phone', 'shipping_address',
                  'shipping_city', 'shipping_state', 'shipping_zip_code', 'shipping_country',
                  'notes', 'items', 'created_at', 'updated_at']
        read_only_fields = ['id', 'order_number', 'subtotal', 'tax', 'shipping_cost', 'total', 'created_at', 'updated_at']


class CheckoutSerializer(serializers.Serializer):
    shipping_name = serializers.CharField(required=False, allow_blank=True)
    shipping_email = serializers.EmailField(required=False, allow_blank=True)
    shipping_phone = serializers.CharField(required=False, allow_blank=True)
    shipping_address = serializers.CharField(required=False, allow_blank=True)
    shipping_city = serializers.CharField(required=False, allow_blank=True)
    shipping_state = serializers.CharField(required=False, allow_blank=True)
    shipping_zip_code = serializers.CharField(required=False, allow_blank=True)
    shipping_country = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, data):
        if not data.get('shipping_name'):
            raise serializers.ValidationError({'shipping_name': 'Shipping name is required.'})
        if not data.get('shipping_email'):
            raise serializers.ValidationError({'shipping_email': 'Shipping email is required.'})
        if not data.get('shipping_address'):
            raise serializers.ValidationError({'shipping_address': 'Shipping address is required.'})
        return data