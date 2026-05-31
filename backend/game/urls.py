from django.urls import path
from . import views

urlpatterns = [
    path('levels/<int:level_id>/', views.LevelDetailView.as_view(), name='level-detail'),
    path('leaderboard/submit/', views.LeaderboardSubmitView.as_view(), name='leaderboard-submit'),
    path('leaderboard/', views.LeaderboardListView.as_view(), name='leaderboard-list'),
    path('battle/review/', views.BattleReviewView.as_view(), name='battle-review'),
]
