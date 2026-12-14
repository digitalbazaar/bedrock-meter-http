/*!
 * Copyright (c) 2021-2022 Digital Bazaar, Inc. All rights reserved.
 */
import * as didKey from '@digitalbazaar/did-method-key';
import {
  clearHandlers, createMeter, deleteMeter, getMeter, getMeterUsage,
  resetCountHandlers, updateMeter, updateMeterUsage
} from './helpers.js';
import {decodeSecretKeySeed} from 'bnid';
import {getAppIdentity} from '@bedrock/app-identity';
import {handlers} from '@bedrock/meter-http';

const didKeyDriver = didKey.driver();

describe('api', () => {
  describe('setHandler', () => {
    beforeEach(async () => {
      clearHandlers();
    });
    // empty handler
    const _h = ({meter} = {}) => ({meter});
    it('setCreateHandler', async () => {
      handlers.setCreateHandler({handler: _h});
    });
    it('setUpdateHandler', async () => {
      handlers.setUpdateHandler({handler: _h});
    });
    it('setRemoveHandler', async () => {
      handlers.setRemoveHandler({handler: _h});
    });
    it('setUseHandler', async () => {
      handlers.setUseHandler({handler: _h});
    });
    it('setFetchHandler', async () => {
      handlers.setFetchHandler({handler: _h});
    });
    it('setCreateHandler without function', async () => {
      let err;
      try {
        handlers.setCreateHandler({handler: null});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('AssertionError');
    });
    it('setUpdateHandler without function', async () => {
      let err;
      try {
        handlers.setUpdateHandler({handler: null});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('AssertionError');
    });
    it('setRemoveHandler without function', async () => {
      let err;
      try {
        handlers.setRemoveHandler({handler: null});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('AssertionError');
    });
    it('setUseHandler without function', async () => {
      let err;
      try {
        handlers.setUseHandler({handler: null});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('AssertionError');
    });
    it('setFetchHandler without function', async () => {
      let err;
      try {
        handlers.setFetchHandler({handler: null});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('AssertionError');
    });
    it('setCreateHandler twice', async () => {
      handlers.setCreateHandler({handler: _h});
      let err;
      try {
        handlers.setCreateHandler({handler: _h});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('DuplicateError');
    });
    it('setUpdateHandler twice', async () => {
      handlers.setUpdateHandler({handler: _h});
      let err;
      try {
        handlers.setUpdateHandler({handler: _h});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('DuplicateError');
    });
    it('setRemoveHandler twice', async () => {
      handlers.setRemoveHandler({handler: _h});
      let err;
      try {
        handlers.setRemoveHandler({handler: _h});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('DuplicateError');
    });
    it('setUseHandler twice', async () => {
      handlers.setUseHandler({handler: _h});
      let err;
      try {
        handlers.setUseHandler({handler: _h});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('DuplicateError');
    });
    it('setFetchHandler twice', async () => {
      handlers.setFetchHandler({handler: _h});
      let err;
      try {
        handlers.setFetchHandler({handler: _h});
      } catch(e) {
        err = e;
      }
      should.exist(err);
      err.name.should.equal('DuplicateError');
    });
  });

  describe('http create meter', () => {
    beforeEach(async () => {
      resetCountHandlers();
    });
    it('create successfully', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };

      const {data, status} = await createMeter({meter, invocationSigner});
      // meter service should return a response with status code `201`
      status.should.equal(201);
      // meter should send well formed response JSON body
      should.exist(data);
      should.exist(data.meter);
      should.exist(data.meter.id);
      should.exist(data.meter.controller);
      should.exist(data.meter.serviceId);
      should.exist(data.meter.product);
      should.exist(data.meter.product.id);
      // meter should return the same data used in the body in the request
      data.meter.controller.should.equal(meter.controller);
      data.meter.product.id.should.equal(meter.product.id);
      data.meter.serviceId.should.equal(meter.serviceId);
    });
    it('throws authorization error when invoker does not match ' +
      '"controller"', async () => {
      const {id: controller} = getAppIdentity();
      // Use a different signer
      const seedMultibase = 'z1AWrfBoQx1mbiWBfWT7eksbtJf91v2pvEpwhoHDzezfaiH';
      const decoded1 = decodeSecretKeySeed({secretKeySeed: seedMultibase});
      const {methodFor} = await didKeyDriver.generate({seed: decoded1});
      const invocationCapabilityKeyPair = methodFor(
        {purpose: 'capabilityInvocation'});

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };
      let res;
      let err;
      try {
        res = await createMeter(
          {meter, invocationSigner: invocationCapabilityKeyPair.signer()});
      } catch(e) {
        err = e;
      }
      should.not.exist(res);
      should.exist(err);
      err.status.should.equal(403);
      err.data.message.should.equal('Authorization error.');
      err.data.type.should.equal('NotAllowedError');
      err.data.cause.message.should.equal(
        'The capability controller does not match the verification method ' +
        '(or its controller) used to invoke.');
    });
    it('throw error if serviceId is not set', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
      };
      let data;
      let err;
      try {
        ({data} = await createMeter({meter, invocationSigner}));
      } catch(e) {
        err = e;
      }
      should.not.exist(data);
      should.exist(err);
      err.message.should.equal(
        'The meter could not be matched with a service.');
    });
  });

  describe('http get meter', () => {
    beforeEach(async () => {
      resetCountHandlers();
    });
    it('should fail to get using invalid meter ID', async () => {
      const {keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();
      const meterId = 'zV2wZh7G61vwMPk2PVuSC1L';

      let result;
      let err;
      try {
        result = await getMeter({meterId, invocationSigner});
      } catch(e) {
        err = e;
      }
      should.not.exist(result);
      should.exist(err);
      should.exist(err.data);
      err.data.name.should.equal('NotFoundError');
      err.data.message.should.equal('Meter not found.');
      should.exist(err.data.cause);
      err.data.cause.name.should.equal('DataError');
      err.data.cause.message.should.equal('Invalid meter ID.');
    });
    it('should fail to get meter that does not exist', async () => {
      const {keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();
      const meterId = 'z1A9rUc9qfSXabATqaRCknvFm';

      let result;
      let err;
      try {
        result = await getMeter({meterId, invocationSigner});
      } catch(e) {
        err = e;
      }
      should.not.exist(result);
      should.exist(err);
      should.exist(err.data);
      err.data.name.should.equal('NotFoundError');
      err.data.message.should.equal('Meter not found.');
      should.not.exist(err.data.cause);
    });
    it('should get successfully', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };

      let result;
      let error;
      try {
        const {data} = await createMeter({meter, invocationSigner});
        const {meter: {id: meterId}} = data;
        result = await getMeter({meterId, invocationSigner});
      } catch(e) {
        error = e;
      }

      should.not.exist(error);
      should.exist(result);

      const {data, status} = result;
      // meter service should return a response with status code `200`
      status.should.equal(200);
      // meter should send well formed response JSON body
      should.exist(data);
      should.exist(data.meter);
      should.exist(data.meter.id);
      should.exist(data.meter.controller);
      should.exist(data.meter.product);
      should.exist(data.meter.product.id);
      // meter should return the same data used in the body in the request
      data.meter.controller.should.equal(meter.controller);
      data.meter.product.id.should.equal(meter.product.id);
    });
  });
  describe('http delete meter', () => {
    beforeEach(async () => {
      resetCountHandlers();
    });
    it('disables the meter', async () => {
      // create meter --> get meter ---> delete meter ---> get meter
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mock-service-id'
      };

      let result;
      let err;
      let meterId;
      try {
        const {data} = await createMeter({meter, invocationSigner});
        ({meter: {id: meterId}} = data);
        result = await getMeter({meterId, invocationSigner});
      } catch(e) {
        err = e;
      }

      should.not.exist(err);
      should.exist(result);

      const {data, status} = result;
      // meter service should return a response with status code `200`
      status.should.equal(200);
      // meter should send well formed response JSON body
      should.exist(data);
      should.exist(data.meter);
      should.exist(data.meter.id);
      should.exist(data.meter.controller);
      should.exist(data.meter.product);
      should.exist(data.meter.product.id);
      // meter should return the same data used in the body in the request
      data.meter.controller.should.equal(meter.controller);
      data.meter.product.id.should.equal(meter.product.id);

      let err1;
      try {
        // delete meter that was created
        await deleteMeter({meterId, invocationSigner});
      } catch(e) {
        err1 = e;
      }
      should.not.exist(err1);

      let result2;
      let err2;
      try {
        // get the meter again to check that it was disabled
        result2 = await getMeter({meterId, invocationSigner});
      } catch(e) {
        err2 = e;
      }
      should.not.exist(err2);
      result2.status.should.equal(200);
      const {meter: disabledMeter} = result2.data;
      disabledMeter.id.should.equal(meterId);
      disabledMeter.controller.should.equal(meter.controller);
      disabledMeter.product.id.should.equal(meter.product.id);
      disabledMeter.disabled.should.equal(true);
      disabledMeter.sequence.should.equal(data.meter.sequence + 1);
    });
    it('preserves usage and sequence on a repeated DELETE', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();
      const meter = {
        controller,
        product: {id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41'},
        serviceId: controller
      };
      const {data} = await createMeter({meter, invocationSigner});
      const {id: meterId, sequence} = data.meter;
      await updateMeterUsage({
        meterId, invocationSigner,
        meter: {
          sequence: sequence + 1,
          usage: {storage: 8, compute: 3}
        }
      });

      await deleteMeter({meterId, invocationSigner});
      await deleteMeter({meterId, invocationSigner});

      const res = await getMeterUsage({meterId, invocationSigner});
      res.data.disabled.should.equal(true);
      res.data.sequence.should.equal(sequence + 2);
      res.data.usage.storage.should.equal(8);
      res.data.usage.compute.should.equal(3);
    });
  });
  describe('http update meter', () => {
    beforeEach(async () => {
      resetCountHandlers();
    });
    it('update successfully', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };

      const {data: meterData} = await createMeter({meter, invocationSigner});

      let result;
      let error;

      const updatedController = 'updated-controller';
      try {
        result = await updateMeter({
          meter: {
            ...meterData.meter,
            controller: updatedController
          },
          invocationSigner
        });
      } catch(e) {
        error = e;
      }

      should.not.exist(error);
      should.exist(result);
      const {status, data} = result;
      // meter service should return a response with status code `200`
      status.should.equal(200);
      // meter should send well formed response JSON body
      should.exist(data);
      should.exist(data.meter);
      should.exist(data.meter.id);
      should.exist(data.meter.controller);
      should.exist(data.meter.serviceId);
      should.exist(data.meter.product);
      should.exist(data.meter.product.id);
      // meter should return the same data used in the body in the request
      data.meter.controller.should.equal(updatedController);
      data.meter.product.id.should.equal(meter.product.id);
      data.meter.serviceId.should.equal(meter.serviceId);
    });

    it('update failure (id mismatch)', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };

      const {data: meterData} = await createMeter({meter, invocationSigner});

      let result;
      let error;

      const updatedController = 'updated-controller';
      try {
        result = await updateMeter({
          meterId: meterData.meter.id,
          meter: {
            ...meterData.meter,
            id: 'foobar',
            controller: updatedController
          },
          invocationSigner
        });
      } catch(e) {
        error = e;
      }

      should.exist(error);
      should.not.exist(result);

      should.exist(error.response);
      should.exist(error.response.status);
      should.exist(error.data);

      const {data, response} = error;

      // meter service should return a response with status code `400`
      response.status.should.equal(400);

      data.type.should.equal('URLMismatchError');
      data.details.httpStatusCode.should.equal(400);
      data.details.expected.should.equal(meterData.meter.id);
      data.details.actual.should.equal('foobar');
    });

    it('update failure (bad sequence)', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        serviceId: 'mockWebKmsServiceId'
      };

      const {data: meterData} = await createMeter({meter, invocationSigner});

      let result;
      let error;

      const sequence = 10;
      try {
        await updateMeter({
          meter: {
            ...meterData.meter,
            sequence
          },
          invocationSigner
        });
        result = await updateMeter({
          meter: {
            ...meterData.meter,
            sequence
          },
          invocationSigner
        });
      } catch(e) {
        error = e;
      }

      should.exist(error);
      should.not.exist(result);

      should.exist(error.response);
      should.exist(error.response.status);
      should.exist(error.data);

      const {data, response} = error;

      // meter service should return a response with status code `400`
      response.status.should.equal(409);

      data.type.should.equal('InvalidStateError');
      data.details.httpStatusCode.should.equal(409);
    });
  });
  describe('http meter usage', () => {
    beforeEach(async () => {
      resetCountHandlers();
    });
    it('get successfully', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        // mock service id for webkms services
        serviceId: 'did:key:z6MkwZ7AXrDpuVi5duY2qvVSx1tBkGmVnmRjDvvwzoVnAzC4'
      };

      const {data, status} = await createMeter({meter, invocationSigner});

      status.should.equal(201);
      should.exist(data);
      should.exist(data.meter);

      // Use the secret seed of webkms service to generate capability
      // invocation key pair and use it to get the signer
      const seedMultibase = 'z1AWrfBoQx1mbiWBfWT7eksbtJf91v2pvEpwhoHDzezfaiH';
      const decoded1 = decodeSecretKeySeed({secretKeySeed: seedMultibase});
      const {methodFor} = await didKeyDriver.generate({seed: decoded1});
      const invocationCapabilityKeyPair = methodFor(
        {purpose: 'capabilityInvocation'});

      let err;
      let res;
      try {
        res = await getMeterUsage({
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
      } catch(e) {
        err = e;
      }
      should.exist(res);
      should.not.exist(err);
      res.status.should.equal(200);
      res.data.id.should.equal(data.meter.id);
      res.data.controller.should.equal(data.meter.controller);
      res.data.serviceId.should.equal(data.meter.serviceId);
      res.data.product.id.should.equal(data.meter.product.id);
      res.data.limits.should.deep.equal({
        compute: 10,
        storage: 10,
        attenuations: {
          mock: {modules: ['recommended']}
        }
      });
      should.exist(res.data.usage);
    });
    it('fail to update', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        // mock service id for webkms services
        serviceId: 'did:key:z6MkwZ7AXrDpuVi5duY2qvVSx1tBkGmVnmRjDvvwzoVnAzC4'
      };

      const {data, status} = await createMeter({meter, invocationSigner});

      status.should.equal(201);
      should.exist(data);
      should.exist(data.meter);

      // Use the secret seed of webkms service to generate capability
      // invocation key pair and use it to get the signer
      const seedMultibase = 'z1AWrfBoQx1mbiWBfWT7eksbtJf91v2pvEpwhoHDzezfaiH';
      const decoded1 = decodeSecretKeySeed({secretKeySeed: seedMultibase});
      const {methodFor} = await didKeyDriver.generate({seed: decoded1});
      const invocationCapabilityKeyPair = methodFor(
        {purpose: 'capabilityInvocation'});

      // Get meter usage

      const res = await getMeterUsage({
        meterId: data.meter.id,
        invocationSigner: invocationCapabilityKeyPair.signer()
      });

      should.exist(res);
      res.status.should.equal(200);
      should.exist(res.data.usage);

      // Update meter usage
      const updateMeter = {
        controller,
        product: {
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41'
        },
        serviceId: 'did:key:z6MkwZ7AXrDpuVi5duY2qvVSx1tBkGmVnmRjDvvwzoVnAzC4',
        sequence: res.data.sequence + 1,
        usage: {available: {storage: 200, compute: 150}}
      };
      let err;
      let result;
      try {
        result = await updateMeterUsage({
          meter: updateMeter,
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
      } catch(e) {
        err = e;
      }
      should.exist(err);
      should.not.exist(result);
      err.status.should.equal(400);
      err.data.type.should.equal('ValidationError');
    });
    it('reports and retrieves meter usage', async () => {
      const {id: controller, keys} = getAppIdentity();
      const invocationSigner = keys.capabilityInvocationKey.signer();

      const meter = {
        controller,
        product: {
          // mock ID for webkms service product
          id: 'urn:uuid:80a82316-e8c2-11eb-9570-10bf48838a41',
        },
        // mock service id for webkms services
        serviceId: 'did:key:z6MkwZ7AXrDpuVi5duY2qvVSx1tBkGmVnmRjDvvwzoVnAzC4',
        usage: {storage: 99, compute: 99}
      };

      const {data, status} = await createMeter({meter, invocationSigner});

      status.should.equal(201);
      should.exist(data);
      should.exist(data.meter);

      // Use the secret seed of webkms service to generate capability
      // invocation key pair and use it to get the signer
      const seedMultibase = 'z1AWrfBoQx1mbiWBfWT7eksbtJf91v2pvEpwhoHDzezfaiH';
      const decoded1 = decodeSecretKeySeed({secretKeySeed: seedMultibase});
      const {methodFor} = await didKeyDriver.generate({seed: decoded1});
      const invocationCapabilityKeyPair = methodFor(
        {purpose: 'capabilityInvocation'});

      // Get meter usage

      const res = await getMeterUsage({
        meterId: data.meter.id,
        invocationSigner: invocationCapabilityKeyPair.signer()
      });

      should.exist(res);
      res.status.should.equal(200);
      should.exist(res.data.usage);
      res.data.usage.storage.should.equal(0);
      res.data.usage.compute.should.equal(0);

      // report usage as the service associated with the meter
      const updateMeter = {
        id: 'ignored-body-id',
        sequence: res.data.sequence + 1,
        usage: {storage: 8, compute: 3}
      };
      let err;
      let result;
      try {
        result = await updateMeterUsage({
          meter: updateMeter,
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
      } catch(e) {
        err = e;
      }
      should.not.exist(err);
      should.exist(result);
      result.status.should.equal(204);

      let retry;
      let retryError;
      try {
        retry = await updateMeterUsage({
          meter: updateMeter,
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
      } catch(e) {
        retryError = e;
      }
      should.not.exist(retry);
      should.exist(retryError);
      retryError.status.should.equal(409);
      retryError.data.type.should.equal('InvalidStateError');

      const usageResult = await getMeterUsage({
        meterId: data.meter.id,
        invocationSigner: invocationCapabilityKeyPair.signer()
      });
      should.not.exist(usageResult.data.usage.sequence);
      usageResult.data.sequence.should.equal(updateMeter.sequence);
      usageResult.data.usage.storage.should.equal(8);
      usageResult.data.usage.compute.should.equal(3);
      should.not.exist(usageResult.data.usage.available);

      let invalidResult;
      let invalidError;
      try {
        invalidResult = await updateMeterUsage({
          meter: {
            sequence: usageResult.data.sequence + 1,
            usage: {storage: 2, compute: -1}
          },
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
      } catch(e) {
        invalidError = e;
      }
      should.not.exist(invalidResult);
      should.exist(invalidError);
      invalidError.status.should.equal(400);
      invalidError.data.type.should.equal('ValidationError');

      let unauthorizedResult;
      let unauthorizedError;
      try {
        unauthorizedResult = await updateMeterUsage({
          meter: {
            sequence: usageResult.data.sequence + 1,
            usage: {storage: 2, compute: 4}
          },
          meterId: data.meter.id,
          invocationSigner
        });
      } catch(e) {
        unauthorizedError = e;
      }
      should.not.exist(unauthorizedResult);
      should.exist(unauthorizedError);
      unauthorizedError.status.should.equal(403);

      const unchanged = await getMeterUsage({
        meterId: data.meter.id,
        invocationSigner: invocationCapabilityKeyPair.signer()
      });
      unchanged.data.usage.storage.should.equal(8);
      unchanged.data.usage.compute.should.equal(3);

      // Check the legacy field and precedence when both fields are supplied.
      const reports = [
        {storage: 8, operations: 4},
        {storage: 8, compute: 0, operations: 9}
      ];
      let sequence = unchanged.data.sequence;
      for(const usage of reports) {
        ++sequence;
        const report = await updateMeterUsage({
          meter: {sequence, usage},
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
        report.status.should.equal(204);
        const current = await getMeterUsage({
          meterId: data.meter.id,
          invocationSigner: invocationCapabilityKeyPair.signer()
        });
        current.data.usage.compute.should.equal(7);
      }
    });
  });
});
