from sqlmodel import SQLModel, create_engine, Session, select
from app.core.config import settings
from app.models import Module, Lesson, QuizQuestion, Achievement
import os

# Create engine
# ConnectArgs needed only for SQLite
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)

def get_session():
    with Session(engine) as session:
        yield session

def init_db():
    SQLModel.metadata.create_all(engine)
    
    with Session(engine) as session:
        # Seed Modules
        modules = [
            Module(id=1, title="Biology 3D Cell Explorer", description="Explore a complete interactive animal cell in 3D and learn about all its organelles.", category="biology"),
            Module(id=2, title="Physics Simulation Lab", description="Interact with live vector calculations, adjustable sliders, and motion graphs to master Newton's Laws.", category="physics"),
            Module(id=3, title="Data Structures Visualizer", description="Visualize memory node actions, insertions, and traversal animations for Arrays, Linked Lists, Trees, and Stacks.", category="dsa")
        ]
        
        for m in modules:
            existing = session.exec(select(Module).where(Module.id == m.id)).first()
            if not existing:
                session.add(m)
        session.commit()

        # Seed Lessons
        lessons = [
            # Biology Lessons
            Lesson(id=1, module_id=1, title="Organelle Structures and Life Functions", content="Cells are the basic structural, functional, and biological units of all known living organisms. In this lesson, we explore animal cell organelles: Nucleus, Ribosome, Mitochondria, Golgi Apparatus, Lysosomes, and the Endoplasmic Reticulum.", xp_reward=100, sequence_order=1),
            Lesson(id=2, module_id=1, title="Cell Division and Mitosis Basics", content="Mitosis is a process of cell duplication, or reproduction, during which one cell gives rise to two genetically identical daughter cells.", xp_reward=120, sequence_order=2),
            
            # Physics Lessons
            Lesson(id=3, module_id=2, title="Newton's First Law: Inertia", content="An object remains in a state of rest or of uniform motion in a straight line unless compelled to change that state by forces applied upon it.", xp_reward=100, sequence_order=1),
            Lesson(id=4, module_id=2, title="Newton's Second Law: F = ma", content="The acceleration of an object as produced by a net force is directly proportional to the magnitude of the net force, in the same direction, and inversely proportional to the mass of the object.", xp_reward=150, sequence_order=2),
            
            # DSA Lessons
            Lesson(id=5, module_id=3, title="Arrays, Stacks, and Queues", content="An Array stores elements in contiguous memory. Stacks operate under LIFO (Last In First Out), and Queues operate under FIFO (First In First Out).", xp_reward=100, sequence_order=1),
            Lesson(id=6, module_id=3, title="Linked Lists and Trees", content="A Linked List consists of nodes containing a data field and a reference link. A Binary Tree consists of nodes branching into at most two children.", xp_reward=150, sequence_order=2)
        ]
        
        for l in lessons:
            existing = session.exec(select(Lesson).where(Lesson.id == l.id)).first()
            if not existing:
                session.add(l)
        session.commit()

        # Seed Quiz Questions
        questions = [
            # Biology Questions
            QuizQuestion(id=1, lesson_id=1, type="MCQ", question_text="Which organelle is known as the powerhouse of the cell?", options=["Nucleus", "Ribosome", "Mitochondria", "Lysosome"], correct_answer="Mitochondria", explanation="Mitochondria convert glucose into adenosine triphosphate (ATP), the primary energy currency of the cell.", difficulty="easy"),
            QuizQuestion(id=2, lesson_id=1, type="MCQ", question_text="Where is the DNA primarily stored inside an animal cell?", options=["Endoplasmic Reticulum", "Nucleus", "Golgi Apparatus", "Ribosome"], correct_answer="Nucleus", explanation="The nucleus serves as the repository of genetic information, housing the cell's chromosomes.", difficulty="easy"),
            QuizQuestion(id=3, lesson_id=1, type="FILL_BLANK", question_text="The cell __________ acts as a semi-permeable barrier controlling what enters and exits the cell.", options=[], correct_answer="membrane", explanation="The cell membrane controls the transport of materials entering and exiting the cell.", difficulty="medium"),
            
            # Physics Questions
            QuizQuestion(id=4, lesson_id=4, type="MCQ", question_text="If you double the net force acting on an object of constant mass, what happens to its acceleration?", options=["It is halved", "It remains constant", "It doubles", "It quadruples"], correct_answer="It doubles", explanation="According to F=ma, acceleration is directly proportional to net force. Doubling force doubles acceleration.", difficulty="medium"),
            QuizQuestion(id=5, lesson_id=4, type="FILL_BLANK", question_text="Complete the formula: F = m * ____", options=[], correct_answer="a", explanation="Newton's Second Law of Motion states that force (F) equals mass (m) times acceleration (a).", difficulty="easy"),
            
            # DSA Questions
            QuizQuestion(id=6, lesson_id=5, type="MCQ", question_text="Which data structure operates under the Last-In, First-Out (LIFO) principle?", options=["Queue", "Stack", "Array", "Linked List"], correct_answer="Stack", explanation="A Stack is a LIFO structure, meaning the last element added is the first one removed.", difficulty="easy"),
            QuizQuestion(id=7, lesson_id=6, type="MCQ", question_text="What is the average search time complexity in a balanced Binary Search Tree (BST)?", options=["O(1)", "O(log n)", "O(n)", "O(n log n)"], correct_answer="O(log n)", explanation="A balanced BST halves the search space at each level, leading to logarithmic search complexity O(log n).", difficulty="medium")
        ]
        
        for q in questions:
            existing = session.exec(select(QuizQuestion).where(QuizQuestion.id == q.id)).first()
            if not existing:
                session.add(q)
        session.commit()

        # Seed Achievements
        achievements = [
            Achievement(id=1, title="Cell Master", description="Answer all biology quiz questions correctly.", badge_url="https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=100&auto=format&fit=crop&q=60", criteria_type="quiz_count", criteria_value=1),
            Achievement(id=2, title="Physics Genius", description="Score a 100% on the Newton's Laws Quiz.", badge_url="https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=100&auto=format&fit=crop&q=60", criteria_type="xp", criteria_value=150),
            Achievement(id=3, title="Coding Explorer", description="Complete the Data Structures Lesson.", badge_url="https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=100&auto=format&fit=crop&q=60", criteria_type="streak", criteria_value=1),
            Achievement(id=4, title="Leaderboard Rookie", description="Earn more than 500 total XP.", badge_url="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=100&auto=format&fit=crop&q=60", criteria_type="xp", criteria_value=500)
        ]
        
        for a in achievements:
            existing = session.exec(select(Achievement).where(Achievement.id == a.id)).first()
            if not existing:
                session.add(a)
        session.commit()
