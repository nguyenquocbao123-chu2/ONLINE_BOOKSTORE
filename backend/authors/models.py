
from django.db import models


class Author(models.Model):
    name = models.CharField(max_length=255)

    biography = models.TextField(
        blank=True,
        null=True
    )

    birth_date = models.DateField(
        blank=True,
        null=True
    )

    nationality = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name

    class Meta:
        db_table = 'authors'
        ordering = ['name']
        verbose_name = 'Tác giả'
        verbose_name_plural = 'Danh sách tác giả'
