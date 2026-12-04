/*!
 * Copyright (c) 2026 Digital Bazaar, Inc. All rights reserved.
 */
const count = {
  type: 'integer',
  minimum: 0,
  maximum: Number.MAX_SAFE_INTEGER
};

export const updateMeterUsageBody = {
  title: 'updateMeterUsageBody',
  type: 'object',
  required: ['meter'],
  properties: {
    meter: {
      type: 'object',
      required: ['sequence', 'usage'],
      properties: {
        sequence: count,
        usage: {
          type: 'object',
          required: ['storage', 'operations'],
          properties: {
            storage: count,
            operations: count
          }
        }
      }
    }
  }
};
