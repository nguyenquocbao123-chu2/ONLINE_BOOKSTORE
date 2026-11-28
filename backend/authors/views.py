
from rest_framework import viewsets, filters, status
from rest_framework.response import Response

from accounts.permissions import IsCatalogManagerOrReadOnly

from .models import Author
from .serializers import AuthorSerializer


class AuthorViewSet(viewsets.ModelViewSet):

    queryset = Author.objects.all().order_by(
        'name', 'id'
    )

    serializer_class = AuthorSerializer

    permission_classes = [
        IsCatalogManagerOrReadOnly
    ]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = [
        'name',
        'nationality'
    ]

    ordering_fields = [
        'name',
        'created_at'
    ]

    def destroy(self, request, *args, **kwargs):

        author = self.get_object()

        if author.books.exists():

            return Response(
                {
                    'error': (
                        'Không thể xóa tác giả '
                        'đang có sách liên kết.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return super().destroy(
            request,
            *args,
            **kwargs
        )
