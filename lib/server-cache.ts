import { cache } from 'react';
import { prisma } from '@/lib/prisma';

export const getCachedEvent = cache(async (id: number) => {
  return await prisma.event.findUnique({
    where: { id },
    include: {
      creator: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
    },
  });
});

export const getCachedEvents = cache(async (filters?: {
  status?: string;
  category?: string;
  limit?: number;
}) => {
  const where: any = { isDeleted: false };
  if (filters?.status) where.status = filters.status;
  if (filters?.category) where.category = filters.category;

  return await prisma.event.findMany({
    where,
    take: filters?.limit || 50,
    orderBy: { createdAt: 'desc' },
  });
});

export const getCachedUser = cache(async (id: number) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      photoURL: true,
      isOnboarded: true,
    },
  });
});

export const getCachedUserByGoogleId = cache(async (googleId: string) => {
  return await prisma.user.findUnique({
    where: { googleId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      photoURL: true,
      isOnboarded: true,
    },
  });
});

export const getCachedRegistrations = cache(async (userId: number) => {
  return await prisma.registration.findMany({
    where: { userId },
    include: {
      event: {
        select: {
          id: true,
          name: true,
          date: true,
          location: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
});

export const getCachedTeamRoom = cache(async (roomCode: string) => {
  return await prisma.teamRoom.findUnique({
    where: { roomCode },
    include: {
      event: true,
      leader: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
      },
    },
  });
});
