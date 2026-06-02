import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [patients, setPatients] = useState([
    { id: 1, name: 'John Doe', age: 45, disease: 'Cardiac Arrest', status: 'Critical', bedAssigned: '101', doctorAssigned: 'Dr. Smith' },
    { id: 2, name: 'Jane Roe', age: 62, disease: 'Pneumonia', status: 'Stable', bedAssigned: '105', doctorAssigned: 'Dr. Adams' }
  ]);

  const [staff, setStaff] = useState([
    { id: 1, name: 'Dr. Smith', role: 'Cardiologist', patientsAssigned: 1, status: 'busy' },
    { id: 2, name: 'Dr. Adams', role: 'Pulmonologist', patientsAssigned: 1, status: 'available' },
    { id: 3, name: 'Dr. Lee', role: 'Neurologist', patientsAssigned: 0, status: 'available' },
    { id: 4, name: 'Nurse Joy', role: 'Nurse', patientsAssigned: 2, status: 'available' },
    { id: 5, name: 'Nurse Mike', role: 'Nurse', patientsAssigned: 0, status: 'available' }
  ]);

  const [beds, setBeds] = useState(
    Array.from({ length: 24 }, (_, i) => {
      const id = `${i < 12 ? 100 : 200}${i % 12 + 1}`;
      let status = 'available';
      if (id === '101' || id === '105') status = 'occupied';
      if (id === '108' || id === '202') status = 'reserved';
      return {
        id,
        status,
        floor: i < 12 ? 1 : 2
      };
    })
  );

  const [simulationActive, setSimulationActive] = useState(false);
  const [simulationAlerts, setSimulationAlerts] = useState([]);

  const addPatient = (patientParams) => {
    const availableBedIndex = beds.findIndex(b => b.status === 'available');
    if (availableBedIndex === -1) {
      alert("No beds available! Cannot admit patient.");
      return false;
    }
    
    // Simplistic doctor assignment: find an available doctor (any)
    const availableDocIndex = staff.findIndex(s => s.role.startsWith('Dr.') && s.status === 'available');
    const doctorName = availableDocIndex !== -1 ? staff[availableDocIndex].name : 'Unassigned';

    const newBed = beds[availableBedIndex];

    const newPatient = {
      ...patientParams,
      id: Date.now(),
      status: 'Stable',
      bedAssigned: newBed.id,
      doctorAssigned: doctorName
    };

    setPatients([...patients, newPatient]);

    const updatedBeds = [...beds];
    updatedBeds[availableBedIndex].status = 'occupied';
    setBeds(updatedBeds);

    if (availableDocIndex !== -1) {
      const updatedStaff = [...staff];
      updatedStaff[availableDocIndex].patientsAssigned += 1;
      if (updatedStaff[availableDocIndex].patientsAssigned >= 3) { // Threshold
        updatedStaff[availableDocIndex].status = 'busy';
      }
      setStaff(updatedStaff);
    }
    return true;
  };

  const runSimulation = ({ addPatientsCount, reduceBedsCount, reduceStaffCount }) => {
    setSimulationActive(true);
    let newAlerts = [];
    let currentBeds = [...beds];
    let currentStaff = [...staff];
    
    // 1. Reduce beds (simulate maintenance/cleaning)
    let reducedBeds = 0;
    for (let i = currentBeds.length - 1; i >= 0 && reducedBeds < reduceBedsCount; i--) {
      if (currentBeds[i].status === 'available') {
        currentBeds[i].status = 'reserved'; // Yellow in 3D
        reducedBeds++;
      }
    }
    if (reducedBeds < reduceBedsCount) {
      newAlerts.push(`Could only reduce ${reducedBeds} beds. Others are in use.`);
    }

    // 2. Reduce staff (simulate sick leave)
    let reducedStaff = 0;
    for (let i = currentStaff.length - 1; i >= 0 && reducedStaff < reduceStaffCount; i--) {
       if (currentStaff[i].status === 'available') {
         currentStaff[i].status = 'off';
         reducedStaff++;
       }
    }

    // 3. Add mass casualty patients
    const availableBeds = currentBeds.filter(b => b.status === 'available').length;
    
    if (addPatientsCount > availableBeds) {
       newAlerts.push(`🚨 CRITICAL: Hospital Capacity Exceeded! Overflow of ${addPatientsCount - availableBeds} patients.`);
    } else {
       newAlerts.push(`✅ Simulation Successful: Admitted ${addPatientsCount} simulated patients within capacity.`);
    }

    // Simulate occupying beds
    let admittedCount = 0;
    for (let i = 0; i < currentBeds.length && admittedCount < addPatientsCount; i++) {
        if (currentBeds[i].status === 'available') {
            currentBeds[i].status = 'occupied';
            admittedCount++;
        }
    }

    setBeds(currentBeds);
    setStaff(currentStaff);
    setSimulationAlerts(newAlerts);
  };

  const resetSimulation = () => {
     window.location.reload(); // Quickest reset for dummy data
  }

  return (
    <AppContext.Provider value={{ patients, staff, beds, addPatient, runSimulation, simulationAlerts, simulationActive, resetSimulation }}>
      {children}
    </AppContext.Provider>
  );
};
