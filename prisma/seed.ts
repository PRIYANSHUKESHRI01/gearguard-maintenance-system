// prisma/seed.ts

import { PrismaClient, RequestType, RequestStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.maintenanceRequest.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.maintenanceTeam.deleteMany();

  // Create Maintenance Teams
  const itTeam = await prisma.maintenanceTeam.create({
    data: { name: 'IT Support' },
  });

  const mechanicsTeam = await prisma.maintenanceTeam.create({
    data: { name: 'Mechanical Engineering' },
  });

  const electricalTeam = await prisma.maintenanceTeam.create({
    data: { name: 'Electrical Systems' },
  });

  console.log('✅ Created maintenance teams');

  // Create Technicians
  const technicianData = [
    { name: 'John Smith', teamId: itTeam.id },
    { name: 'Sarah Chen', teamId: itTeam.id },
    { name: 'Mike Rodriguez', teamId: mechanicsTeam.id },
    { name: 'Emily Johnson', teamId: mechanicsTeam.id },
    { name: 'David Park', teamId: electricalTeam.id },
    { name: 'Lisa Anderson', teamId: electricalTeam.id },
  ];

  const technicians = await Promise.all(
    technicianData.map((data) => prisma.technician.create({ data }))
  );

  console.log('✅ Created technicians');

  // Create Equipment
  const equipmentData = [
    {
      name: 'Production Server - DB01',
      serialNumber: 'SRV-2023-001',
      department: 'IT Infrastructure',
      assignedEmployee: 'Tom Wilson',
      location: 'Data Center - Rack A3',
      purchaseDate: new Date('2023-01-15'),
      warrantyEndDate: new Date('2026-01-15'),
      maintenanceTeamId: itTeam.id,
    },
    {
      name: 'CNC Milling Machine',
      serialNumber: 'CNC-2022-045',
      department: 'Production Floor',
      assignedEmployee: 'Robert Martinez',
      location: 'Building B - Zone 2',
      purchaseDate: new Date('2022-06-10'),
      warrantyEndDate: new Date('2025-06-10'),
      maintenanceTeamId: mechanicsTeam.id,
    },
    {
      name: 'Industrial HVAC Unit',
      serialNumber: 'HVAC-2021-012',
      department: 'Facilities',
      assignedEmployee: 'Jessica Brown',
      location: 'Rooftop - Building A',
      purchaseDate: new Date('2021-03-20'),
      warrantyEndDate: new Date('2024-03-20'),
      maintenanceTeamId: electricalTeam.id,
    },
  ];

  const equipment = await Promise.all(
    equipmentData.map((data) => prisma.equipment.create({ data }))
  );

  console.log('✅ Created equipment');

  // Create Maintenance Requests
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const requestsData = [
    {
      subject: 'Database server performance degradation',
      type: RequestType.CORRECTIVE,
      equipmentId: equipment[0].id,
      maintenanceTeamId: itTeam.id,
      assignedTechnicianId: technicians[0].id,
      status: RequestStatus.IN_PROGRESS,
      scheduledDate: today,
    },
    {
      subject: 'Quarterly preventive maintenance - CNC calibration',
      type: RequestType.PREVENTIVE,
      equipmentId: equipment[1].id,
      maintenanceTeamId: mechanicsTeam.id,
      assignedTechnicianId: technicians[2].id,
      scheduledDate: nextWeek,
      status: RequestStatus.NEW,
    },
    {
      subject: 'HVAC filter replacement',
      type: RequestType.PREVENTIVE,
      equipmentId: equipment[2].id,
      maintenanceTeamId: electricalTeam.id,
      scheduledDate: tomorrow,
      status: RequestStatus.NEW,
    },
    {
      subject: 'CNC spindle motor malfunction',
      type: RequestType.CORRECTIVE,
      equipmentId: equipment[1].id,
      maintenanceTeamId: mechanicsTeam.id,
      assignedTechnicianId: technicians[3].id,
      status: RequestStatus.REPAIRED,
      scheduledDate: lastWeek,
      durationHours: 3.5,
    },
    {
      subject: 'Monthly HVAC inspection - Overdue',
      type: RequestType.PREVENTIVE,
      equipmentId: equipment[2].id,
      maintenanceTeamId: electricalTeam.id,
      scheduledDate: lastWeek,
      status: RequestStatus.NEW,
    },
  ];

  await Promise.all(
    requestsData.map((data) => prisma.maintenanceRequest.create({ data }))
  );

  console.log('✅ Created maintenance requests');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });