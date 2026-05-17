import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LearningTopic } from '../types';
import { collection, db, onSnapshot, addDoc, deleteDoc, doc, logout } from '../firebase';
import { motion } from 'motion/react';

interface AdminDashboardViewProps {
  onLogout: () => void;
}

const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onLogout }) => {
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [newTopic, setNewTopic] = useState({ title: '', category: '', icon: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('AdminDashboardView: Component mounted');
    const unsubscribe = onSnapshot(
      collection(db, 'topics'), 
      (snapshot) => {
        const topicsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as LearningTopic[];
        setTopics(topicsData);
        setError(null);
      },
      (err) => {
        console.error("Firestore error in AdminDashboard:", err);
        setError("Failed to load topics. You might not have permission to access the database.");
      }
    );

    return () => unsubscribe();
  }, []);

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.title || !newTopic.category || !newTopic.icon) return;
    
    setIsAdding(true);
    try {
      await addDoc(collection(db, 'topics'), newTopic);
      setNewTopic({ title: '', category: '', icon: '' });
    } catch (error) {
      console.error("Error adding topic:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteTopic = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this topic?")) return;
    try {
      await deleteDoc(doc(db, 'topics', id));
    } catch (error) {
      console.error("Error deleting topic:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800">Admin Dashboard</h1>
          <p className="text-slate-500">Welcome back, Admin! Manage your learning topics here.</p>
        </div>
        <Button onClick={onLogout} variant="secondary" className="border-slate-200">
          Logout
        </Button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-3 rounded-xl text-sm font-medium">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-emerald-50 border-emerald-100">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Total Topics</p>
          <p className="text-3xl font-black text-emerald-700">{topics.length}</p>
        </Card>
        <Card className="p-4 bg-blue-50 border-blue-100">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Active Categories</p>
          <p className="text-3xl font-black text-blue-700">{new Set(topics.map(t => t.category)).size}</p>
        </Card>
        <Card className="p-4 bg-amber-50 border-amber-100">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-widest">System Status</p>
          <p className="text-3xl font-black text-amber-700">Live</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Topic Form */}
        <Card className="lg:col-span-1 border-t-4 border-emerald-500">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Add New Topic</h2>
          <form onSubmit={handleAddTopic} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Topic Title</label>
              <input 
                type="text" 
                value={newTopic.title}
                onChange={(e) => setNewTopic({...newTopic, title: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                placeholder="e.g. Quantum Physics"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <input 
                type="text" 
                value={newTopic.category}
                onChange={(e) => setNewTopic({...newTopic, category: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                placeholder="e.g. Science"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Icon (Emoji)</label>
              <input 
                type="text" 
                value={newTopic.icon}
                onChange={(e) => setNewTopic({...newTopic, icon: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                placeholder="e.g. ⚛️"
                required
              />
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={isAdding}>
              {isAdding ? "Adding..." : "Add Topic"}
            </Button>
          </form>
        </Card>

        {/* Topics List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Current Topics ({topics.length})</h2>
            <button 
              onClick={() => window.location.reload()} 
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline"
            >
              Refresh Data
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topics.length === 0 && !error && (
              <div className="col-span-full py-12 text-center bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-medium">No topics found. Add your first one!</p>
              </div>
            )}
            {topics.map((topic) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={topic.id}
              >
                <Card className="flex items-center justify-between p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{topic.icon}</span>
                    <div>
                      <h3 className="font-bold text-slate-800">{topic.title}</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-wider">{topic.category}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete Topic"
                  >
                    🗑️
                  </button>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardView;
