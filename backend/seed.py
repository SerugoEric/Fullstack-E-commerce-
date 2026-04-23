import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ecommerce.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.products.models import Category, Product, ProductImage, Review
from apps.payments.models import Coupon
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal

User = get_user_model()


def create_superuser():
    if not User.objects.filter(email='admin@ecommerce.com').exists():
        User.objects.create_superuser(
            username='admin',
            email='admin@ecommerce.com',
            password='admin123',
            first_name='Admin',
            last_name='User',
            user_type='admin'
        )
        print('Superuser created: admin@ecommerce.com / admin123')


def create_categories():
    categories = [
        {'name': 'Electronics', 'slug': 'electronics', 'description': 'Latest electronic devices and gadgets'},
        {'name': 'Clothing', 'slug': 'clothing', 'description': 'Fashionable clothing and accessories'},
        {'name': 'Home & Garden', 'slug': 'home-garden', 'description': 'Home decor and garden essentials'},
        {'name': 'Sports', 'slug': 'sports', 'description': 'Sports equipment and fitness gear'},
        {'name': 'Books', 'slug': 'books', 'description': 'Books, eBooks, and audiobooks'},
    ]

    for cat_data in categories:
        Category.objects.get_or_create(slug=cat_data['slug'], defaults=cat_data)
    print(f'Created {len(categories)} categories')


def create_products():
    electronics = Category.objects.get(slug='electronics')
    clothing = Category.objects.get(slug='clothing')
    sports = Category.objects.get(slug='sports')

    products = [
        {
            'category': electronics,
            'name': 'Wireless Bluetooth Headphones',
            'slug': 'wireless-headphones',
            'description': 'High-quality wireless headphones with noise cancellation',
            'price': Decimal('79.99'),
            'compare_price': Decimal('99.99'),
            'stock': 50,
            'sku': 'WBH-001',
            'is_featured': True,
            'meta_title': 'Wireless Bluetooth Headphones - Premium Sound Quality',
            'meta_description': 'Experience premium sound quality with our wireless headphones'
        },
        {
            'category': electronics,
            'name': 'Smart Watch Pro',
            'slug': 'smart-watch-pro',
            'description': 'Advanced smartwatch with health monitoring features',
            'price': Decimal('199.99'),
            'compare_price': Decimal('249.99'),
            'stock': 30,
            'sku': 'SWP-001',
            'is_featured': True,
            'meta_title': 'Smart Watch Pro - Advanced Health Monitoring',
            'meta_description': 'Track your health with Smart Watch Pro'
        },
        {
            'category': electronics,
            'name': 'Portable Bluetooth Speaker',
            'slug': 'portable-speaker',
            'description': 'Waterproof portable speaker with 20-hour battery',
            'price': Decimal('49.99'),
            'stock': 100,
            'sku': 'PBS-001',
            'meta_title': 'Portable Bluetooth Speaker',
            'meta_description': 'Take your music anywhere'
        },
        {
            'category': clothing,
            'name': 'Cotton T-Shirt',
            'slug': 'cotton-tshirt',
            'description': 'Comfortable 100% cotton t-shirt',
            'price': Decimal('19.99'),
            'stock': 200,
            'sku': 'CTS-001',
            'is_featured': True,
            'meta_title': 'Cotton T-Shirt',
            'meta_description': 'Comfortable everyday t-shirt'
        },
        {
            'category': clothing,
            'name': 'Denim Jeans',
            'slug': 'denim-jeans',
            'description': 'Classic fit denim jeans',
            'price': Decimal('49.99'),
            'compare_price': Decimal('69.99'),
            'stock': 150,
            'sku': 'DNJ-001',
            'meta_title': 'Denim Jeans',
            'meta_description': 'Classic fit denim jeans'
        },
        {
            'category': clothing,
            'name': 'Running Shoes',
            'slug': 'running-shoes',
            'description': 'Lightweight running shoes with cushioning',
            'price': Decimal('89.99'),
            'stock': 80,
            'sku': 'RNS-001',
            'is_featured': True,
            'meta_title': 'Running Shoes',
            'meta_description': 'Lightweight running shoes'
        },
        {
            'category': sports,
            'name': 'Yoga Mat',
            'slug': 'yoga-mat',
            'description': 'Non-slip yoga mat with carrying strap',
            'price': Decimal('29.99'),
            'stock': 120,
            'sku': 'YMA-001',
            'meta_title': 'Yoga Mat',
            'meta_description': 'Premium yoga mat for professionals'
        },
        {
            'category': sports,
            'name': 'Basketball',
            'slug': 'basketball',
            'description': 'Official size indoor/outdoor basketball',
            'price': Decimal('24.99'),
            'stock': 200,
            'sku': 'BBL-001',
            'meta_title': 'Basketball',
            'meta_description': 'Official size basketball'
        },
    ]

    for prod_data in products:
        product, created = Product.objects.get_or_create(slug=prod_data['slug'], defaults=prod_data)
        if created:
            print(f'Created product: {product.name}')
    print(f'Created {len(products)} products')


def create_coupons():
    coupons = [
        {
            'code': 'WELCOME10',
            'description': '10% off your first order',
            'discount_type': 'percentage',
            'discount_value': Decimal('10'),
            'min_order_amount': Decimal('0'),
            'max_uses': 100,
            'valid_from': timezone.now(),
            'valid_until': timezone.now() + timedelta(days=365)
        },
        {
            'code': 'SAVE20',
            'description': '$20 off orders over $100',
            'discount_type': 'fixed',
            'discount_value': Decimal('20'),
            'min_order_amount': Decimal('100'),
            'max_uses': 50,
            'valid_from': timezone.now(),
            'valid_until': timezone.now() + timedelta(days=180)
        },
    ]

    for coupon_data in coupons:
        Coupon.objects.get_or_create(code=coupon_data['code'], defaults=coupon_data)
    print(f'Created {len(coupons)} coupons')


def run_seed():
    print('Running seed script...')
    create_superuser()
    create_categories()
    create_products()
    create_coupons()
    print('Seed script completed!')


if __name__ == '__main__':
    run_seed()