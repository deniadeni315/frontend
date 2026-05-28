import React, { useState, useEffect } from 'react';
import SidebarCalendar from './components/SidebarCalendar';
import ModalNotes from './components/ModalNotes';
import { User, Calendar, Check, FileText } from 'lucide-react';

export default function App() {
  const [doctorId, setDoctorId] = useState('DOC-001'); // Coincide con la partición en tu DynamoDB
  const [doctor, setDoctor] = useState({ fullName: '', professionalId: '', education: '', degree: '', schedule: '' });
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // URL Base de tu AWS Lambda para no repetir código largo
  const BASE_URL = "https://lvsz3gmdzs64cbeenc4nhnhhuu0tytim.lambda-url.us-east-1.on.aws";

  useEffect(() => {
    fetchDoctorProfile();
    fetchPatientList();
  }, [doctorId]);

  const fetchDoctorProfile = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/doctor/${doctorId}`);
      const data = await res.json();
      if (data.doctor_id) setDoctor(data);
    } catch (err) {
      console.error("Profile fetching failed:", err);
    }
  };

  const fetchPatientList = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/patients/${doctorId}`);
      const data = await res.json();
      setPatients(data);
    } catch (err) {
      console.error("Queue mapping error:", err);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${BASE_URL}/api/doctor/${doctorId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doctor)
      });
      alert("Doctor information synchronized with DynamoDB cloud cluster!");
    } catch (err) {
      alert("Profile validation connection dropped.");
    }
  };

  const confirmAppointment = async (appointmentId) => {
    try {
      const encodedAppId = encodeURIComponent(appointmentId);
      const res = await fetch(`${BASE_URL}/api/appointments/${doctorId}/${encodedAppId}/confirm`, { 
        method: 'POST' 
      });
      
      if (res.ok) {
        alert("Slot reservation flagged as Confirmed!");
        // Le damos 500ms a AWS para que impacte el cambio antes de pedir la lista nueva
        setTimeout(() => {
          fetchPatientList();
        }, 500);
      } else {
        alert("Server responded with an error during confirmation.");
      }
    } catch (err) {
      alert("Failed to confirm resource block change.");
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      <SidebarCalendar appointments={patients} />

      <main style={{ flex: 1, padding: '32px', fontFamily: 'sans-serif' }}>
        
        {/* Profile Form Block */}
        <section style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', border: '1px solid #e5e7eb', marginBottom: '32px' }}>
          <h1 style={{ color: '#1e3a8a', display: 'flex', alignItems: 'center', fontSize: '1.5rem', marginBottom: '16px', fontWeight: 'bold' }}>
            <User style={{ marginRight: '8px' }} /> Medical Practitioner Profile Setup
          </h1>
          <form onSubmit={handleProfileSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Full Name</label>
              <input type="text" style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }} value={doctor.fullName || ''} onChange={e => setDoctor({...doctor, fullName: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Professional ID / License</label>
              <input type="text" style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }} value={doctor.professionalId || ''} onChange={e => setDoctor({...doctor, professionalId: e.target.value})} required />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Education / Alma Mater</label>
              <input type="text" style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }} value={doctor.education || ''} onChange={e => setDoctor({...doctor, education: e.target.value})} />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Specialty Degree</label>
              <input type="text" style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }} value={doctor.degree || ''} onChange={e => setDoctor({...doctor, degree: e.target.value})} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Weekly Available Shifts / Schedule Config</label>
              <input type="text" style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', boxSizing: 'border-box' }} placeholder="e.g. Monday-Friday 09:00 - 17:00" value={doctor.schedule || ''} onChange={e => setDoctor({...doctor, schedule: e.target.value})} />
            </div>
            <button type="submit" style={{ gridColumn: 'span 2', backgroundColor: '#2563eb', color: '#fff', padding: '10px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', border: 'none' }}>Save Profile Parameters</button>
          </form>
        </section>

        {/* Patients Main Data Queue View */}
        <section style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '24px', border: '1px solid #e5e7eb' }}>
          <h2 style={{ color: '#1f2937', display: 'flex', alignItems: 'center', fontSize: '1.25rem', marginBottom: '16px', fontWeight: 'bold' }}>
            <Calendar style={{ marginRight: '8px' }} /> Queue Schedule Management (Live Database)
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb', fontSize: '0.875rem', color: '#4b5563' }}>
                  <th style={{ padding: '12px' }}>Patient Name / Identifier</th>
                  <th style={{ padding: '12px' }}>Cellphone Number</th>
                  <th style={{ padding: '12px' }}>Appointment Date</th>
                  <th style={{ padding: '12px' }}>Scheduled Time</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '0.875rem', color: '#1f2937' }}>
                {patients.length === 0 ? (
                  <tr><td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#9ca3af' }}>No matching allocations discovered on AWS database keys.</td></tr>
                ) : (
                  patients.map((p) => (
                    <tr key={p.appointment_id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{p.fullName}</td>
                      <td style={{ padding: '12px' }}>{p.cellphone}</td>
                      <td style={{ padding: '12px', color: '#1e3a8a', fontWeight: '600' }}>{p.date}</td>
                      <td style={{ padding: '12px', color: '#2563eb', fontWeight: '600' }}>{p.time}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ 
                          padding: '4px 8px', 
                          fontSize: '0.75rem', 
                          borderRadius: '9999px', 
                          fontWeight: 'bold', 
                          backgroundColor: p.status === 'confirmado' ? '#d1fae5' : p.status === 'reservado' ? '#fef3c7' : '#e5e7eb', 
                          color: p.status === 'confirmado' ? '#065f46' : p.status === 'reservado' ? '#92400e' : '#374151',
                          textTransform: 'uppercase'
                        }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => confirmAppointment(p.appointment_id)} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '0.8125rem' }}>
                          <Check size={14} style={{ marginRight: '4px' }}/> Confirm
                        </button>
                        <button onClick={() => setSelectedPatient(p)} style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '0.8125rem' }}>
                          <FileText size={14} style={{ marginRight: '4px' }}/> Consult
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedPatient && (
        <ModalNotes 
          patient={selectedPatient} 
          doctor={doctor} 
          onClose={() => {
            setSelectedPatient(null);
            fetchPatientList();
          }} 
        />
      )}
    </div>
  );
}