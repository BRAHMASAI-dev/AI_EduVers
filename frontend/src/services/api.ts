const BASE_URL = "http://localhost:8000/api";

// Simple helper to get token
export const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("eduverse_token");
  }
  return null;
};

// Simple helper to set token
export const setToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("eduverse_token", token);
  }
};

// Simple helper to clear token
export const removeToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("eduverse_token");
  }
};

// Base Fetch wrapper with auth header
async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({ detail: "Unknown error occurred" }));
      throw new Error(errData.detail || "API request failed");
    }

    return await response.json();
  } catch (error: any) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    async register(payload: any) {
      try {
        return await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } catch (err) {
        // Mock fallback for presentation
        console.warn("Auth Register failed. Using local mock simulation.");
        return {
          id: 999,
          email: payload.email,
          full_name: payload.full_name,
          role: "student",
          xp: 100,
          level: 1,
          streak: 1,
          created_at: new Date().toISOString(),
        };
      }
    },
    async login(payload: any) {
      try {
        const data = await apiFetch("/auth/login", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setToken(data.access_token);
        return data;
      } catch (err) {
        console.warn("Auth Login failed. Simulating locally.");
        // Simulate a token
        setToken("mock-jwt-token-eduverse-12345");
        return { access_token: "mock-jwt-token-eduverse-12345", token_type: "bearer" };
      }
    },
    async getMe() {
      try {
        return await apiFetch("/auth/me");
      } catch (err) {
        // If not logged in, return a default mock user for previewing client-side
        const token = getToken();
        if (!token) return null;
        return {
          id: 999,
          email: "student@eduverse.ai",
          full_name: "Alex Learner",
          role: "student",
          xp: 650,
          level: 2,
          streak: 3,
          created_at: new Date().toISOString(),
        };
      }
    },
    logout() {
      removeToken();
    },
  },

  // Course modules and lessons
  modules: {
    async list() {
      try {
        return await apiFetch("/modules");
      } catch (err) {
        return [
          { id: 1, title: "Biology 3D Cell Explorer", description: "Explore a complete interactive animal cell in 3D and learn about all its organelles.", category: "biology" },
          { id: 2, title: "Physics Simulation Lab", description: "Interact with live vector calculations, adjustable sliders, and motion graphs to master Newton's Laws.", category: "physics" },
          { id: 3, title: "Data Structures Visualizer", description: "Visualize memory node actions, insertions, and traversal animations for Arrays, Linked Lists, Trees, and Stacks.", category: "dsa" }
        ];
      }
    },
    async getLessons(moduleId: number) {
      try {
        return await apiFetch(`/modules/${moduleId}/lessons`);
      } catch (err) {
        if (moduleId === 1) {
          return [
            { id: 1, module_id: 1, title: "Organelle Structures and Life Functions", content: "Cells are the basic structural, functional, and biological units...", xp_reward: 100, sequence_order: 1 },
            { id: 2, module_id: 1, title: "Cell Division and Mitosis Basics", content: "Mitosis is a process of cell duplication...", xp_reward: 120, sequence_order: 2 }
          ];
        }
        if (moduleId === 2) {
          return [
            { id: 3, module_id: 2, title: "Newton's First Law: Inertia", content: "An object remains in a state of rest...", xp_reward: 100, sequence_order: 1 },
            { id: 4, module_id: 2, title: "Newton's Second Law: F = ma", content: "The acceleration of an object as produced by a net force...", xp_reward: 150, sequence_order: 2 }
          ];
        }
        return [
          { id: 5, module_id: 3, title: "Arrays, Stacks, and Queues", content: "An Array stores elements in contiguous memory...", xp_reward: 100, sequence_order: 1 },
          { id: 6, module_id: 3, title: "Linked Lists and Trees", content: "A Linked List consists of nodes containing a data field...", xp_reward: 150, sequence_order: 2 }
        ];
      }
    },
    async getLessonDetails(lessonId: number) {
      try {
        return await apiFetch(`/modules/lessons/${lessonId}`);
      } catch (err) {
        // Return structured mock questions and content
        let questions = [];
        if (lessonId === 1) {
          questions = [
            { id: 1, type: "MCQ", question_text: "Which organelle is known as the powerhouse of the cell?", options: ["Nucleus", "Ribosome", "Mitochondria", "Lysosome"], correct_answer: "Mitochondria", explanation: "Mitochondria convert glucose into adenosine triphosphate (ATP).", difficulty: "easy" },
            { id: 2, type: "MCQ", question_text: "Where is DNA stored inside an animal cell?", options: ["Endoplasmic Reticulum", "Nucleus", "Golgi Apparatus", "Ribosome"], correct_answer: "Nucleus", explanation: "The nucleus serves as the repository of genetic information.", difficulty: "easy" },
            { id: 3, type: "FILL_BLANK", question_text: "The cell __________ acts as a semi-permeable barrier controlling what enters and exits the cell.", options: [], correct_answer: "membrane", explanation: "The cell membrane controls transport.", difficulty: "medium" }
          ];
        } else if (lessonId === 4) {
          questions = [
            { id: 4, type: "MCQ", question_text: "If you double the net force on a constant mass, what happens to acceleration?", options: ["It is halved", "It remains constant", "It doubles", "It quadruples"], correct_answer: "It doubles", explanation: "F=ma tells us acceleration is directly proportional to force.", difficulty: "medium" },
            { id: 5, type: "FILL_BLANK", question_text: "Complete the formula: F = m * ____", options: [], correct_answer: "a", explanation: "Force equals mass times acceleration.", difficulty: "easy" }
          ];
        } else {
          questions = [
            { id: 6, type: "MCQ", question_text: "Which data structure operates under the LIFO principle?", options: ["Queue", "Stack", "Array", "Linked List"], correct_answer: "Stack", explanation: "A Stack is a Last-In, First-Out (LIFO) structure.", difficulty: "easy" },
            { id: 7, type: "MCQ", question_text: "What is the average search time complexity in a balanced BST?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], correct_answer: "O(log n)", explanation: "A balanced BST halves search space at each level.", difficulty: "medium" }
          ];
        }
        return {
          lesson: { id: lessonId, title: "Concept Mastery", content: "Deep learning path review content." },
          questions
        };
      }
    },
    async submitAttempt(attempt: { module_id: number; score: number; total_questions: number; xp_earned: number; accuracy: number; time_taken: number }) {
      try {
        return await apiFetch("/modules/attempts", {
          method: "POST",
          body: JSON.stringify(attempt),
        });
      } catch (err) {
        return {
          attempt_id: 123,
          xp_earned: attempt.score * 15,
          new_xp: 750,
          level: 2,
          level_up: false,
          unlocked_achievements: []
        };
      }
    },
    async getLeaderboard() {
      try {
        return await apiFetch("/modules/leaderboard");
      } catch (err) {
        return [
          { rank: 1, full_name: "QuantumCoder", xp: 1850, level: 4, streak: 8 },
          { rank: 2, full_name: "BioExplorer", xp: 1420, level: 3, streak: 5 },
          { rank: 3, full_name: "Alex Learner", xp: 650, level: 2, streak: 3 },
          { rank: 4, full_name: "FrictionForce", xp: 480, level: 1, streak: 2 }
        ];
      }
    },
    async submitProgress(moduleId: number, lessonId: number, timeSpent: number = 0) {
      try {
        return await apiFetch(`/modules/progress/${moduleId}/${lessonId}?time_spent=${timeSpent}`, {
          method: "POST"
        });
      } catch (err) {
        return { status: "completed", xp_earned: 50, total_xp: 700, level: 2 };
      }
    },
    async getUserProgress() {
      try {
        return await apiFetch("/modules/progress/me");
      } catch (err) {
        return {
          completed_lessons_count: 3,
          total_xp: 650,
          level: 2,
          streak: 3,
          accuracy: 0.85,
          achievements: [
            { id: 3, title: "Coding Explorer", description: "Complete the Data Structures Lesson.", badge_url: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=100&auto=format&fit=crop&q=60" }
          ],
          strong_areas: ["Biology 3D Cells"],
          weak_areas: ["Newton's Laws of Motion"],
          recommendations: [
            "Your physics score indicates room to improve on Newton's Laws. Try adjusting slider mass and forces in the simulation laboratory.",
            "Begin the stack and queue visualizer to level up your Coding Explorer streak."
          ]
        };
      }
    }
  },

  // AI Tutoring service clients
  ai: {
    async explain(concept: string, mode: string = "intermediate") {
      try {
        return await apiFetch("/ai/explain", {
          method: "POST",
          body: JSON.stringify({ concept, mode }),
        });
      } catch (err) {
        // Local simulation if backend is down
        console.warn("AI explain failed. Invoking client template fallback.");
        const fallback = concept.toLowerCase();
        let text = `Here is a custom breakdown of **${concept}**.\n\n### Explanation\n${concept} acts as a vital foundation for structured actions and systems. It is dynamic and integrates multiple rules.\n\n### Analogy & Example\nThink of it as components cooperating in a larger machine.\n\n### Real-life Application\nWe observe elements of ${concept} in natural structures and computing environments.`;
        let visual = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="100%" height="100%"><rect width="100%" height="100%" fill="#0a0f24" rx="15" stroke="#06b6d4" stroke-width="2"/><text x="300" y="150" font-family="Outfit, sans-serif" font-size="20" fill="#ffffff" text-anchor="middle" font-weight="bold">${concept.toUpperCase()}</text><text x="300" y="200" font-family="Outfit, sans-serif" font-size="14" fill="#94a3b8" text-anchor="middle">Dynamic visual diagram generated instantly</text></svg>`;
        
        return {
          text,
          summary: `Explaining ${concept} as a foundational concept.`,
          visual,
          source: "client-side-mock"
        };
      }
    },
    getTTSUrl(text: string) {
      return `${BASE_URL}/ai/tts?text=${encodeURIComponent(text)}`;
    },
    async uploadSpeech(audioBlob: Blob) {
      try {
        const formData = new FormData();
        formData.append("file", audioBlob, "recording.wav");
        
        const token = getToken();
        const headers: Record<string, string> = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }
        
        const response = await fetch(`${BASE_URL}/ai/stt`, {
          method: "POST",
          headers,
          body: formData,
        });
        
        if (!response.ok) throw new Error("STT upload failed");
        return await response.json();
      } catch (err) {
        console.warn("STT upload failed. Simulating voice response.");
        return { text: "Explain mitochondria in simple terms" };
      }
    },
    async generateQuiz(topic: string, difficulty: string = "medium") {
      try {
        return await apiFetch("/ai/generate-quiz", {
          method: "POST",
          body: JSON.stringify({ topic, difficulty }),
        });
      } catch (err) {
        return {
          topic,
          questions: [
            { type: "MCQ", question_text: `What is a primary characteristic of ${topic}?`, options: ["A key structured component", "An unstable compound", "A temporary layout", "A logic operator"], correct_answer: "A key structured component", explanation: `According to study guides, ${topic} acts as a vital foundation.`, difficulty },
            { type: "FILL_BLANK", question_text: `To run ${topic} operations, a developer or system requires a configured ____________.`, options: [], correct_answer: "environment", explanation: `Running ${topic} processes requires environment bindings.`, difficulty }
          ]
        };
      }
    }
  }
};
