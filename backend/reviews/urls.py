
from django.urls import path

from .views import (
    ReviewListCreateView,
    ReviewDetailView,
    ReviewSummaryView,
    ReviewEligibilityView
)


urlpatterns = [

    path(
        '',
        ReviewListCreateView.as_view(),
        name='review-list-create'
    ),

    path(
        '<int:pk>/',
        ReviewDetailView.as_view(),
        name='review-detail'
    ),

    path(
        'summary/<int:book_id>/',
        ReviewSummaryView.as_view(),
        name='review-summary'
    ),

    path(
        'eligibility/<int:book_id>/',
        ReviewEligibilityView.as_view(),
        name='review-eligibility'
    ),

]
