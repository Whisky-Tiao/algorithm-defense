import random
from rest_framework.generics import RetrieveAPIView, CreateAPIView, ListAPIView
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Level, LeaderboardEntry
from .serializers import LevelSerializer, LeaderboardEntrySerializer


class LevelDetailView(RetrieveAPIView):
    queryset = Level.objects.all()
    lookup_field = 'level_id'
    serializer_class = LevelSerializer


class LeaderboardSubmitView(CreateAPIView):
    serializer_class = LeaderboardEntrySerializer


class LeaderboardListView(ListAPIView):
    serializer_class = LeaderboardEntrySerializer

    def get_queryset(self):
        level_id = self.request.query_params.get('level_id')
        qs = LeaderboardEntry.objects.all()
        if level_id:
            qs = qs.filter(level_id=level_id)
        return qs[:50]


class BattleReviewView(APIView):
    def post(self, request):
        level_id = request.data.get('level_id', 1)
        score = request.data.get('score', 0)

        reviews = [
            f"你竟然舍得用一个 O(n²) 的双重循环去打一个落单的字符怪？这次算你勉强编译通过，回去把 CSAPP 给我重抄一遍！",
            f"代码写得像意大利面，但好歹 Bug 都被你堆死了。得分 {score} 分，离 TLE 还差一点点。",
            f"恭喜通过！你的算力使用效率堪比 Intel 的功耗优化——意思是很烂。得分：{score}",
            f"看起来你终于理解了什么是 O(1)。不过别骄傲，你离真正的算法大师还差着一整个 malloc 的距离。",
            f"得分 {score}。如果这段代码出现在期末考试里，助教会给你一个 'nice try' 然后画个大叉。",
        ]

        tiers = ['F', 'D', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+']
        tier_idx = min(len(tiers) - 1, score // 100)

        return Response({
            "status": "reviewed",
            "score_tier": tiers[tier_idx],
            "ai_comment": random.choice(reviews),
        })
