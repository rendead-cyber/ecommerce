from io import BytesIO
import tempfile
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from product.models import Product


class ProductAPITests(APITestCase):
    @override_settings(MEDIA_ROOT=tempfile.mkdtemp())
    def test_can_create_product_with_image_upload(self):
        image = BytesIO()
        Image.new('RGB', (100, 100), color='red').save(image, format='JPEG')
        image.seek(0)

        uploaded_image = SimpleUploadedFile(
            'product.jpg',
            image.read(),
            content_type='image/jpeg',
        )

        response = self.client.post(
            reverse('product-list'),
            {
                'name': 'Wireless Headphones',
                'description': 'Immersive sound with noise cancellation',
                'price': '199.99',
                'stock': 10,
                'image': uploaded_image,
            },
            format='multipart',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Product.objects.count(), 1)
        product = Product.objects.get()
        self.assertEqual(product.name, 'Wireless Headphones')
        self.assertTrue(product.image.name)
        self.assertIn('product', product.image.name)

    def test_can_list_products(self):
        Product.objects.create(name='Laptop', description='Great laptop', price=999.00, stock=5)

        response = self.client.get(reverse('product-list'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Laptop')
