import React from 'react';

export default function SidebarCalendar({ appointments = [] }) {
  // 1. Obtener parámetros de la fecha actual automáticamente
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth(); // 0 = Ene, 4 = May, etc.

  // Nombres en inglés para el diseño de tu panel
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  // 2. Calcular la infraestructura de días del mes activo
  const firstDayOfMonth = new Date(currentYear, currentMonthIndex, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); 
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

  const gridCells = [];

  // Agregar espacios en blanco para los días de la semana del mes anterior
  for (let i = 0; i < startDayOfWeek; i++) {
    gridCells.push({ type: 'empty', label: '' });
  }

  // Función interna para limpiar y normalizar las fechas que vienen de AWS Lambda / DynamoDB
  const normalizeDateStr = (str) => {
    if (!str) return '';
    // Si viene la fecha compuesta de tu bot (ej: "2026-01-28#09:00"), separamos solo la fecha
    const pureDate = str.includes('#') ? str.split('#')[0] : str;
    const parts = pureDate.split('-');
    if (parts.length !== 3) return pureDate.trim();
    
    // Convertimos a enteros para eliminar ceros a la izquierda accidentales (ej: "01" -> 1)
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2], 10);
    return `${y}-${m}-${d}`;
  };

  // 3. Poblar los días del mes actual
  for (let day = 1; day <= daysInMonth; day++) {
    // Generar la llave de comparación limpia para este día del ciclo (ej: "2026-5-27")
    const targetMatchKey = `${currentYear}-${currentMonthIndex + 1}-${day}`;
    
    // Filtrar todas las citas de la base de datos que caigan en este día específico
    const dayAppointments = appointments.filter(app => {
      const checkDateAttr = normalizeDateStr(app.date);
      const checkIdAttr = normalizeDateStr(app.appointment_id);
      return checkDateAttr === targetMatchKey || checkIdAttr === targetMatchKey;
    });

    const hasAppointment = dayAppointments.length > 0;
    
    // Estilo por defecto: Gris (Disponible)
    let statusStyles = {
      backgroundColor: '#f9fafb',
      color: '#4b5563',
      border: '1px solid #e5e7eb',
      fontWeight: 'normal'
    };

    if (hasAppointment) {
      // Validamos buscando en ambas variables por seguridad (status o availability_status)
      const hasPending = dayAppointments.some(app => {
        const currentStatus = String(app.status || app.availability_status || '').toLowerCase();
        return currentStatus === 'reservado' || currentStatus === 'reserved';
      });

      if (hasPending) {
        // Naranja para citas pendientes
        statusStyles = {
          backgroundColor: '#f59e0b',
          color: '#ffffff',
          fontWeight: 'bold',
          boxShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'
        };
      } else {
        // Verde si ya fueron confirmadas (estatus 'confirmado' o 'confirmed')
        statusStyles = {
          backgroundColor: '#10b981',
          color: '#ffffff',
          fontWeight: 'bold',
          boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)'
        };
      }
    }

    gridCells.push({
      type: 'day',
      label: day,
      dateString: `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      customStyles: statusStyles
    });
  }

  // Completar el bloque final de la matriz para que mantenga la estructura de semanas
  while (gridCells.length % 7 !== 0) {
    gridCells.push({ type: 'empty', label: '' });
  }

  return (
    <div style={{ minWidth: '270px', backgroundColor: '#fff', borderRight: '1px solid #e5e7eb', padding: '16px', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
      <div>
        {/* Encabezado dinámico */}
        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '4px', color: '#1f2937' }}>
          {monthNames[currentMonthIndex]} {currentYear}
        </h2>
        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '20px' }}>Live Schedule Feed</p>
        
        {/* Mapa de Referencias / Leyenda */}
        <div style={{ marginBottom: '24px', fontSize: '0.8rem' }}>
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

        {/* Iniciales de los días de la semana */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '8px' }}>
          {dayLabels.map((label, idx) => (
            <div key={idx} style={{ color: '#9ca3af', textTransform: 'uppercase', paddingBottom: '4px' }}>{label}</div>
          ))}
        </div>

        {/* Grid de Renderizado del Calendario Multi-Semana */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.85rem' }}>
          {gridCells.map((cell, index) => (
            <div 
              key={index} 
              style={{ 
                padding: '10px 0', 
                borderRadius: '6px', 
                backgroundColor: cell.type === 'empty' ? 'transparent' : cell.customStyles.backgroundColor,
                color: cell.type === 'empty' ? 'transparent' : cell.customStyles.color,
                fontWeight: cell.type === 'day' ? cell.customStyles.fontWeight : 'normal',
                border: cell.type === 'day' ? cell.customStyles.border : 'none',
                boxShadow: cell.type === 'day' ? cell.customStyles.boxShadow : 'none',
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