import { closedWorkload } from '../lib/workload.js';
import { setup } from '../lib/setup.js';
import { closedThresholds } from '../lib/metrics.js';

export const options = {
  scenarios: {
    closed_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 3 },
        { duration: '40s', target: 5 },
        { duration: '20s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: closedThresholds,
};

export { setup };

export default function (data) {
  closedWorkload(data);
}
