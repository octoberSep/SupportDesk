
from django.urls import path
from .views import TicketListCreateView, TicketDetailView, SupportUserListView
from .auth_views import LoginView

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('users/', SupportUserListView.as_view(), name='support-users'),
    path('', TicketListCreateView.as_view(), name='ticket-list-create'),
    path('<int:pk>/', TicketDetailView.as_view(), name='ticket-detail'),
]
    
