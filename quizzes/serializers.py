from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Category, Quiz, Question, Choice, QuizAttempt, UserAnswer

User = get_user_model()

class CategorySerializer(serializers.ModelSerializer):
    quiz_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'icon', 'color', 'quiz_count', 'created_at']

    def get_quiz_count(self, obj):
        return obj.quizzes.filter(is_published=True).count()

class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ['id', 'text', 'is_correct', 'order']

class ChoicePublicSerializer(serializers.ModelSerializer):
    """Hides is_correct for active quizzes"""
    class Meta:
        model = Choice
        fields = ['id', 'text', 'order']

class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, required=False)

    class Meta:
        model = Question
        fields = ['id', 'text', 'question_type', 'explanation', 'points', 'order', 'choices']

    def create(self, validated_data):
        choices_data = validated_data.pop('choices', [])
        question = Question.objects.create(**validated_data)
        for choice_data in choices_data:
            Choice.objects.create(question=question, **choice_data)
        return question

    def update(self, instance, validated_data):
        choices_data = validated_data.pop('choices', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        if choices_data is not None:
            instance.choices.all().delete()
            for choice_data in choices_data:
                Choice.objects.create(question=instance, **choice_data)
        return instance

class QuestionPublicSerializer(serializers.ModelSerializer):
    choices = ChoicePublicSerializer(many=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'question_type', 'points', 'order', 'choices']

class QuizListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    creator_name = serializers.CharField(source='creator.username', read_only=True)
    question_count = serializers.ReadOnlyField()
    average_score = serializers.ReadOnlyField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'category', 'creator_name', 'difficulty',
                  'time_limit', 'pass_score', 'is_published', 'is_featured', 'thumbnail',
                  'total_attempts', 'question_count', 'average_score', 'created_at']

class QuizDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source='category', write_only=True, required=False)
    creator_name = serializers.CharField(source='creator.username', read_only=True)
    questions = QuestionSerializer(many=True, read_only=True)
    question_count = serializers.ReadOnlyField()
    average_score = serializers.ReadOnlyField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'category', 'category_id', 'creator_name',
                  'difficulty', 'time_limit', 'pass_score', 'is_published', 'is_featured',
                  'thumbnail', 'total_attempts', 'question_count', 'average_score',
                  'questions', 'created_at', 'updated_at']
        read_only_fields = ['creator_name', 'total_attempts', 'created_at', 'updated_at']

class QuizTakeSerializer(serializers.ModelSerializer):
    """Serializer for taking a quiz - hides answers"""
    category = CategorySerializer(read_only=True)
    questions = QuestionPublicSerializer(many=True, read_only=True)
    question_count = serializers.ReadOnlyField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'category', 'difficulty',
                  'time_limit', 'pass_score', 'question_count', 'questions']

class UserAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAnswer
        fields = ['question', 'selected_choice', 'text_answer']

class SubmitQuizSerializer(serializers.Serializer):
    answers = UserAnswerSerializer(many=True)
    time_taken = serializers.IntegerField()

class AttemptResultSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    answers = serializers.SerializerMethodField()

    class Meta:
        model = QuizAttempt
        fields = ['id', 'quiz', 'quiz_title', 'score', 'total_points', 'earned_points',
                  'is_completed', 'is_passed', 'time_taken', 'started_at', 'completed_at', 'answers']

    def get_answers(self, obj):
        answers = []
        for ua in obj.answers.select_related('question', 'selected_choice').all():
            q = ua.question
            choices = [{'id': c.id, 'text': c.text, 'is_correct': c.is_correct}
                       for c in q.choices.all()]
            answers.append({
                'question_id': q.id,
                'question_text': q.text,
                'question_type': q.question_type,
                'explanation': q.explanation,
                'points': q.points,
                'selected_choice_id': ua.selected_choice_id,
                'text_answer': ua.text_answer,
                'is_correct': ua.is_correct,
                'points_earned': ua.points_earned,
                'choices': choices,
            })
        return answers

class LeaderboardAttemptSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ['username', 'quiz_title', 'score', 'time_taken', 'completed_at']
