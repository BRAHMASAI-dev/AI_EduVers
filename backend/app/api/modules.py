from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, desc
from typing import List, Dict, Any
from datetime import datetime

from app.core.db import get_session
from app.api.auth import get_current_user
from app.models import (
    User, Module, Lesson, QuizQuestion, QuizAttempt, 
    Achievement, UserAchievement, LearningProgress, QuizAttemptBase
)

router = APIRouter(prefix="/modules", tags=["modules"])

@router.get("")
def list_modules(session: Session = Depends(get_session)):
    return session.exec(select(Module)).all()

@router.get("/{module_id}/lessons")
def list_lessons(module_id: int, session: Session = Depends(get_session)):
    return session.exec(select(Lesson).where(Lesson.module_id == module_id).order_by(Lesson.sequence_order)).all()

@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: int, session: Session = Depends(get_session)):
    lesson = session.exec(select(Lesson).where(Lesson.id == lesson_id)).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
        
    # Attach questions
    questions = session.exec(select(QuizQuestion).where(QuizQuestion.lesson_id == lesson_id)).all()
    return {
        "lesson": lesson,
        "questions": questions
    }

class QuizAttemptCreate(QuizAttemptBase):
    module_id: int

@router.post("/attempts")
def save_quiz_attempt(
    attempt_in: QuizAttemptCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    module = session.exec(select(Module).where(Module.id == attempt_in.module_id)).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    # Calculate XP
    xp_earned = attempt_in.score * 15
    # Streak bonus
    streak_bonus = current_user.streak * 5
    xp_earned += streak_bonus
    
    # Save attempt
    attempt = QuizAttempt(
        user_id=current_user.id,
        module_id=attempt_in.module_id,
        score=attempt_in.score,
        total_questions=attempt_in.total_questions,
        xp_earned=xp_earned,
        accuracy=attempt_in.accuracy,
        time_taken=attempt_in.time_taken,
        completed_at=datetime.utcnow()
    )
    session.add(attempt)
    
    # Update User XP and Level
    current_user.xp += xp_earned
    new_level = 1 + (current_user.xp // 500)
    level_up = new_level > current_user.level
    current_user.level = new_level
    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    
    # Check Achievements
    unlocked_achievements = []
    achievements = session.exec(select(Achievement)).all()
    
    for ach in achievements:
        # Check if already unlocked
        exists = session.exec(
            select(UserAchievement)
            .where(UserAchievement.user_id == current_user.id)
            .where(UserAchievement.achievement_id == ach.id)
        ).first()
        
        if exists:
            continue
            
        should_unlock = False
        if ach.criteria_type == "xp" and current_user.xp >= ach.criteria_value:
            should_unlock = True
        elif ach.criteria_type == "streak" and current_user.streak >= ach.criteria_value:
            should_unlock = True
        elif ach.criteria_type == "quiz_count":
            attempts_count = len(session.exec(select(QuizAttempt).where(QuizAttempt.user_id == current_user.id)).all())
            if attempts_count >= ach.criteria_value:
                should_unlock = True
                
        if should_unlock:
            ua = UserAchievement(
                user_id=current_user.id,
                achievement_id=ach.id,
                unlocked_at=datetime.utcnow()
            )
            session.add(ua)
            unlocked_achievements.append(ach)
            
    session.commit()
    
    return {
        "attempt_id": attempt.id,
        "xp_earned": xp_earned,
        "new_xp": current_user.xp,
        "level": current_user.level,
        "level_up": level_up,
        "unlocked_achievements": unlocked_achievements
    }

@router.get("/leaderboard")
def get_leaderboard(session: Session = Depends(get_session)):
    # Query top users sorted by XP
    users = session.exec(select(User).order_by(desc(User.xp)).limit(10)).all()
    leaderboard = []
    for idx, u in enumerate(users):
        leaderboard.append({
            "rank": idx + 1,
            "id": u.id,
            "full_name": u.full_name,
            "xp": u.xp,
            "level": u.level,
            "streak": u.streak
        })
    return leaderboard

@router.post("/progress/{module_id}/{lesson_id}")
def update_progress(
    module_id: int,
    lesson_id: int,
    time_spent: int = 0,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    # Check if lesson exists
    lesson = session.exec(select(Lesson).where(Lesson.id == lesson_id)).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
        
    progress = session.exec(
        select(LearningProgress)
        .where(LearningProgress.user_id == current_user.id)
        .where(LearningProgress.lesson_id == lesson_id)
    ).first()
    
    xp_granted = 0
    if not progress:
        progress = LearningProgress(
            user_id=current_user.id,
            module_id=module_id,
            lesson_id=lesson_id,
            status="completed",
            time_spent=time_spent,
            completed_at=datetime.utcnow()
        )
        # Grant XP for completing a lesson
        xp_granted = lesson.xp_reward
        current_user.xp += xp_granted
        new_level = 1 + (current_user.xp // 500)
        current_user.level = new_level
        
        session.add(progress)
        session.add(current_user)
    else:
        progress.time_spent += time_spent
        session.add(progress)
        
    session.commit()
    return {
        "status": "completed",
        "xp_earned": xp_granted,
        "total_xp": current_user.xp,
        "level": current_user.level
    }

@router.get("/progress/me")
def get_user_progress(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    progress_list = session.exec(select(LearningProgress).where(LearningProgress.user_id == current_user.id)).all()
    attempts_list = session.exec(select(QuizAttempt).where(QuizAttempt.user_id == current_user.id)).all()
    achievements_list = session.exec(select(UserAchievement).where(UserAchievement.user_id == current_user.id)).all()
    
    # Extract unlocked achievement objects
    unlocked = []
    for ua in achievements_list:
        ach = session.exec(select(Achievement).where(Achievement.id == ua.achievement_id)).first()
        if ach:
            unlocked.append({
                "id": ach.id,
                "title": ach.title,
                "description": ach.description,
                "badge_url": ach.badge_url,
                "unlocked_at": ua.unlocked_at
            })
            
    # Calculate statistics
    biology_attempts = [a for a in attempts_list if a.module_id == 1]
    physics_attempts = [a for a in attempts_list if a.module_id == 2]
    dsa_attempts = [a for a in attempts_list if a.module_id == 3]
    
    avg_accuracy = sum(a.accuracy for a in attempts_list) / len(attempts_list) if attempts_list else 1.0
    
    # Subject strength analysis
    strong_areas = []
    weak_areas = []
    
    bio_accuracy = sum(a.accuracy for a in biology_attempts) / len(biology_attempts) if biology_attempts else 0.0
    phy_accuracy = sum(a.accuracy for a in physics_attempts) / len(physics_attempts) if physics_attempts else 0.0
    dsa_accuracy = sum(a.accuracy for a in dsa_attempts) / len(dsa_attempts) if dsa_attempts else 0.0
    
    if bio_accuracy >= 0.8: strong_areas.append("Biology 3D Cells")
    elif bio_accuracy > 0 and bio_accuracy < 0.6: weak_areas.append("Biology 3D Cells")
    
    if phy_accuracy >= 0.8: strong_areas.append("Newton's Laws of Motion")
    elif phy_accuracy > 0 and phy_accuracy < 0.6: weak_areas.append("Newton's Laws of Motion")
    
    if dsa_accuracy >= 0.8: strong_areas.append("Data Structures")
    elif dsa_accuracy > 0 and dsa_accuracy < 0.6: weak_areas.append("Data Structures")
    
    # Generate recommendations
    recommendations = []
    if not biology_attempts:
        recommendations.append("Begin your cell exploration with the interactive Biology 3D Animal Cell model.")
    if physics_attempts and phy_accuracy < 0.7:
        recommendations.append("Your physics score indicates room to improve on Newton's Laws. Try adjusting slider mass and forces in the simulation laboratory.")
    if dsa_attempts and dsa_accuracy < 0.7:
        recommendations.append("Review pointer and reference connections in the Data Structures Visualizer.")
    if len(recommendations) == 0:
        recommendations.append("Excellent work! Take an advanced custom generated quiz to test your mastery limits.")
        
    return {
        "completed_lessons_count": len(progress_list),
        "total_xp": current_user.xp,
        "level": current_user.level,
        "streak": current_user.streak,
        "accuracy": avg_accuracy,
        "achievements": unlocked,
        "strong_areas": strong_areas if strong_areas else ["General Sciences"],
        "weak_areas": weak_areas if weak_areas else ["No weak areas identified!"],
        "recommendations": recommendations
    }
