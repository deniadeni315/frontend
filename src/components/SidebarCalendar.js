import React from 'react';

export default function SidebarCalendar({ appointments = [] }) {
  // 1. Get current date parameters automatically
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth(); // 0 = Jan, 1 = Feb, etc.

  // Names arrays for calendar header rendering
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // 2. Calculate dates infrastructure for the active month grid
  const firstDayOfMonth = new Date(currentYear, currentMonthIndex, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

  // Create an array for the grid cells
  const gridCells = [];

  // Add empty placeholder blank spaces for days of the week belonging to previous month row
  for (let i = 0; i < startDayOfWeek; i++) {
    gridCells.push({ type: 'empty', label: '' });
  }

  // Populate active month days
  for (let day = 1; day <= daysInMonth; day++) {
    // Format date string to match your DynamoDB string storage (YYYY-MM-DD)
    const formattedDate = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Check if this date has an active entry inside the patients array pulled from DynamoDB
    const hasAppointment = appointments.some(app => app.date === formattedDate);
    const dayAppointments = appointments.filter(app => app.date === formattedDate);
    
    // Determine color priority if appointments exist on this day
    let statusClass = 'bg-gray-50 text-gray-700 hover:bg-gray-100';
    if (hasAppointment) {
      const handlesUrgency = dayAppointments.some(app => app.status === 'reservado');
      statusClass = handlesUrgency ? 'bg-amber-500 text-white font-bold' : 'bg-emerald-500 text-white font-bold';
    }

    gridCells.push({
      type: 'day',
      label: day,
      dateString: formattedDate,
      className: statusClass
    });
  }

  // Complete the rest of the calendar grid row blocks so it shows a perfect multi-week calendar block structure
  while (gridCells.length % 7 !== 0) {
    gridCells.push({ type: 'empty', label: '' });
  }

  return (
    <div style={{ minWidth: '270px', backgroundColor: '#fff', borderRight: '1px solid #e5e7eb', padding: '16px', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
      <div>
        {/* Dynamic Month and Year Title Header */}
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '4px', color: '#1f2937' }}>
          {monthNames[currentMonthIndex]} {currentYear}
        </h2>
        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '20px' }}>Live Schedule Feed</p>
        
        {/* Legend */}
        <div style={{ marginBottom: '24px', fontSize: '0.8rem', spaceY: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ backgroundColor: '#f59e0b', borderRadius: '50%', marginRight: '8px', display: 'inline-block', width: '10px', height: '10px' }}></span> 
            Reserved (Pending Confirm)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ backgroundColor: '#10b981', borderRadius: '50%', marginRight: '8px', display: 'inline-block', width: '10px', height: '10px' }}></span> 
            Confirmed Appointments
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '50%', marginRight: '8px', display: 'inline-block', width: '10px', height: '10px' }}></span> 
            Available Shift Slots
          </div>
        </div>

        {/* Calendar Day Labels Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '8px' }}>
          {dayLabels.map((label, idx) => (
            <div key={idx} style={{ color: '#9ca3af', textTransform: 'uppercase', paddingBottom: '4px' }}>{label}</div>
          ))}
        </div>

        {/* Complete 5-6 Week Calendar Render Engine Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.85rem' }}>
          {gridCells.map((cell, index) => (
            <div 
              key={index} 
              className={cell.type === 'day' ? cell.className : ''}
              style={{ 
                padding: '10px 0', 
                borderRadius: '6px', 
                fontWeight: cell.type === 'day' ? '6px' : 'normal',
                backgroundColor: cell.type === 'empty' ? 'transparent' : undefined,
                cursor: cell.type === 'day' ? 'pointer' : 'default',
                transition: 'all 0.2s ease'
              }}
              title={cell.dateString || ''}
            >
              {cell.label}
            </div>
          ))}
        </div>
      </div>
      
      <div style={{ fontSize: '0.75rem', color: '#9ca3af', textAlign: 'center', borderTop: '1px solid #f3f4f6', paddingTop: '16px' }}>
        Automated Engine Active
      </div>
    </div>
  );
}