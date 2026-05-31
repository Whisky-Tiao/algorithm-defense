from rest_framework import serializers
from .models import Level, LeaderboardEntry


class LevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Level
        fields = ['level_id', 'title', 'config', 'intro_text']


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaderboardEntry
        fields = ['id', 'player_name', 'level_id', 'status', 'time_spent_sec', 'score', 'final_tokens_used', 'created_at']
        read_only_fields = ['id', 'created_at']
