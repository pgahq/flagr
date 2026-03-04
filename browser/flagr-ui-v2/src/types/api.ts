import type { Flag, Tag } from './flag';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

export interface FlagsResponse {
  flags: Flag[];
}

export interface TagsResponse {
  tags: Tag[];
}

export interface EvaluationRequest {
  entityID?: string;
  entityType?: string;
  entityContext?: Record<string, unknown>;
  enableDebug?: boolean;
  flagID?: number;
  flagKey?: string;
  flagTags?: string[];
  flagTagsOperator?: 'ANY' | 'ALL';
}

export interface EvaluationResponse {
  flagID: number;
  flagKey: string;
  flagSnapshotID: number;
  segmentID: number;
  variantID: number;
  variantKey: string;
  variantAttachment: Record<string, unknown>;
  evalContext: EvalContext;
  timestamp: string;
  evalDebugLog?: EvalDebugLog;
}

export interface EvalContext {
  entityID: string;
  entityType: string;
  entityContext: Record<string, unknown>;
  enableDebug: boolean;
  flagID: number;
  flagKey: string;
  flagTags: string[];
  flagTagsOperator: 'ANY' | 'ALL';
}

export interface EvalDebugLog {
  segmentDebugLogs: SegmentDebugLog[];
  msg: string;
}

export interface SegmentDebugLog {
  segmentID: number;
  msg: string;
}

export interface BatchEvaluationRequest {
  entities: Array<{
    entityID?: string;
    entityType?: string;
    entityContext?: Record<string, unknown>;
  }>;
  enableDebug?: boolean;
  flagIDs?: number[];
  flagKeys?: string[];
  flagTags?: string[];
  flagTagsOperator?: 'ANY' | 'ALL';
}

export interface BatchEvaluationResponse {
  evaluationResults: EvaluationResponse[];
}

export interface FlagSnapshotsResponse {
  snapshots: FlagSnapshot[];
}

export interface FlagSnapshot {
  id: number;
  flagID: number;
  flag: Flag;
  updatedBy: string;
  updatedAt: string;
}

export interface HealthResponse {
  status: string;
}

export interface ApiError {
  message: string;
}
