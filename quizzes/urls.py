from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.CategoryListCreateView.as_view(), name='categories'),
    path('categories/<int:pk>/', views.CategoryDetailView.as_view(), name='category-detail'),
    path('', views.QuizListCreateView.as_view(), name='quiz-list'),
    path('<int:pk>/', views.QuizDetailView.as_view(), name='quiz-detail'),
    path('<int:pk>/take/', views.QuizTakeView.as_view(), name='quiz-take'),
    path('<int:quiz_id>/questions/', views.QuestionListCreateView.as_view(), name='question-list'),
    path('<int:quiz_id>/questions/<int:pk>/', views.QuestionDetailView.as_view(), name='question-detail'),
    path('<int:quiz_id>/submit/', views.submit_quiz, name='submit-quiz'),
    path('<int:quiz_id>/leaderboard/', views.quiz_leaderboard, name='quiz-leaderboard'),
    path('attempts/my/', views.my_attempts, name='my-attempts'),
    path('attempts/<int:attempt_id>/', views.attempt_detail, name='attempt-detail'),
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
]
