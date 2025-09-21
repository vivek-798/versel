import type { Timestamp } from 'firebase/firestore';

export type Complaint = {
  id: string;
  userId: string;
  date: string; // Keep as string for simplicity, can be ISO string
  description: string;
  status: 'Pending' | 'Resolved' | 'In Progress';
  category: string;
  severity: string;
  raisedBy: string;
  location?: string;
  imageUrl?: string;
};

export type EducationalContent = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  contentType: 'video' | 'article';
  points: number;
  videoUrl?: string; // For videos

};
export type EducationalVideo = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  type: 'child';
  points: number;

  videoUrl: string; // YouTube video URL
};
export type Facility = {
  id: string;
  name: string;
  type: 'Biogas Plant' | 'Recycling Center' | 'Disposal Site';
  address: string;
  distance: string;
};

export type ScheduledPickup = {
  id: string;
  userId: string;
  date: Date;
  timeSlot: string;
  address: string;
  occasion?: string;
  username: string;
};

export type FirestoreScheduledPickup = Omit<ScheduledPickup, 'id' | 'date'> & {
  date: Timestamp;
};

export type UserProfile = {
  uid: string;
  email: string;
  fullName: string;
  role: 'user';
  houseNumber: string;
  roadNumber: string;
  street: string;
  city: string;
  pincode: string;
  state: string;
  mobileNumber: string;
  points?: number;
};

export type EmployeeProfile = {
  uid: string;
  email: string;
  fullName: string;
  role: 'employee';
  employeeId: string;
  joiningDate: string;
  assignedRoute: string;
  mobileNumber: string;
}

export type AdminProfile = {
    uid: string;
    email: string;
    fullName: string;
    role: 'admin';
}

export type DonationItem = {
    id: string;
    userId: string;
    donatedBy: string;
    title: string;
    description: string;
    imageUrl: string;
    createdAt: Date;
    roadNumber: string;
    street: string;
    city: string;
    pincode: string;
};

export type FirestoreDonationItem = Omit<DonationItem, 'id' | 'createdAt'> & {
    createdAt: Timestamp;
};

export type UserPenalty = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAddress: {
    houseNumber: string;
    street: string;
    city: string;
  };
  reason: {
    skippedDry: boolean;
    skippedWet: boolean;
  };
  reportedBy: string; // Employee Name
  reportedAt: Date;
  status: 'Pending' | 'Penalty Applied' | 'Dismissed' | 'Paid';
  penaltyAmount?: number;
};

export type FirestoreUserPenalty = Omit<UserPenalty, 'id' | 'reportedAt'> & {
  reportedAt: Timestamp;
};
