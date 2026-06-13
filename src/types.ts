/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  registrationNo: string;
  nisn: string;
  nik: string;
  fullName: string;
  gender: 'Laki-laki' | 'Perempuan';
  birthPlace: string;
  birthDate: string;
  religion: string;
  phone: string;
  email: string;
  address: string;
  village: string;
  subdistrict: string;
  previousSchool: string;
  graduationYear: string;
  firstChoiceMajor: string;
  secondChoiceMajor: string;
  fatherName: string;
  motherName: string;
  parentPhone: string;
  parentOccupation: string;
  registrationDate: string;
  status: 'Pending' | 'Verified' | 'Approved' | 'Rejected';
  notes?: string;
}

export interface Major {
  id: string;
  name: string;
  code: string;
  description: string;
  quota: number;
}
