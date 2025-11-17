const HabitModel = require('../models/Habit');
const TaskModel = require('../models/Task');
const RewardModel = require('../models/Reward');
const JournalModel = require('../models/Journal');
const TimeLogModel = require('../models/TimeLog');

class ExportService {
  // Export all user data to JSON
  static async exportToJSON(userId) {
    try {
      const [habits, tasks, rewards, journal, timeLogs] = await Promise.all([
        HabitModel.findAll(userId),
        TaskModel.findAll(userId, {}),
        RewardModel.findByUser(userId),
        JournalModel.findRecent(userId, 365), // Last year
        TimeLogModel.getStats(userId, 365)
      ]);

      const exportData = {
        export_date: new Date().toISOString(),
        user_id: userId,
        habits: habits || [],
        tasks: tasks || [],
        rewards: rewards || [],
        journal_entries: journal || [],
        time_logs: timeLogs || [],
        summary: {
          total_habits: habits?.length || 0,
          total_tasks: tasks?.length || 0,
          total_points: await RewardModel.getTotalPoints(userId),
          total_badges: (await RewardModel.getBadges(userId))?.length || 0
        }
      };

      return {
        data: exportData,
        filename: `habitly_export_${userId}_${Date.now()}.json`,
        mimeType: 'application/json'
      };
    } catch (error) {
      throw new Error(`Failed to export JSON: ${error.message}`);
    }
  }

  // Export to CSV format
  static async exportToCSV(userId, dataType = 'habits') {
    try {
      let data;
      let headers;
      let filename;

      switch (dataType) {
        case 'habits':
          data = await HabitModel.findAll(userId);
          headers = ['ID', 'Title', 'Description', 'Frequency', 'Streak', 'Created At'];
          filename = `habits_export_${Date.now()}.csv`;
          break;

        case 'tasks':
          data = await TaskModel.findAll(userId, {});
          headers = ['ID', 'Title', 'Description', 'Priority', 'Due Date', 'Completed', 'Created At'];
          filename = `tasks_export_${Date.now()}.csv`;
          break;

        case 'rewards':
          data = await RewardModel.findByUser(userId);
          headers = ['ID', 'Badge', 'Points', 'Earned At'];
          filename = `rewards_export_${Date.now()}.csv`;
          break;

        case 'journal':
          data = await JournalModel.findRecent(userId, 365);
          headers = ['ID', 'Date', 'Mood', 'Content', 'Created At'];
          filename = `journal_export_${Date.now()}.csv`;
          break;

        default:
          throw new Error('Invalid data type for CSV export');
      }

      const csvContent = this.convertToCSV(data, headers, dataType);

      return {
        data: csvContent,
        filename,
        mimeType: 'text/csv'
      };
    } catch (error) {
      throw new Error(`Failed to export CSV: ${error.message}`);
    }
  }

  // Convert data to CSV format
  static convertToCSV(data, headers, dataType) {
    if (!data || data.length === 0) {
      return headers.join(',') + '\n';
    }

    let csv = headers.join(',') + '\n';

    data.forEach(row => {
      let values = [];

      switch (dataType) {
        case 'habits':
          values = [
            row.id,
            this.escapeCSV(row.title),
            this.escapeCSV(row.description),
            row.frequency,
            row.streak,
            row.created_at
          ];
          break;

        case 'tasks':
          values = [
            row.id,
            this.escapeCSV(row.title),
            this.escapeCSV(row.description),
            row.priority,
            row.due_date || '',
            row.completed ? 'Yes' : 'No',
            row.created_at
          ];
          break;

        case 'rewards':
          values = [
            row.id,
            this.escapeCSV(row.badge),
            row.points,
            row.earned_at
          ];
          break;

        case 'journal':
          values = [
            row.id,
            row.date,
            row.mood || '',
            this.escapeCSV(row.content),
            row.created_at
          ];
          break;
      }

      csv += values.join(',') + '\n';
    });

    return csv;
  }

  // Escape CSV special characters
  static escapeCSV(value) {
    if (value === null || value === undefined) return '';

    const stringValue = String(value);

    // If contains comma, quote, or newline, wrap in quotes and escape quotes
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }

    return stringValue;
  }

  // Get export history
  static async getExportHistory(userId) {
    // In a real app, you'd track exports in a database
    // For now, return example data
    return {
      available_formats: ['json', 'csv'],
      available_data_types: ['habits', 'tasks', 'rewards', 'journal', 'all'],
      last_export: null // Would track this in production
    };
  }
}

module.exports = ExportService;
