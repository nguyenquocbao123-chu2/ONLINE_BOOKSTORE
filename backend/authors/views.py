from rest_framework import viewsets
from accounts.permissions import IsAdminOrReadOnly

from .models import Author
from .serializers import AuthorSerializer


class AuthorViewSet(viewsets.ModelViewSet):

    queryset = Author.objects.all()

    serializer_class = AuthorSerializer

    permission_classes = [IsAdminOrReadOnly]

    search_fields = ['name', 'nationality']