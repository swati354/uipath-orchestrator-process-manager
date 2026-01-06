/**
 * React hook for UiPath Assets
 *
 * Provides methods to:
 * - Fetch all assets
 * - Get asset by ID
 */

import { useState, useEffect, useCallback } from 'react';
import { getUiPath } from '../lib/uipath';
import type { AssetGetResponse } from 'uipath-sdk';

interface UseUiPathAssetsResult {
	data?: AssetGetResponse[];
	isLoading: boolean;
	error?: Error;
	refetch: () => Promise<void>;
}

/**
 * Fetch all UiPath assets
 *
 * @param folderId - Optional folder ID to filter assets
 */
export function useUiPathAssets(folderId?: number): UseUiPathAssetsResult {
	const [data, setData] = useState<AssetGetResponse[]>();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error>();

	const fetchAssets = useCallback(async (): Promise<void> => {
		setIsLoading(true);
		setError(undefined);
		
		try {
			const result = await getUiPath().assets.getAll(
				folderId ? { folderId } : undefined
			);
			if (Array.isArray(result)) {
				setData(result);
			} else {
				setData((result as any).items || []);
			}
		} catch (error) {
			console.error('Failed to fetch assets:', error);
			setError(error instanceof Error ? error : new Error('Failed to fetch assets'));
		} finally {
			setIsLoading(false);
		}
	}, [folderId]);

	useEffect(() => {
		fetchAssets();

		// Auto-refresh every 30 seconds
		const interval = setInterval(fetchAssets, 30000);
		return () => clearInterval(interval);
	}, [fetchAssets]);

	return {
		data,
		isLoading,
		error,
		refetch: fetchAssets
	};
}

interface UseUiPathAssetResult {
	data?: AssetGetResponse;
	isLoading: boolean;
	error?: Error;
	refetch: () => Promise<void>;
}

/**
 * Get a specific asset by ID
 *
 * @param assetId - The asset ID
 * @param folderId - Required folder ID
 */
export function useUiPathAsset(assetId: number | undefined, folderId: number): UseUiPathAssetResult {
	const [data, setData] = useState<AssetGetResponse>();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error>();

	const fetchAsset = useCallback(async (): Promise<void> => {
		if (!assetId) return;

		setIsLoading(true);
		setError(undefined);
		
		try {
			const result = await getUiPath().assets.getById(assetId, folderId);
			setData(result);
		} catch (error) {
			console.error('Failed to fetch asset:', error);
			setError(error instanceof Error ? error : new Error('Failed to fetch asset'));
		} finally {
			setIsLoading(false);
		}
	}, [assetId, folderId]);

	useEffect(() => {
		fetchAsset();
	}, [fetchAsset]);

	return {
		data,
		isLoading,
		error,
		refetch: fetchAsset
	};
}