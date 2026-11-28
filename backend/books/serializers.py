
from rest_framework import serializers
from .models import Book
from authors.models import Author
from categories.models import Category


class BookSerializer(serializers.ModelSerializer):

    authors = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Author.objects.all()
    )

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    author_names = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = [
            'id',
            'title',
            'isbn',
            'authors',
            'author_names',
            'category',
            'category_name',
            'description',
            'publisher',
            'published_date',
            'price',
            'stock',
            'cover_image',
            'pages',
            'language',
            'is_active',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at'
        ]

    def get_author_names(self, obj):
        return [
            author.name
            for author in obj.authors.all()
        ]

    def validate_price(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                'Giá sách phải lớn hơn 0.'
            )

        return value

    def validate_stock(self, value):

        if value < 0:
            raise serializers.ValidationError(
                'Số lượng tồn kho không được âm.'
            )

        return value

    def validate_authors(self, value):

        if not value:
            raise serializers.ValidationError(
                'Vui lòng chọn ít nhất một tác giả.'
            )

        return value

    def validate_isbn(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                'ISBN không được để trống.'
            )

        return value
