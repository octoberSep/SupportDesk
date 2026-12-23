
from rest_framework import generics, permissions
from django.utils import timezone
from django.contrib.auth.models import User
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Ticket
from .serializers import TicketSerializer


class TicketListCreateView(generics.ListCreateAPIView):

    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Ticket.objects.all()

        if user.groups.filter(name='Support Agents').exists():
            return Ticket.objects.filter(assigned_to=user)

        return Ticket.objects.filter(created_by=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class TicketDetailView(generics.RetrieveUpdateAPIView):

    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Ticket.objects.all()

        if user.groups.filter(name='Support Agents').exists():
            return Ticket.objects.filter(assigned_to=user)

        return Ticket.objects.filter(created_by=user)

    def perform_update(self, serializer):
        ticket = serializer.save()

        if ticket.status == 'Resolved' and ticket.resolved_at is None:
            ticket.resolved_at = timezone.now()
            ticket.save(update_fields=['resolved_at'])

        elif ticket.status != 'Resolved':
            ticket.resolved_at = None
            ticket.save(update_fields=['resolved_at'])


class SupportUserListView(APIView):

    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        users = User.objects.filter(
            is_active=True,
            is_superuser=False,
            groups__name='Support Agents'
        ).values('id', 'username').distinct()

        return Response(list(users))
