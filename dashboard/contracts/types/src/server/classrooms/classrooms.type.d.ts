import type { z } from "zod";

export type LearningMode = "REMOTE" | "IN_PERSON" | "HYBRID";

export interface ClassroomTeacher {
	id: string;
	name: string;
	image?: string | null;
	phone?: string | null;
	email?: string | null;
	role?: string | null;
	branch?: string | null;
	employmentType?: string | null;
}

export interface ClassroomStudentInfo {
	id: string;
	name: string;
	code?: string | null;
	gender?: string | null;
	avatar?: string | null;
	active?: boolean;
	age?: number | null;
	birthDate?: string | Date | null;
	ageGroup?: string | null;
	guardianName?: string | null;
	guardianPhone?: string | null;
	guardianRelationship?: string | null;
	preferredShift?: string | null;
	academicStage?: string | null;
}

export interface ClassroomResponse {
	id: string;
	code: string;
	clinicId: string;
	name: string;
	ageGroup?: string | null;
	academicStage?: string | null;
	category?: string | null;
	classification?: string | null;
	learningMode: LearningMode;
	capacity: number;
	enrolledCount: number;
	active: boolean;
	notes?: string | null;
	createdAt: string | Date;
	updatedAt: string | Date;
	teachers: ClassroomTeacher[];
	students?: ClassroomStudentInfo[];
}

export interface ClassroomStatsResponse {
	totalClassrooms: number;
	activeClassrooms: number;
	totalCapacity: number;
	enrolledStudents: number;
}

export interface CreateClassroomInput {
	name: string;
	code?: string;
	ageGroup?: string | null;
	academicStage: string;
	category: string;
	classification?: string | null;
	learningMode?: LearningMode;
	capacity: number;
	active?: boolean;
	notes?: string | null;
	staffIds?: string[];
	studentIds?: string[];
}

export interface UpdateClassroomInput extends Partial<CreateClassroomInput> {}

// ─── نماذج جلسات الفصل وجدولة المسارات ───

export interface ClassroomSessionStudentResponse {
	id: string;
	patientId: string;
	name: string;
	code?: string | null;
	avatar?: string | null;
	age?: number | null;
	guardianName?: string | null;
	status: string;
}

export interface ClassroomSessionResponse {
	id: string;
	code: string | null;
	clinicId: string;
	classroomId: string;
	trackId?: string | null;
	trackName?: string | null;
	title: string;
	sessionNumber: number;
	category: string;
	status: "UPCOMING" | "COMPLETED" | "CANCELLED" | string;
	startTime: string;
	endTime: string;
	instructorId?: string | null;
	instructorName?: string | null;
	instructorRole?: string | null;
	instructorPhone?: string | null;
	instructorEmail?: string | null;
	locationMode: "web_app" | "third_party" | "on_site" | string;
	meetingUrl?: string | null;
	roomName?: string | null;
	notes?: string | null;
	whatsappNotify: boolean;
	isRecurring: boolean;
	studentsCount: number;
	students: ClassroomSessionStudentResponse[];
	createdAt: string;
	updatedAt: string;
}

export interface CreateClassroomSessionItemInput {
	date: string;
	startTime: string;
	endTime: string;
	sessionNumber?: number;
	title?: string;
	code?: string;
	notes?: string;
}

export interface CreateClassroomSessionsInput {
	classroomId?: string;
	trackId: string;
	title: string;
	category?: string;
	sessions: CreateClassroomSessionItemInput[];
	instructorId?: string | null;
	locationMode?: "web_app" | "third_party" | "on_site";
	meetingUrl?: string | null;
	roomName?: string | null;
	notes?: string | null;
	whatsappNotify?: boolean;
	isRecurring?: boolean;
	studentIds?: string[];
}

export interface UpdateClassroomSessionInput {
	trackId?: string | null;
	title?: string;
	sessionNumber?: number;
	category?: string;
	status?: "UPCOMING" | "COMPLETED" | "CANCELLED";
	startTime?: string;
	endTime?: string;
	instructorId?: string | null;
	locationMode?: "web_app" | "third_party" | "on_site";
	meetingUrl?: string | null;
	roomName?: string | null;
	notes?: string | null;
	whatsappNotify?: boolean;
	isRecurring?: boolean;
	studentIds?: string[];
	studentStatuses?: Record<string, string>;
}
