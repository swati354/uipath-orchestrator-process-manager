/**
 * React hook for UiPath Tasks (Action Center)
 *
 * Provides methods to:
 * - Fetch all tasks
 * - Assign tasks to users
 * - Complete tasks
 */

import { useState, useEffect, useCallback } from 'react';
import { getUiPath } from '../lib/uipath';
import { toast } from 'sonner';
import type { RawTaskGetResponse, TaskAssignmentResponse, TaskType } from 'uipath-sdk';

interface UseUiPathTasksResult {
	data?: RawTaskGetResponse[];
	isLoading: boolean;
	error?: Error;
	refetch: () => Promise<void>;
}

/**
 * Fetch all UiPath tasks
 *
 * @param folderId - Optional folder ID to filter tasks
 */
export function useUiPathTasks(folderId?: number): UseUiPathTasksResult {
	const [data, setData] = useState<RawTaskGetResponse[]>();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error>();

	const fetchTasks = useCallback(async (): Promise<void> => {
		setIsLoading(true);
		setError(undefined);
		
		try {
			const result = await getUiPath().tasks.getAll(
				folderId ? { folderId } : undefined
			);
			if (Array.isArray(result)) {
				setData(result);
			} else {
				setData((result as any).items || []);
			}
		} catch (error) {
			console.error('Failed to fetch tasks:', error);
			setError(error instanceof Error ? error : new Error('Failed to fetch tasks'));
		} finally {
			setIsLoading(false);
		}
	}, [folderId]);

	useEffect(() => {
		fetchTasks();

		// Auto-refresh every 15 seconds
		const interval = setInterval(fetchTasks, 15000);
		return () => clearInterval(interval);
	}, [fetchTasks]);

	return {
		data,
		isLoading,
		error,
		refetch: fetchTasks
	};
}

interface UseAssignTaskResult {
	mutate: (params: { taskId: number; userNameOrEmail: string; onSuccess?: (data: TaskAssignmentResponse[]) => void }) => Promise<TaskAssignmentResponse[]>;
	isLoading: boolean;
	error?: Error;
}

/**
 * Mutation to assign a task to a user
 */
export function useAssignTask(onTasksRefresh?: () => void): UseAssignTaskResult {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error>();

	const mutate = useCallback(async ({
		taskId,
		userNameOrEmail,
		onSuccess
	}: {
		taskId: number;
		userNameOrEmail: string;
		onSuccess?: (data: TaskAssignmentResponse[]) => void;
	}): Promise<TaskAssignmentResponse[]> => {
		setIsLoading(true);
		setError(undefined);
		
		try {
			const result = await getUiPath().tasks.assign({ taskId, userNameOrEmail });
			// SDK returns OperationResponse with data field containing array
			const data = result.data as TaskAssignmentResponse[];
			toast.success('Task assigned successfully');
			onSuccess?.(data);
			onTasksRefresh?.();
			return data;
		} catch (error) {
			const err = error instanceof Error ? error : new Error('Failed to assign task');
			setError(err);
			toast.error(`Failed to assign task: ${err.message}`);
			throw err;
		} finally {
			setIsLoading(false);
		}
	}, [onTasksRefresh]);

	return {
		mutate,
		isLoading,
		error
	};
}

interface UseCompleteTaskResult {
	mutate: (params: 
		| ({ taskId: number; type: TaskType.External; data?: Record<string, unknown>; action?: string; folderId: number } & { onSuccess?: () => void })
		| ({ taskId: number; type: TaskType.App | TaskType.Form; data: Record<string, unknown>; action: string; folderId: number } & { onSuccess?: () => void })
	) => Promise<void>;
	isLoading: boolean;
	error?: Error;
}

/**
 * Mutation to complete a task
 *
 * Supports all task types:
 * - External tasks: data and action are optional
 * - App/Form tasks: data and action are required
 *
 * @example
 * ```tsx
 * const completeTask = useCompleteTask();
 *
 * // Complete an App task
 * completeTask.mutate({
 *   taskId: 123,
 *   type: TaskType.App,
 *   action: 'approve',
 *   data: { approved: true },
 *   folderId: 456
 * });
 *
 * // Complete an External task
 * completeTask.mutate({
 *   taskId: 789,
 *   type: TaskType.External,
 *   folderId: 456
 * });
 * ```
 */
export function useCompleteTask(onTasksRefresh?: () => void): UseCompleteTaskResult {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error>();

	const mutate = useCallback(async (params: 
		| ({ taskId: number; type: TaskType.External; data?: Record<string, unknown>; action?: string; folderId: number } & { onSuccess?: () => void })
		| ({ taskId: number; type: TaskType.App | TaskType.Form; data: Record<string, unknown>; action: string; folderId: number } & { onSuccess?: () => void })
	): Promise<void> => {
		setIsLoading(true);
		setError(undefined);
		
		try {
			const { taskId, type, folderId, data, action, onSuccess } = params;

			await getUiPath().tasks.complete(
				{
					type,
					taskId,
					...(data !== undefined && { data }),
					...(action !== undefined && { action }),
				} as any,
				folderId
			);
			toast.success('Task completed successfully');
			onSuccess?.();
			onTasksRefresh?.();
		} catch (error) {
			const err = error instanceof Error ? error : new Error('Failed to complete task');
			setError(err);
			toast.error(`Failed to complete task: ${err.message}`);
			throw err;
		} finally {
			setIsLoading(false);
		}
	}, [onTasksRefresh]);

	return {
		mutate,
		isLoading,
		error
	};
}
