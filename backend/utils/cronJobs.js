const cron = require('node-cron');

const startCronJobs = () => {
  // ── Task Deadline Reminders ── runs daily at 08:00 ────────────
  cron.schedule('0 8 * * *', async () => {
    try {
      const Task = require('../models/Task');
      const Notification = require('../models/Notification');

      const now = new Date();
      const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const tasks = await Task.find({
        deadline: { $gte: now, $lte: in24h },
        status: { $ne: 'Completed' },
      }).populate('owner assignedTo');

      for (const task of tasks) {
        const recipients = new Set();
        if (task.owner) recipients.add(task.owner._id.toString());
        task.assignedTo.forEach((u) => recipients.add(u._id.toString()));

        for (const recipientId of recipients) {
          await Notification.create({
            recipient: recipientId,
            type: 'task_reminder',
            message: `Reminder: Task "${task.title}" is due in less than 24 hours`,
            link: `/tasks`,
          });
        }
      }

      console.log(`[CRON] Task reminders sent for ${tasks.length} tasks`);
    } catch (err) {
      console.error('[CRON] Error sending task reminders:', err);
    }
  });
};

module.exports = { startCronJobs };
