import React, { useState } from 'react';

export default function ModalNotes({ patient, doctor, onClose }) {
  const [notes, setNotes] = useState('');
  const [includePrescription, setIncludePrescription] = useState(false);
  const [prescriptionText, setPrescriptionText] = useState('');

  const handleSaveAndClose = async () => {
    try {
      // 1. Save data to DynamoDB via backend server endpoints
      // Change line 10 to match this:
      // Replace your old await fetch route string block with this line:
        await fetch(`https://lvsz3gmdzs64cbeenc4nhnhhuu0tytim.lambda-url.us-east-1.on.aws/api/appointments/${patient.doctor_id}/${encodeURIComponent(patient.appointment_id)}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, prescription: includePrescription ? prescriptionText : null })
      });

      // 2. Trigger automated PDF download if prescription is checked
      if (includePrescription && prescriptionText) {
        const response = await fetch('https://lvsz3gmdzs64cbeenc4nhnhhuu0tytim.lambda-url.us-east-1.on.aws/api/generate-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ doctor, patient, prescriptionText })
        });
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Prescription_${patient.fullName}.pdf`;
        a.click();
      }

      // 3. Prompt for calendar scheduling follow-up action
      const makeNew = window.confirm("Consultation records saved! Would you like to schedule a follow-up appointment in the calendar for this patient?");
      if (makeNew) {
         alert("Opening WhatsApp configuration engine for scheduling variables...");
      }
      onClose();
    } catch (err) {
      alert("Error synchronizing clinical data to the cloud service backend.");
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 50 }}>
      <div style={{ backgroundColor: '#fff', borderRadius: '8px', maxWidth: '500px', width: '100%', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', mb: '16px', color: '#1f2937', marginBottom: '16px' }}>Consultation: {patient.fullName}</h3>
        
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '4px', color: '#374151' }}>Clinical Notes / Diagnosis</label>
        <textarea 
          style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', marginBottom: '16px', height: '80px', boxSizing: 'border-box' }} 
          value={notes} 
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter health history and check-up metrics here..."
        />

        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <input 
            type="checkbox" 
            id="rxToggle" 
            checked={includePrescription} 
            onChange={(e) => setIncludePrescription(e.target.checked)} 
            style={{ marginRight: '8px' }}
          />
          <label htmlFor="rxToggle" style={{ fontSize: '0.875rem', fontWeight: 'bold', cursor: 'pointer', color: '#374151' }}>Generate Printable Prescription (PDF)</label>
        </div>

        {includePrescription && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '4px', color: '#374151' }}>Rx Treatment & Dosage Indications</label>
            <textarea 
              style={{ width: '100%', border: '1px solid #d1d5db', padding: '8px', borderRadius: '4px', height: '80px', fontFamily: 'monospace', fontSize: '0.875rem', boxSizing: 'border-box' }} 
              value={prescriptionText} 
              onChange={(e) => setPrescriptionText(e.target.value)}
              placeholder="e.g., Amoxicillin 500mg - Take every 8 hours for 7 days."
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #f3f4f6', paddingTop: '16px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '4px', backgroundColor: '#fff', cursor: 'pointer', color: '#4b5563' }}>Cancel</button>
          <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save & Close</button>
        </div>
      </div>
    </div>
  );
}