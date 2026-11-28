from django.shortcuts import get_object_or_404
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from books.models import Book
from .models import Cart, CartItem
from .serializers import CartSerializer


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        serializer = CartSerializer(cart)
        return Response(serializer.data)


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        book_id = request.data.get('book')
        quantity = request.data.get('quantity', 1)

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {'error': 'Số lượng không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity < 1:
            return Response(
                {'error': 'Số lượng phải lớn hơn 0.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        book = get_object_or_404(
            Book,
            id=book_id,
            is_active=True
        )

        if book.stock < quantity:
            return Response(
                {'error': 'Số lượng sách trong kho không đủ.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        with transaction.atomic():
            item, created = CartItem.objects.get_or_create(
                cart=cart,
                book=book,
                defaults={'quantity': quantity}
            )

            if not created:
                new_quantity = item.quantity + quantity

                if new_quantity > book.stock:
                    return Response(
                        {'error': 'Số lượng vượt quá tồn kho.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                item.quantity = new_quantity
                item.save()

        return Response(
            CartSerializer(cart).data,
            status=status.HTTP_201_CREATED
        )


class UpdateCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, item_id):
        cart = get_object_or_404(Cart, user=request.user)

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        try:
            quantity = int(request.data.get('quantity'))
        except (TypeError, ValueError):
            return Response(
                {'error': 'Số lượng không hợp lệ.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity < 1:
            return Response(
                {'error': 'Số lượng phải lớn hơn 0.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity > item.book.stock:
            return Response(
                {'error': 'Số lượng vượt quá tồn kho.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = quantity
        item.save()

        return Response(CartSerializer(cart).data)


class RemoveCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, item_id):
        cart = get_object_or_404(Cart, user=request.user)

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        item.delete()

        return Response(
            {'message': 'Đã xóa sách khỏi giỏ hàng.'},
            status=status.HTTP_200_OK
        )