from rest_framework import generics, status, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db import models as db_models
from .models import Category, Quiz, Question, Choice, QuizAttempt, UserAnswer
from .serializers import (CategorySerializer, QuizListSerializer, QuizDetailSerializer,
                           QuizTakeSerializer, SubmitQuizSerializer, AttemptResultSerializer,
                           QuestionSerializer, LeaderboardAttemptSerializer)
from .permissions import IsInstructorOrReadOnly, IsQuizCreatorOrReadOnly

User = get_user_model()

# --- Category Views ---
class CategoryListCreateView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAdminUser]

# --- Quiz Views ---
class QuizListCreateView(generics.ListCreateAPIView):
    serializer_class = QuizListSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'category__name']
    ordering_fields = ['created_at', 'total_attempts', 'difficulty']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Quiz.objects.select_related('category', 'creator')
        category = self.request.query_params.get('category')
        difficulty = self.request.query_params.get('difficulty')
        featured = self.request.query_params.get('featured')
        mine = self.request.query_params.get('mine')

        if mine and self.request.user.is_authenticated:
            return qs.filter(creator=self.request.user)
        qs = qs.filter(is_published=True)
        if category:
            qs = qs.filter(category__id=category)
        if difficulty:
            qs = qs.filter(difficulty=difficulty)
        if featured:
            qs = qs.filter(is_featured=True)
        return qs

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)

class QuizDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Quiz.objects.select_related('category', 'creator')
    permission_classes = [IsQuizCreatorOrReadOnly]

    def get_serializer_class(self):
        return QuizDetailSerializer

class QuizTakeView(generics.RetrieveAPIView):
    serializer_class = QuizTakeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Quiz.objects.filter(is_published=True).prefetch_related('questions__choices')

# --- Question Views ---
class QuestionListCreateView(generics.ListCreateAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        quiz_id = self.kwargs['quiz_id']
        return Question.objects.filter(quiz_id=quiz_id).prefetch_related('choices')

    def perform_create(self, serializer):
        quiz = Quiz.objects.get(pk=self.kwargs['quiz_id'])
        if quiz.creator != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You are not the creator of this quiz.")
        count = quiz.questions.count()
        serializer.save(quiz=quiz, order=count + 1)

class QuestionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Question.objects.filter(quiz_id=self.kwargs['quiz_id']).prefetch_related('choices')

# --- Quiz Attempt ---
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz(request, quiz_id):
    try:
        quiz = Quiz.objects.get(pk=quiz_id, is_published=True)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found.'}, status=status.HTTP_404_NOT_FOUND)

    # Instructor எந்த quiz-உம் attend பண்ண முடியாது — Student மட்டும்
    if request.user.is_instructor:
        return Response(
            {'error': 'Instructors cannot attend quizzes. Only students can take quizzes.'},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = SubmitQuizSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    attempt = QuizAttempt.objects.create(
        user=request.user, quiz=quiz, time_taken=serializer.validated_data['time_taken'])

    total_points = 0
    earned_points = 0

    for answer_data in serializer.validated_data['answers']:
        question = answer_data['question']
        selected_choice = answer_data.get('selected_choice')
        text_answer = answer_data.get('text_answer', '')
        total_points += question.points

        is_correct = False
        if selected_choice and selected_choice.is_correct:
            is_correct = True
        pts_earned = question.points if is_correct else 0
        earned_points += pts_earned

        UserAnswer.objects.create(
            attempt=attempt, question=question, selected_choice=selected_choice,
            text_answer=text_answer, is_correct=is_correct, points_earned=pts_earned)

    score = round((earned_points / total_points * 100), 2) if total_points > 0 else 0
    is_passed = score >= quiz.pass_score

    attempt.score = score
    attempt.total_points = total_points
    attempt.earned_points = earned_points
    attempt.is_completed = True
    attempt.is_passed = is_passed
    attempt.completed_at = timezone.now()
    attempt.save()

    quiz.total_attempts += 1
    quiz.save(update_fields=['total_attempts'])

    user = request.user
    user.quizzes_taken += 1
    user.total_score += int(score)
    user.save(update_fields=['quizzes_taken', 'total_score'])

    result = AttemptResultSerializer(attempt).data
    return Response(result, status=status.HTTP_201_CREATED)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_attempts(request):
    attempts = QuizAttempt.objects.filter(
        user=request.user, is_completed=True).select_related('quiz').order_by('-completed_at')
    serializer = AttemptResultSerializer(attempts, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def attempt_detail(request, attempt_id):
    try:
        attempt = QuizAttempt.objects.get(pk=attempt_id, user=request.user)
    except QuizAttempt.DoesNotExist:
        return Response({'error': 'Attempt not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(AttemptResultSerializer(attempt).data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def quiz_leaderboard(request, quiz_id):
    attempts = QuizAttempt.objects.filter(
        quiz_id=quiz_id, is_completed=True).order_by('-score', 'time_taken')[:20]
    return Response(LeaderboardAttemptSerializer(attempts, many=True).data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    attempts = QuizAttempt.objects.filter(user=user, is_completed=True)
    recent_attempts = attempts.order_by('-completed_at')[:5]
    stats = {
        'total_quizzes_taken': user.quizzes_taken,
        'total_score': user.total_score,
        'average_score': user.average_score,
        'quizzes_passed': attempts.filter(is_passed=True).count(),
        'recent_attempts': AttemptResultSerializer(recent_attempts, many=True).data,
    }
    if user.is_instructor:
        my_quizzes = Quiz.objects.filter(creator=user)
        stats['my_quizzes_count'] = my_quizzes.count()
        stats['total_quiz_attempts'] = QuizAttempt.objects.filter(quiz__creator=user).count()
    return Response(stats)