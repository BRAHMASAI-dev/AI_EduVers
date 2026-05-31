from datetime import datetime
from typing import Optional, List, Dict, Any
from sqlmodel import SQLModel, Field, Relationship, JSON

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)
    full_name: str
    role: str = Field(default="student") # student, admin
    xp: int = Field(default=0)
    level: int = Field(default=1)
    streak: int = Field(default=0)
    last_login: Optional[datetime] = Field(default=None)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationships
    attempts: List["QuizAttempt"] = Relationship(back_populates="user")
    progress: List["LearningProgress"] = Relationship(back_populates="user")
    achievements: List["UserAchievement"] = Relationship(back_populates="user")

class UserCreate(SQLModel):
    email: str
    password: str
    full_name: str

class UserLogin(SQLModel):
    email: str
    password: str

class UserRead(UserBase):
    id: int
    created_at: datetime

class Token(SQLModel):
    access_token: str
    token_type: str

class TokenData(SQLModel):
    email: Optional[str] = None

class ModuleBase(SQLModel):
    title: str
    description: str
    category: str # biology, physics, dsa

class Module(ModuleBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    lessons: List["Lesson"] = Relationship(back_populates="module")
    attempts: List["QuizAttempt"] = Relationship(back_populates="module")

class LessonBase(SQLModel):
    title: str
    content: str
    xp_reward: int = Field(default=50)
    sequence_order: int

class Lesson(LessonBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    module_id: int = Field(foreign_key="module.id")
    
    module: Module = Relationship(back_populates="lessons")
    questions: List["QuizQuestion"] = Relationship(back_populates="lesson")

class QuizQuestionBase(SQLModel):
    type: str # MCQ, DRAG_DROP, MATCH, FILL_BLANK
    question_text: str
    options: List[str] = Field(default=[], sa_type=JSON) # For MCQs / definitions
    correct_answer: str # Single answer, or JSON mapped for matching
    explanation: str
    difficulty: str = Field(default="medium") # easy, medium, hard

class QuizQuestion(QuizQuestionBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    lesson_id: int = Field(foreign_key="lesson.id")
    
    lesson: Lesson = Relationship(back_populates="questions")

class QuizAttemptBase(SQLModel):
    score: int
    total_questions: int
    xp_earned: int
    accuracy: float
    time_taken: int # in seconds

class QuizAttempt(QuizAttemptBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    module_id: int = Field(foreign_key="module.id")
    completed_at: datetime = Field(default_factory=datetime.utcnow)

    user: User = Relationship(back_populates="attempts")
    module: Module = Relationship(back_populates="attempts")

class AchievementBase(SQLModel):
    title: str
    description: str
    badge_url: str
    criteria_type: str # xp, quiz_count, cells_found, streak
    criteria_value: int

class Achievement(AchievementBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    users: List["UserAchievement"] = Relationship(back_populates="achievement")

class UserAchievement(SQLModel, table=True):
    user_id: int = Field(foreign_key="user.id", primary_key=True)
    achievement_id: int = Field(foreign_key="achievement.id", primary_key=True)
    unlocked_at: datetime = Field(default_factory=datetime.utcnow)

    user: User = Relationship(back_populates="achievements")
    achievement: Achievement = Relationship(back_populates="users")

class LearningProgress(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    module_id: int = Field(foreign_key="module.id")
    lesson_id: int = Field(foreign_key="lesson.id")
    status: str = Field(default="in_progress") # in_progress, completed
    time_spent: int = Field(default=0) # time in seconds
    completed_at: Optional[datetime] = Field(default=None)

    user: User = Relationship(back_populates="progress")
