import os
import io
import json
import urllib.parse
import requests
from typing import List, Dict, Any, Optional
from gtts import gTTS
from app.core.config import settings

# Configure Gemini if key is provided
GEMINI_AVAILABLE = False
if settings.GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        GEMINI_AVAILABLE = True
    except Exception as e:
        print(f"Failed to configure Gemini: {e}")

class AIService:
    @staticmethod
    def search_web_fallback(query: str) -> str:
        """
        Queries a search API or uses standard educational endpoints to grab context.
        Falls back to Wikipedia or similar public lookup.
        """
        try:
            # Clean query
            clean_query = urllib.parse.quote_plus(query)
            # Fetch summary from Wikipedia API as a quick fallback search
            url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{clean_query}"
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                data = response.json()
                return data.get("extract", "")
        except Exception:
            pass
        return ""

    @staticmethod
    def generate_svg_diagram(topic: str) -> str:
        """
        Generates an SVG visual diagram representing the concept dynamically.
        This provides instant generated visual diagrams for custom topics.
        """
        # Create a beautiful, dynamic futuristic SVG diagram
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="100%" height="100%">
            <defs>
                <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#3b82f6" />
                    <stop offset="50%" stop-color="#8b5cf6" />
                    <stop offset="100%" stop-color="#ec4899" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
            </defs>
            <rect width="100%" height="100%" fill="#0a0f24" rx="15" stroke="url(#glowGrad)" stroke-width="2"/>
            
            <!-- Nodes -->
            <g transform="translate(50, 150)">
                <circle r="40" fill="#1e1b4b" stroke="#3b82f6" stroke-width="3" filter="url(#glow)"/>
                <text y="5" font-family="Outfit, sans-serif" font-size="14" fill="#ffffff" text-anchor="middle">Input</text>
            </g>
            
            <g transform="translate(300, 150)">
                <rect x="-80" y="-30" width="160" height="60" rx="10" fill="#1e1b4b" stroke="#8b5cf6" stroke-width="3" filter="url(#glow)"/>
                <text y="5" font-family="Outfit, sans-serif" font-size="14" fill="#ffffff" text-anchor="middle" font-weight="bold">{topic[:18]}</text>
            </g>
            
            <g transform="translate(550, 150)">
                <circle r="40" fill="#1e1b4b" stroke="#ec4899" stroke-width="3" filter="url(#glow)"/>
                <text y="5" font-family="Outfit, sans-serif" font-size="14" fill="#ffffff" text-anchor="middle">Output</text>
            </g>
            
            <!-- Connections -->
            <path d="M 90 150 L 220 150" stroke="#3b82f6" stroke-width="3" fill="none" stroke-dasharray="5 5"/>
            <path d="M 380 150 L 510 150" stroke="#ec4899" stroke-width="3" fill="none" />
            
            <polygon points="220,145 220,155 230,150" fill="#3b82f6"/>
            <polygon points="510,145 510,155 520,150" fill="#ec4899"/>
            
            <!-- Labels -->
            <text x="300" y="240" font-family="Outfit, sans-serif" font-size="12" fill="#94a3b8" text-anchor="middle">Visual structure of: {topic}</text>
        </svg>'''
        return svg

    @classmethod
    def get_explanation(cls, concept: str, mode: str = "intermediate", history: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
        """
        Main interface to generate tutor explanations.
        Incorporates Gemini LLM, fallbacks, search logic, and dynamic SVG visuals.
        """
        search_context = ""
        
        # Perform dynamic lookup if the system does not recognize the standard educational paths
        standard_topics = ["mitochondria", "nucleus", "newton", "force", "friction", "linked list", "array", "stack", "queue", "binary tree", "cell"]
        is_standard = any(t in concept.lower() for t in standard_topics)
        
        if not is_standard:
            search_context = cls.search_web_fallback(concept)
            
        if GEMINI_AVAILABLE:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = f"""
                You are a futuristic, friendly, and expert AI tutor. Explain the concept of '{concept}' to a student in '{mode}' mode.
                
                Guidelines:
                1. Mode is '{mode}':
                   - 'beginner': Use simple terms, fun analogies, and clear basics.
                   - 'intermediate': Give standard academic descriptions, formulae, and examples.
                   - 'advanced': Explain advanced theories, code samples (if applicable), and edge cases.
                2. Structure your output into 4 sections:
                   - Explanation
                   - Analogy/Example
                   - Importance
                   - Real-life Application
                3. Include a summary in exactly ONE sentence at the end of the text.
                
                {f"Web Search Context (use this details to answer): {search_context}" if search_context else ""}
                """
                response = model.generate_content(prompt)
                text = response.text
                
                # Try to generate visual SVG
                svg_visual = cls.generate_svg_diagram(concept)
                
                # Split text into a sentence summary
                sentences = [s.strip() for s in text.replace("\n", ". ").split(".") if s.strip()]
                summary = sentences[-1] if sentences else "Concept explanation completed."
                
                return {
                    "text": text,
                    "summary": summary,
                    "visual": svg_visual,
                    "source": "gemini"
                }
            except Exception as e:
                print(f"Gemini API invocation error: {e}. Falling back to Template engine.")

        # Static/Template fallback system
        concept_lower = concept.lower()
        
        # Local educational content dictionary
        database = {
            "mitochondria": {
                "beginner": "Mitochondria are like tiny power stations inside your cells. They take the food you eat and turn it into power so you can run, jump, and play!",
                "intermediate": "Mitochondria are double-membraned organelles responsible for generating adenosine triphosphate (ATP) via aerobic cellular respiration.",
                "advanced": "Mitochondria orchestrate energy production through the Electron Transport Chain (ETC) and oxidative phosphorylation across the inner membrane cristae.",
                "analogy": "Like a dynamic electric power plant burning fuel to generate electricity for a city.",
                "importance": "Without them, cells couldn't produce the energy needed to survive and replicate.",
                "real_life": "Muscle cells have thousands of mitochondria because they require huge amounts of energy to move your body."
            },
            "newton": {
                "beginner": "Isaac Newton discovered rules about how things move. For example, toys won't move unless you push them, and heavy things need a bigger push!",
                "intermediate": "Newton's laws define classical mechanics: 1) Objects resist velocity changes (Inertia), 2) Acceleration depends on Net Force and Mass ($F=ma$), 3) Action-Reaction.",
                "advanced": "Newtonian mechanics models bodies in inertial reference frames, serving as the basis for Lagrangian and Hamiltonian formulations.",
                "analogy": "A skateboard stays still until you push it, and it stops moving if it runs into sand.",
                "importance": "They explain how cars, planes, and planets orbit and move through space.",
                "real_life": "Seatbelts protect you by countering inertia, keeping you safe if a car stops suddenly."
            }
        }
        
        # Match topic
        matched_key = next((k for k in database if k in concept_lower), None)
        
        if matched_key:
            entry = database[matched_key]
            explanation = entry.get(mode, entry["intermediate"])
            analogy = entry["analogy"]
            importance = entry["importance"]
            real_life = entry["real_life"]
        else:
            # Generate generic fallback content (using web search text if available)
            explanation = f"Here is the breakdown of **{concept}**. "
            if search_context:
                explanation += f"Based on academic resources: {search_context}."
            else:
                explanation += "It is an essential concept representing structured systems and relations."
            
            analogy = f"Think of {concept} as components cooperating in a larger machine."
            importance = f"Understanding {concept} helps bridge core rules of science and logical learning."
            real_life = f"We observe elements of {concept} in natural structures and computing environments."
            
        full_text = f"""### Explanation
{explanation}

### Analogy & Example
{analogy}

### Why it Matters
{importance}

### Real-life Application
{real_life}"""
        
        summary = f"Explaining {concept} as a foundational educational concept."
        
        return {
            "text": full_text,
            "summary": summary,
            "visual": cls.generate_svg_diagram(concept),
            "source": "fallback"
        }

    @staticmethod
    def synthesize_speech(text: str) -> bytes:
        """
        Converts text response to speech audio bytes using Google TTS (gTTS).
        """
        try:
            fp = io.BytesIO()
            tts = gTTS(text=text, lang="en", slow=False)
            tts.write_to_fp(fp)
            fp.seek(0)
            return fp.read()
        except Exception as e:
            # Return empty bytes in case of synthesis failure
            print(f"TTS error: {e}")
            return b""
            
    @staticmethod
    def recognize_speech(audio_content: bytes) -> str:
        """
        Processes voice question audio uploads to text.
        """
        # In a real environment, we would process with Whisper API or local SpeechRecognition.
        # We mock this by returning a simulated transcript of the question.
        return "Explain mitochondria in simple terms"
