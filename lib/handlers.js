/*!
 * Copyright (c) 2021-2026 Digital Bazaar, Inc.
 */
import * as bedrock from '@bedrock/core';
import assert from 'assert-plus';
import {logger} from './logger.js';

const {util: {BedrockError}} = bedrock;

const HANDLERS = {
  // this handler must be called when creating a new meter as a gating function
  create: null,
  // this handler must be called when updating a new meter as a gating function
  update: null,
  // this handler must be called when removing meter as a gating function
  remove: null,
  // this handler must be called from `.use()` as a gating function
  use: null,
  // adds product limits to the meter usage response
  fetch: null
};

bedrock.events.on('bedrock.start', async () => {
  _checkHandlerSet({name: 'create', handler: HANDLERS.create});
  _checkHandlerSet({name: 'update', handler: HANDLERS.update});
  _checkHandlerSet({name: 'remove', handler: HANDLERS.remove});
  _checkHandlerSet({name: 'use', handler: HANDLERS.use});

  // allow default no-op fetch handler for backwards compatibility
  if(!HANDLERS.fetch) {
    const error = new BedrockError(
      'Meter handler not set; no-op handler used.', {
        name: 'InvalidStateError',
        details: {name: 'fetch'}
      });
    logger.error(error.message, {error});
    HANDLERS.fetch = ({meter} = {}) => ({meter});
  }
  _checkHandlerSet({name: 'fetch', handler: HANDLERS.fetch});
});

export function setCreateHandler({handler} = {}) {
  assert.func(handler, 'handler');
  _checkHandlerNotSet({name: 'create', handler: HANDLERS.create});
  HANDLERS.create = handler;
}

export function setUpdateHandler({handler} = {}) {
  assert.func(handler, 'handler');
  _checkHandlerNotSet({name: 'update', handler: HANDLERS.update});
  HANDLERS.update = handler;
}

export function setRemoveHandler({handler} = {}) {
  assert.func(handler, 'handler');
  _checkHandlerNotSet({name: 'remove', handler: HANDLERS.remove});
  HANDLERS.remove = handler;
}

export function setUseHandler({handler} = {}) {
  assert.func(handler, 'handler');
  _checkHandlerNotSet({name: 'use', handler: HANDLERS.use});
  HANDLERS.use = handler;
}

export function setFetchHandler({handler} = {}) {
  assert.func(handler, 'handler');
  _checkHandlerNotSet({name: 'fetch', handler: HANDLERS.fetch});
  HANDLERS.fetch = handler;
}

// expose HANDLERS for testing and internal use only
export const _HANDLERS = HANDLERS;

function _checkHandlerSet({name, handler}) {
  if(!handler) {
    throw new BedrockError(
      'Meter handler not set.',
      'InvalidStateError', {name});
  }
}

function _checkHandlerNotSet({name, handler}) {
  // can only set handlers once
  if(handler) {
    throw new BedrockError(
      'Meter handler already set.',
      'DuplicateError', {name});
  }
}
