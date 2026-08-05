import * as zod from 'zod';
import { HealthCheckResponse, AuditPageBody, AuditPageResponse } from './api';

export type HealthCheckResponse = zod.infer<typeof HealthCheckResponse>;
export type AuditPageBody = zod.infer<typeof AuditPageBody>;
export type AuditPageResponse = zod.infer<typeof AuditPageResponse>;
