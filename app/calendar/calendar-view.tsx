// app/calendar/calendar-view.tsx
'use client';

import { useState } from 'react';
import { RequestStatus } from '@prisma/client';
import { isRequestOverdue } from '@/lib/utils';

type Request = {
  id: string;
  subject: string;
  scheduledDate: Date | null;
  status: RequestStatus;
  equipment: { name: string };
  assignedTechnician: { name: string } | null;
};

export default function CalendarView({ requests }: { requests: Request[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and total days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  // Navigation
  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1));
    setSelectedDay(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
    setSelectedDay(null);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDay(today.getDate());
  };

  // Get requests for a specific date
  const getRequestsForDate = (day: number) => {
    const date = new Date(year, month, day);
    date.setHours(0, 0, 0, 0);

    return requests.filter((req) => {
      if (!req.scheduledDate) return false;
      const reqDate = new Date(req.scheduledDate);
      reqDate.setHours(0, 0, 0, 0);
      return reqDate.getTime() === date.getTime();
    });
  };

  // Get status indicator color
  const getStatusColor = (status: RequestStatus, isOverdue: boolean) => {
    if (isOverdue) return { bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500' };
    if (status === RequestStatus.REPAIRED) return { bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' };
    if (status === RequestStatus.IN_PROGRESS) return { bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-500' };
    return { bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500' };
  };

  // Generate calendar days
  const calendarDays = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get selected date info
  const selectedDateObj = selectedDay 
    ? new Date(year, month, selectedDay)
    : null;
  selectedDateObj?.setHours(0, 0, 0, 0);
  const selectedDateRequests = selectedDay ? getRequestsForDate(selectedDay) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Main Calendar */}
      <div className="lg:col-span-3 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        {/* Calendar Header */}
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {monthNames[month]} {year}
            </h2>
            <p className="text-xs text-gray-500 mt-1">Preventive Maintenance Schedule</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={previousMonth}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Previous month"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Next month"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-px mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="py-3 text-center text-xs font-bold text-gray-700 uppercase tracking-wider border-b border-gray-200"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="bg-gray-50 min-h-[130px] rounded-lg"
                  />
                );
              }

              const dayRequests = getRequestsForDate(day);
              const dateObj = new Date(year, month, day);
              dateObj.setHours(0, 0, 0, 0);
              const isToday = dateObj.getTime() === today.getTime();
              const isSelected = selectedDay === day;
              const hasEvents = dayRequests.length > 0;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`min-h-[130px] rounded-lg p-3 cursor-pointer transition-all border-2 ${ isToday
                    ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                    : isSelected
                    ? 'border-blue-400 bg-blue-50 shadow-md'
                    : hasEvents
                    ? 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {/* Day Number */}
                  <div
                    className={`text-sm font-bold mb-2 flex items-center gap-1 ${
                      isToday
                        ? 'text-blue-700'
                        : isSelected
                        ? 'text-blue-600'
                        : hasEvents
                        ? 'text-gray-900'
                        : 'text-gray-500'
                    }`}
                  >
                    <span>{day}</span>
                    {isToday && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-200 text-blue-800">
                        Today
                      </span>
                    )}
                  </div>

                  {/* Events */}
                  <div className="space-y-1">
                    {dayRequests.length > 0 ? (
                      dayRequests.slice(0, 2).map((req) => {
                        const overdue = isRequestOverdue(req.scheduledDate, req.status);
                        const colors = getStatusColor(req.status, overdue);

                        return (
                          <div
                            key={req.id}
                            className={`text-xs rounded border ${colors.bg} ${colors.border} p-2 hover:shadow-sm transition-shadow`}
                          >
                            <div className="flex gap-2">
                              <div className={`${colors.dot} w-2 h-2 rounded-full flex-shrink-0 mt-1`} />
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-gray-900 truncate" title={req.subject}>
                                  {req.subject.length > 25 ? req.subject.substring(0, 25) + '…' : req.subject}
                                </div>
                                <div className="text-gray-600 text-xs truncate">
                                  {req.equipment.name}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-xs text-gray-400 italic">No tasks</div>
                    )}
                    {dayRequests.length > 2 && (
                      <div className="text-xs text-blue-600 font-medium">
                        +{dayRequests.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
              <span className="text-gray-700">New</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
              <span className="text-gray-700">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
              <span className="text-gray-700">Repaired</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />
              <span className="text-gray-700">Overdue</span>
            </div>
          </div>
        </div>
      </div>

      {/* Side Panel - Selected Date Info */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden sticky top-24">
          {/* Panel Header */}
          <div className="px-4 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              {selectedDay ? 'Selected Date' : 'Select a Date'}
            </h3>
          </div>

          {/* Panel Content */}
          <div className="p-4">
            {selectedDay ? (
              <>
                {/* Date Display */}
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-semibold text-gray-900">
                    {monthNames[month]} {selectedDay}, {year}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(year, month, selectedDay).toLocaleDateString('en-US', { weekday: 'long' })}
                  </p>
                </div>

                {/* Tasks for Selected Date */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                      Maintenance Tasks
                    </label>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                      {selectedDateRequests.length}
                    </span>
                  </div>

                  {selectedDateRequests.length > 0 ? (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {selectedDateRequests.map((req) => {
                        const overdue = isRequestOverdue(req.scheduledDate, req.status);
                        const colors = getStatusColor(req.status, overdue);

                        return (
                          <div
                            key={req.id}
                            className={`p-3 rounded-lg border ${colors.bg} ${colors.border} transition-all hover:shadow-md`}
                          >
                            {/* Status Dot + Subject */}
                            <div className="flex gap-2 items-start mb-2">
                              <div className={`${colors.dot} w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1`} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 line-clamp-2">
                                  {req.subject}
                                </p>
                              </div>
                            </div>

                            {/* Equipment & Technician */}
                            <div className="space-y-1 text-xs text-gray-600">
                              <div className="flex items-center gap-2">
                                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                                <span>{req.equipment.name}</span>
                              </div>
                              {req.assignedTechnician && (
                                <div className="flex items-center gap-2">
                                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  <span>{req.assignedTechnician.name}</span>
                                </div>
                              )}
                            </div>

                            {/* Status Badge */}
                            <div className="mt-2">
                              <span
                                className={`inline-flex text-xs font-medium px-2 py-1 rounded ${
                                  overdue
                                    ? 'bg-red-200 text-red-800'
                                    : req.status === RequestStatus.REPAIRED
                                    ? 'bg-green-200 text-green-800'
                                    : req.status === RequestStatus.IN_PROGRESS
                                    ? 'bg-amber-200 text-amber-800'
                                    : 'bg-blue-200 text-blue-800'
                                }`}
                              >
                                {overdue ? 'Overdue' : req.status}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-6 text-center">
                      <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-gray-500">No maintenance scheduled</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="py-8 text-center">
                <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-500">Click on a date to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}