require('dotenv').config();
const app = require('./config/app');
const CalendarSyncService = require('./services/calendar/calendar-sync.service');
const TemplateModel = require('./models/Template');

const PORT = process.env.PORT || 3000;

// Initialize services
CalendarSyncService.initializeAutoSync();

// Seed system templates
TemplateModel.seedSystemTemplates()
  .then(() => console.log('System templates initialized'))
  .catch(err => console.error('Error seeding templates:', err));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`NEW FEATURES ENABLED:`);
  console.log(`- Habit Templates & Categories`);
  console.log(`- Tags & Subtasks`);
  console.log(`- Notes & Journal`);
  console.log(`- Time Tracking`);
  console.log(`- Streak Freezes`);
  console.log(`- Custom Rewards`);
  console.log(`- Data Export (JSON/CSV)`);
});
