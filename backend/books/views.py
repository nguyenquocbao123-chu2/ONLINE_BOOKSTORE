
from django.db.models.deletion import ProtectedError

from rest_framework import viewsets, filters, status
from rest_framework.response import Response
from rest_framework.parsers import (
    JSONParser,
    MultiPartParser,
    FormParser
)

from accounts.permissions import IsCatalogManagerOrReadOnly

from django_filters.rest_framework import DjangoFilterBackend

from .models import Book
from .serializers import BookSerializer
from .filters import BookFilter


class BookViewSet(viewsets.ModelViewSet):

    queryset = Book.objects.select_related(
        'category'
    ).prefetch_related('authors').all()

    serializer_class = BookSerializer

    permission_classes = [
        IsCatalogManagerOrReadOnly
    ]

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser
    ]

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    filterset_class = BookFilter

    search_fields = [
        'title',
        'isbn',
        'authors__name'
    ]

    ordering_fields = [
        'title',
        'price',
        'created_at',
        'stock'
    ]

    ordering = ['-created_at', '-id']

    def get_queryset(self):

        queryset = super().get_queryset()

        user = self.request.user

        if not user.is_authenticated:
            return queryset.filter(is_active=True)

        if (
            user.is_superuser
            or user.role in ['ADMIN', 'STAFF']
        ):
            return queryset

        return queryset.filter(is_active=True)

    def destroy(self, request, *args, **kwargs):

        book = self.get_object()

        if book.order_items.exists():

            return Response(
                {
                    'error': (
                        'Sách đã có đơn hàng. '
                        'Vui lòng ngừng kinh doanh '
                        'thay vì xóa.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            self.perform_destroy(book)

        except ProtectedError:

            return Response(
                {
                    'error': (
                        'Không thể xóa sách vì '
                        'đang có dữ liệu liên quan.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
