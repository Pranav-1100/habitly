const db = require('../config/database');

class TemplateModel {
  static async getAll() {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM habit_templates ORDER BY is_system DESC, created_at DESC',
        [],
        (err, templates) => {
          if (err) reject(err);
          resolve(templates || []);
        }
      );
    });
  }

  static async getById(id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM habit_templates WHERE id = ?',
        [id],
        (err, template) => {
          if (err) reject(err);
          resolve(template);
        }
      );
    });
  }

  static async create(templateData) {
    const { name, description, frequency, category, icon, is_system, created_by } = templateData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO habit_templates (name, description, frequency, category, icon, is_system, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, description, frequency, category, icon, is_system || 0, created_by || null],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...templateData });
        }
      );
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM habit_templates WHERE id = ? AND is_system = 0',
        [id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async seedSystemTemplates() {
    const systemTemplates = [
      { name: 'Morning Exercise', description: 'Get your body moving first thing in the morning', frequency: 'daily', category: 'Health', icon: '🏃' },
      { name: 'Meditation', description: 'Practice mindfulness and reduce stress', frequency: 'daily', category: 'Wellness', icon: '🧘' },
      { name: 'Read for 30 minutes', description: 'Expand your knowledge through reading', frequency: 'daily', category: 'Personal Development', icon: '📚' },
      { name: 'Drink 8 glasses of water', description: 'Stay hydrated throughout the day', frequency: 'daily', category: 'Health', icon: '💧' },
      { name: 'Journal', description: 'Reflect on your day and thoughts', frequency: 'daily', category: 'Wellness', icon: '📝' },
      { name: 'Learn a new language', description: 'Practice language learning', frequency: 'daily', category: 'Personal Development', icon: '🗣️' },
      { name: 'Weekly Planning', description: 'Review and plan your week ahead', frequency: 'weekly', category: 'Productivity', icon: '📅' },
      { name: 'Strength Training', description: 'Build muscle and strength', frequency: 'weekly', category: 'Fitness', icon: '💪' },
      { name: 'Call a friend/family', description: 'Stay connected with loved ones', frequency: 'weekly', category: 'Social', icon: '📞' },
      { name: 'Meal Prep', description: 'Prepare healthy meals for the week', frequency: 'weekly', category: 'Health', icon: '🥗' }
    ];

    for (const template of systemTemplates) {
      try {
        await this.create({ ...template, is_system: 1, created_by: null });
      } catch (error) {
        // Ignore if template already exists
      }
    }
  }
}

module.exports = TemplateModel;
