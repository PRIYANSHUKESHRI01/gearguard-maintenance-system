// lib/actions.ts
'use server';

import { PrismaClient, RequestStatus, RequestType } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

// ============================================================================
// EQUIPMENT ACTIONS
// ============================================================================

export async function getEquipment() {
  return await prisma.equipment.findMany({
    include: {
      maintenanceTeam: true,
      _count: {
        select: {
          maintenanceRequests: {
            where: {
              status: {
                in: [RequestStatus.NEW, RequestStatus.IN_PROGRESS],
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getEquipmentById(id: string) {
  return await prisma.equipment.findUnique({
    where: { id },
    include: {
      maintenanceTeam: true,
      maintenanceRequests: {
        include: {
          assignedTechnician: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}

export async function markEquipmentAsScrapped(equipmentId: string) {
  const equipment = await prisma.equipment.findUnique({
    where: { id: equipmentId },
  });

  if (!equipment) {
    throw new Error('Equipment not found');
  }

  const updatedEquipment = await prisma.equipment.update({
    where: { id: equipmentId },
    data: { isScrapped: true },
    include: {
      maintenanceTeam: true,
    },
  });

  revalidatePath('/equipment');
  revalidatePath(`/equipment/${equipmentId}`);
  
  return updatedEquipment;
}

// ============================================================================
// MAINTENANCE TEAM ACTIONS
// ============================================================================

export async function getMaintenanceTeams() {
  return await prisma.maintenanceTeam.findMany({
    include: {
      technicians: true,
      equipment: {
        select: {
          id: true,
          department: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getTechnicians() {
  return await prisma.technician.findMany({
    include: {
      team: true,
    },
    orderBy: { name: 'asc' },
  });
}

export async function getTechniciansByTeam(teamId: string) {
  return await prisma.technician.findMany({
    where: { teamId },
    orderBy: { name: 'asc' },
  });
}

// ============================================================================
// MAINTENANCE REQUEST ACTIONS
// ============================================================================

export async function getMaintenanceRequests() {
  return await prisma.maintenanceRequest.findMany({
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getMaintenanceRequestById(id: string) {
  return await prisma.maintenanceRequest.findUnique({
    where: { id },
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
  });
}

export async function getRequestsByEquipment(equipmentId: string) {
  return await prisma.maintenanceRequest.findMany({
    where: { equipmentId },
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * AUTO-FILL LOGIC: When equipment is selected, fetch its maintenance team
 * This is server-validated and ensures data integrity
 */
export async function getEquipmentWithTeam(equipmentId: string) {
  const equipment = await prisma.equipment.findUnique({
    where: { id: equipmentId },
    include: {
      maintenanceTeam: true,
    },
  });
  
  if (!equipment) {
    throw new Error('Equipment not found');
  }
  
  return {
    equipmentId: equipment.id,
    equipmentName: equipment.name,
    maintenanceTeamId: equipment.maintenanceTeamId,
    maintenanceTeamName: equipment.maintenanceTeam.name,
  };
}

interface CreateRequestData {
  subject: string;
  type: RequestType;
  equipmentId: string;
  scheduledDate?: Date;
}

/**
 * BUSINESS LOGIC: Create maintenance request with auto-fill validation
 * - Equipment must not be scrapped
 * - Maintenance team is auto-filled from equipment
 * - Preventive requests require scheduledDate
 */
export async function createMaintenanceRequest(data: CreateRequestData) {
  // Fetch equipment and validate
  const equipment = await prisma.equipment.findUnique({
    where: { id: data.equipmentId },
  });

  if (!equipment) {
    throw new Error('Equipment not found');
  }

  if (equipment.isScrapped) {
    throw new Error('Cannot create maintenance request for scrapped equipment');
  }

  // Validate preventive maintenance has scheduled date
  if (data.type === RequestType.PREVENTIVE && !data.scheduledDate) {
    throw new Error('Scheduled date is required for preventive maintenance');
  }

  // Auto-fill maintenance team from equipment
  const request = await prisma.maintenanceRequest.create({
    data: {
      subject: data.subject,
      type: data.type,
      equipmentId: data.equipmentId,
      maintenanceTeamId: equipment.maintenanceTeamId, // AUTO-FILLED
      scheduledDate: data.scheduledDate,
      status: RequestStatus.NEW,
    },
    include: {
      equipment: true,
      maintenanceTeam: true,
    },
  });

  revalidatePath('/requests');
  revalidatePath('/calendar');
  revalidatePath(`/equipment/${data.equipmentId}`);
  
  return request;
}

interface UpdateRequestStatusData {
  id: string;
  status: RequestStatus;
  durationHours?: number;
}

/**
 * SCRAP LOGIC: When request status is set to SCRAP,
 * automatically mark the equipment as scrapped
 */
export async function updateRequestStatus(data: UpdateRequestStatusData) {
  const request = await prisma.maintenanceRequest.findUnique({
    where: { id: data.id },
    include: { equipment: true },
  });

  if (!request) {
    throw new Error('Request not found');
  }

  // Update request status
  const updatedRequest = await prisma.maintenanceRequest.update({
    where: { id: data.id },
    data: {
      status: data.status,
      durationHours: data.durationHours,
    },
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
  });

  // CRITICAL BUSINESS LOGIC: Auto-scrap equipment when request is marked SCRAP
  if (data.status === RequestStatus.SCRAP && !request.equipment.isScrapped) {
    await prisma.equipment.update({
      where: { id: request.equipmentId },
      data: { isScrapped: true },
    });
  }

  revalidatePath('/requests');
  revalidatePath('/calendar');
  revalidatePath(`/equipment/${request.equipmentId}`);
  
  return updatedRequest;
}

export async function assignTechnician(requestId: string, technicianId: string) {
  const request = await prisma.maintenanceRequest.update({
    where: { id: requestId },
    data: {
      assignedTechnicianId: technicianId,
      // Auto-transition to IN_PROGRESS when technician self-assigns
      status: RequestStatus.IN_PROGRESS,
    },
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
  });

  revalidatePath('/requests');
  revalidatePath('/calendar');
  
  return request;
}

/**
 * OVERDUE LOGIC: Check if a request is overdue
 */
// MOVED TO lib/utils.ts - see imports below

/**
 * DELETE REQUEST: Remove a maintenance request from database
 * Also removes any associated data and revalidates pages
 */
export async function deleteMaintenanceRequest(id: string) {
  const request = await prisma.maintenanceRequest.findUnique({
    where: { id },
    include: { equipment: true },
  });

  if (!request) {
    throw new Error('Request not found');
  }

  // Delete the request
  await prisma.maintenanceRequest.delete({
    where: { id },
  });

  // Revalidate related pages
  revalidatePath('/requests');
  revalidatePath('/calendar');
  revalidatePath(`/equipment/${request.equipmentId}`);
  
  return { success: true, requestId: id };
}

interface UpdateRequestData {
  id: string;
  subject?: string;
  scheduledDate?: Date | null;
  assignedTechnicianId?: string | null;
  status?: RequestStatus;
  durationHours?: number;
}

/**
 * UPDATE REQUEST: Modify maintenance request details
 * Allows updating subject, scheduled date, assigned technician, and status
 */
export async function updateMaintenanceRequest(data: UpdateRequestData) {
  const request = await prisma.maintenanceRequest.findUnique({
    where: { id: data.id },
    include: { equipment: true },
  });

  if (!request) {
    throw new Error('Request not found');
  }

  // Build update object with only provided fields
  const updateData: any = {};
  if (data.subject !== undefined) updateData.subject = data.subject;
  if (data.scheduledDate !== undefined) updateData.scheduledDate = data.scheduledDate;
  if (data.assignedTechnicianId !== undefined) updateData.assignedTechnicianId = data.assignedTechnicianId;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.durationHours !== undefined) updateData.durationHours = data.durationHours;

  // Update the request
  const updatedRequest = await prisma.maintenanceRequest.update({
    where: { id: data.id },
    data: updateData,
    include: {
      equipment: true,
      maintenanceTeam: true,
      assignedTechnician: true,
    },
  });

  // Revalidate related pages
  revalidatePath('/requests');
  revalidatePath('/calendar');
  revalidatePath(`/equipment/${request.equipmentId}`);
  
  return updatedRequest;
}