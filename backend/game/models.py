from django.db import models


class Level(models.Model):
    level_id = models.IntegerField(unique=True)
    title = models.CharField(max_length=100)
    config = models.JSONField()
    intro_text = models.TextField(blank=True, default='')

    def __str__(self):
        return f"Level {self.level_id}: {self.title}"


class LeaderboardEntry(models.Model):
    player_name = models.CharField(max_length=50)
    level_id = models.IntegerField()
    status = models.CharField(max_length=20, default='SUCCESS')
    time_spent_sec = models.IntegerField(default=0)
    score = models.IntegerField(default=0)
    final_tokens_used = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-score']

    def __str__(self):
        return f"{self.player_name} - L{self.level_id} - {self.score}"
