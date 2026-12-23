
from rest_framework import serializers
from .models import Ticket


class TicketSerializer(serializers.ModelSerializer):

    created_by_name = serializers.CharField(
        source='created_by.username',
        read_only=True
    )

    assigned_to_name = serializers.CharField(
        source='assigned_to.username',
        read_only=True
    )

    class Meta:
        model = Ticket
        fields = '__all__'
        read_only_fields = ('created_by', 'created_at', 'resolved_at')