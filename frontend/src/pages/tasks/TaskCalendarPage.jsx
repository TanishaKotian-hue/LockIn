import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, List, Clock, ArrowLeft } from 'lucide-react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { getCalendarTasks } from '../../api/tasks';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Spinner } from '../../components/ui/Spinner';

const localizer = momentLocalizer(moment);

export function TaskCalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const res = await getCalendarTasks();
        const raw = res.data?.tasks || res.data || [];

        // Format for calendar events
        const formatted = raw
          .filter((t) => t.deadline || t.start)
          .map((t) => {
            const date = new Date(t.deadline || t.start);
            return {
              id: t._id || t.id,
              title: t.title,
              start: date,
              end: date,
              allDay: true,
              resource: t,
            };
          });

        setTasks(formatted);
      } catch (err) {
        console.error('Failed to load calendar tasks', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const eventStyleGetter = (event) => {
    const priority = event.resource?.priority?.toLowerCase();
    let bg = 'rgba(195, 177, 255, 0.8)';
    let color = '#1A1B26';

    if (priority === 'high') {
      bg = '#FF9EAA';
    } else if (priority === 'medium') {
      bg = '#F7D08A';
    } else if (priority === 'low') {
      bg = '#9EE6CF';
    }

    return {
      style: {
        backgroundColor: bg,
        color: color,
        borderRadius: '8px',
        fontWeight: '600',
        fontSize: '11px',
        border: 'none',
        padding: '2px 6px',
      },
    };
  };

  if (loading) {
    return <Spinner fullScreen label="Loading study calendar..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">Task Calendar</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Visualize your upcoming exams, study deadlines, and group deliverables.
          </p>
        </div>

        <Link to="/tasks">
          <Button variant="secondary">
            <List className="h-4 w-4 mr-1.5" />
            List View
          </Button>
        </Link>
      </div>

      {/* Calendar Card */}
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6 shadow-sm overflow-hidden">
        <div className="h-[650px] text-text">
          <Calendar
            localizer={localizer}
            events={tasks}
            startAccessor="start"
            endAccessor="end"
            eventPropGetter={eventStyleGetter}
            onSelectEvent={(event) => setSelectedTask(event.resource)}
            views={['month', 'week', 'agenda']}
            defaultView="month"
          />
        </div>
      </div>

      {/* Task Details Popover Modal */}
      {selectedTask && (
        <Modal
          isOpen={Boolean(selectedTask)}
          onClose={() => setSelectedTask(null)}
          title="Task Details"
        >
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold font-display text-text">
                {selectedTask.title}
              </h2>
              {selectedTask.description && (
                <p className="text-xs text-text-muted mt-1 leading-relaxed">
                  {selectedTask.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border">
              <PriorityBadge priority={selectedTask.priority} />
              <StatusBadge status={selectedTask.status} />
              {selectedTask.deadline && (
                <span className="text-xs text-text-muted flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Due: {new Date(selectedTask.deadline).toLocaleDateString()}
                </span>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="primary" size="sm" onClick={() => setSelectedTask(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default TaskCalendarPage;
