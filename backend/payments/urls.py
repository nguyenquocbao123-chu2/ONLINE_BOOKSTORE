from django.urls import path

from .views import (
    PaymentDetailView,
    SimulatePaymentView
)

urlpatterns = [
    path(
        '<int:order_id>/',
        PaymentDetailView.as_view(),
        name='payment-detail'
    ),
    path(
        '<int:order_id>/simulate/',
        SimulatePaymentView.as_view(),
        name='simulate-payment'
    ),
]