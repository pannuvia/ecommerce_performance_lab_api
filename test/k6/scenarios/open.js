import { openWorkload } from '../lib/workload.js';
import { setup } from '../lib/setup.js';
import { thresholds } from '../lib/metrics.js';

export const options = {
  scenarios: {
    open_load: {
      executor: 'constant-arrival-rate',
      rate: Number(__ENV.RATE || 2),
      timeUnit: '1s',
      duration: __ENV.DURATION || '1m',
      preAllocatedVUs: Number(__ENV.PREALLOCATED_VUS || 5),
      maxVUs: Number(__ENV.MAX_VUS || 20),
    },
  },
  thresholds: thresholds,
};

export { setup };

export default function (data) {
  openWorkload(data);
}
