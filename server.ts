
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for JSON parsing
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "NeuroLearn Backend is running!" });
  });

  // Fetch all topics
  app.get("/api/topics", (req, res) => {
    // In a real app, this would come from a database
    const topics = [
      { id: 't1', title: 'How Planes Fly', category: 'Science & Space', icon: '✈️' },
      { id: 't5', title: 'The Solar System', category: 'Science & Space', icon: '🪐' },
      { id: 't7', title: 'Black Holes', category: 'Science & Space', icon: '🕳️' },
      { id: 't8', title: 'Water Cycle', category: 'Science & Space', icon: '💧' },
      { id: 't23', title: 'Microscopic World', category: 'Science & Space', icon: '🔬' },
      { id: 't2', title: 'Making Friends', category: 'Life Skills', icon: '🤝' },
      { id: 't4', title: 'Cooking Basics', category: 'Life Skills', icon: '🍳' },
      { id: 't9', title: 'Reading Emotions', category: 'Life Skills', icon: '🎭' },
      { id: 't10', title: 'Time Management', category: 'Life Skills', icon: '⏰' },
      { id: 't24', title: 'Public Speaking', category: 'Life Skills', icon: '🗣️' },
      { id: 't3', title: 'Intro to Coding', category: 'Future Tech', icon: '💻' },
      { id: 't11', title: 'Artificial Intelligence', category: 'Future Tech', icon: '🤖' },
      { id: 't12', title: 'How the Internet Works', category: 'Future Tech', icon: '🌐' },
      { id: 't25', title: 'Virtual Reality', category: 'Future Tech', icon: '🥽' },
      { id: 't13', title: 'Color Theory', category: 'Creative Arts', icon: '🎨' },
      { id: 't14', title: 'Making Music', category: 'Creative Arts', icon: '🎵' },
      { id: 't15', title: 'Digital Photography', category: 'Creative Arts', icon: '📸' },
      { id: 't26', title: 'Animation Basics', category: 'Creative Arts', icon: '🎞️' },
      { id: 't16', title: 'Ancient Egypt', category: 'History & Culture', icon: '🏺' },
      { id: 't17', title: 'The Dinosaurs', category: 'History & Culture', icon: '🦖' },
      { id: 't18', title: 'World Festivals', category: 'History & Culture', icon: '🏮' },
      { id: 't27', title: 'The Silk Road', category: 'History & Culture', icon: '🐪' },
      { id: 't19', title: 'Deep Breathing', category: 'Mind & Wellbeing', icon: '🌬️' },
      { id: 't20', title: 'Growth Mindset', category: 'Mind & Wellbeing', icon: '🌱' },
      { id: 't21', title: 'Understanding Stress', category: 'Mind & Wellbeing', icon: '🧠' },
      { id: 't28', title: 'Sleep Hygiene', category: 'Mind & Wellbeing', icon: '💤' },
      { id: 't6', title: 'Budgeting 101', category: 'Finance', icon: '💰' },
      { id: 't22', title: 'Saving Money', category: 'Finance', icon: '🐷' },
      { id: 't29', title: 'Crypto for Beginners', category: 'Finance', icon: '🪙' },
      { id: 't30', title: 'Ocean Life', category: 'Nature & Environment', icon: '🐋' },
      { id: 't31', title: 'Rainforest Secrets', category: 'Nature & Environment', icon: '🌴' },
      { id: 't32', title: 'Recycling Power', category: 'Nature & Environment', icon: '♻️' },
      { id: 't33', title: 'Climate Change', category: 'Nature & Environment', icon: '🌍' },
      { id: 't34', title: 'Body Language', category: 'Communication', icon: '💁' },
      { id: 't35', title: 'Active Listening', category: 'Communication', icon: '👂' },
      { id: 't36', title: 'Writing Letters', category: 'Communication', icon: '✉️' },
      { id: 't37', title: 'Digital Etiquette', category: 'Communication', icon: '📱' },
    ];
    res.json(topics);
  });

  // Fetch user profile
  app.get("/api/user/:id", (req, res) => {
    const { id } = req.params;
    res.json({
      id,
      name: 'Alex Rivera',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
      streak: 5,
      points: 1250,
      level: 12,
      preferences: {
        ageGroup: 'CHILD',
        language: 'ENGLISH',
        timerEnabled: true,
        dyslexiaFont: false,
        fontSize: 18,
        highContrast: false
      }
    });
  });

  // Example API for user progress (mocking persistence)
  app.post("/api/progress", (req, res) => {
    const { userId, completedTopicId } = req.body;
    console.log(`Progress updated for user ${userId}: completed ${completedTopicId}`);
    res.json({ success: true, message: "Progress saved successfully" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
