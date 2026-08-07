import type { ErrorCode } from '@hcdp/contract';

export class AppError extends Error {
	constructor(
		readonly code: ErrorCode,
		message: string,
		readonly details?: unknown
	) {
		super(message);
		this.name = 'AppError';
	}
}

export function notFound(message = 'Not found'): AppError {
	return new AppError('NOT_FOUND', message);
}

export function conflict(message: string): AppError {
	return new AppError('CONFLICT', message);
}

export function blocked(message: string, details?: unknown): AppError {
	return new AppError('BLOCKED', message, details);
}

export function forbidden(message: string): AppError {
	return new AppError('FORBIDDEN', message);
}

export function validation(message: string, details?: unknown): AppError {
	return new AppError('VALIDATION', message, details);
}
