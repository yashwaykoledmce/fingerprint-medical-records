import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportPatientToPDF = (patient) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(23, 162, 184);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('MedPrint Hospital', 20, 20);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Patient Medical Record', 20, 30);
  
  // Patient Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Personal Information', 20, 55);
  
  const personalInfo = [
    ['Full Name', `${patient.firstName} ${patient.lastName}`],
    ['Date of Birth', new Date(patient.dateOfBirth).toLocaleDateString()],
    ['Gender', patient.gender],
    ['Blood Group', patient.bloodGroup],
    ['Phone Number', patient.phoneNumber],
    ['Email', patient.email || 'N/A']
  ];
  
  doc.autoTable({
    startY: 60,
    head: [],
    body: personalInfo,
    theme: 'plain',
    styles: { fontSize: 11, cellPadding: 3 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 50 },
      1: { cellWidth: 130 }
    }
  });
  
  // Address
  if (patient.address) {
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Address', 20, finalY);
    
    const addressInfo = [
      ['Street', patient.address.street || 'N/A'],
      ['City', patient.address.city || 'N/A'],
      ['State', patient.address.state || 'N/A'],
      ['Zip Code', patient.address.zipCode || 'N/A']
    ];
    
    doc.autoTable({
      startY: finalY + 5,
      head: [],
      body: addressInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 130 }
      }
    });
  }
  
  // Emergency Contact
  if (patient.emergencyContact) {
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Emergency Contact', 20, finalY);
    
    const emergencyInfo = [
      ['Name', patient.emergencyContact.name || 'N/A'],
      ['Relationship', patient.emergencyContact.relationship || 'N/A'],
      ['Phone', patient.emergencyContact.phoneNumber || 'N/A']
    ];
    
    doc.autoTable({
      startY: finalY + 5,
      head: [],
      body: emergencyInfo,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 130 }
      }
    });
  }
  
  // Medical History
  if (patient.medicalHistory) {
    let finalY = doc.lastAutoTable.finalY + 15;
    
    // Check if we need a new page
    if (finalY > 250) {
      doc.addPage();
      finalY = 20;
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Medical History', 20, finalY);
    
    const medicalData = [];
    
    if (patient.medicalHistory.allergies?.length > 0) {
      medicalData.push(['Allergies', patient.medicalHistory.allergies.join(', ')]);
    }
    
    if (patient.medicalHistory.chronicDiseases?.length > 0) {
      medicalData.push(['Chronic Diseases', patient.medicalHistory.chronicDiseases.join(', ')]);
    }
    
    if (patient.medicalHistory.medications?.length > 0) {
      medicalData.push(['Current Medications', patient.medicalHistory.medications.join(', ')]);
    }
    
    if (patient.medicalHistory.surgeries?.length > 0) {
      medicalData.push(['Past Surgeries', patient.medicalHistory.surgeries.join(', ')]);
    }
    
    if (medicalData.length === 0) {
      medicalData.push(['Medical History', 'No records available']);
    }
    
    doc.autoTable({
      startY: finalY + 5,
      head: [],
      body: medicalData,
      theme: 'plain',
      styles: { fontSize: 11, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 130 }
      }
    });
  }
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setTextColor(128);
    doc.text(
      `Generated on ${new Date().toLocaleString()} | Page ${i} of ${pageCount}`,
      20,
      doc.internal.pageSize.height - 10
    );
  }
  
  // Save PDF
  const fileName = `${patient.firstName}_${patient.lastName}_Medical_Record.pdf`;
  doc.save(fileName);
};
