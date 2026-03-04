export interface Flag {
  id: number;
  key: string;
  description: string;
  enabled: boolean;
  tags: Tag[];
  segments: Segment[];
  variants: Variant[];
  dataRecordsEnabled: boolean;
  entityType: string;
  notes: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Variant {
  id: number;
  key: string;
  attachment: Record<string, unknown>;
}

export interface Segment {
  id: number;
  description: string;
  constraints: Constraint[];
  distributions: Distribution[];
  rank: number;
  rolloutPercent: number;
}

export interface Constraint {
  id: number;
  property: string;
  operator: ConstraintOperator;
  value: string;
}

export type ConstraintOperator =
  | 'EQ'
  | 'NEQ'
  | 'LT'
  | 'LTE'
  | 'GT'
  | 'GTE'
  | 'EREG'
  | 'NEREG'
  | 'IN'
  | 'NOTIN'
  | 'CONTAINS'
  | 'NOTCONTAINS';

export interface Distribution {
  id: number;
  variantID: number;
  variantKey: string;
  percent: number;
  bitmap: string;
}

export interface Tag {
  id: number;
  value: string;
}

export interface CreateFlagRequest {
  key: string;
  description?: string;
}

export interface UpdateFlagRequest {
  description?: string;
  enabled?: boolean;
  dataRecordsEnabled?: boolean;
  entityType?: string;
  notes?: string;
  key?: string;
}

export interface CreateVariantRequest {
  key: string;
  attachment?: Record<string, unknown>;
}

export interface UpdateVariantRequest {
  key?: string;
  attachment?: Record<string, unknown>;
}

export interface CreateSegmentRequest {
  description: string;
  rolloutPercent: number;
}

export interface UpdateSegmentRequest {
  description?: string;
  rolloutPercent?: number;
}

export interface CreateConstraintRequest {
  property: string;
  operator: ConstraintOperator;
  value: string;
}

export interface UpdateConstraintRequest {
  property?: string;
  operator?: ConstraintOperator;
  value?: string;
}

export interface PutDistributionsRequest {
  distributions: Array<{
    variantID: number;
    percent: number;
  }>;
}
