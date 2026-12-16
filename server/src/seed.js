import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Runbook } from './models/Runbook.js';
import { Incident } from './models/Incident.js';

async function seed() {
  try {
    await connectDB(process.env.MONGODB_URI);
    console.log('Connected to MongoDB. Seeding demo data...');

    await Promise.all([
      User.deleteMany({ email: 'demo@pulseops.dev' }),
      Runbook.deleteMany({}),
      Incident.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash('password123', 10);
    const demoUser = await User.create({
      name: 'Rohan DevOps',
      email: 'demo@pulseops.dev',
      passwordHash,
      role: 'lead',
    });

    const runbooks = await Runbook.insertMany([
      {
        title: 'PostgreSQL Connection Pool Exhaustion',
        service: 'payments-api',
        summary: 'Mitigate connection pool saturation when active DB connections spike above 90%.',
        steps: [
          'Check active connections and idle-in-transaction queries via pg_stat_activity.',
          'Temporarily scale down non-critical background worker pods to free slots.',
          'Kill long-running queries exceeding 60s timeout if safe.',
          'Verify PgBouncer pool mode is set to transaction pooling and restart unhealthy pods.',
        ],
        tags: ['database', 'postgres', 'high-latency'],
        createdBy: demoUser._id,
      },
      {
        title: 'API Gateway 502 Bad Gateway Recovery',
        service: 'edge-gateway',
        summary: 'Diagnose and recover upstream target failures behind the cloud load balancer.',
        steps: [
          'Inspect ingress controller logs for upstream reset or timeout errors.',
          'Check target group health checks and recent deployment rollouts.',
          'Roll back the latest deployment revision if 5xx spike correlates with release time.',
          'Confirm error rate drops below 0.5% for 5 consecutive minutes.',
        ],
        tags: ['networking', 'gateway', '5xx'],
        createdBy: demoUser._id,
      },
      {
        title: 'Redis Cache Eviction Storm',
        service: 'session-store',
        summary: 'Handle sudden cache miss spikes and memory pressure on Redis cluster nodes.',
        steps: [
          'Check Redis INFO memory and evicted_keys metrics.',
          'Identify hot keys or missing TTLs using redis-cli --hotkeys.',
          'Enable read-replica traffic shifting or vertically scale cluster memory.',
          'Apply jittered TTLs to prevent synchronized cache expiration.',
        ],
        tags: ['redis', 'caching', 'memory'],
        createdBy: demoUser._id,
      },
    ]);

    const now = Date.now();
    await Incident.insertMany([
      {
        title: 'Elevated 502 errors on checkout gateway',
        description: 'Customers in ap-south-1 are seeing intermittent 502 responses after release v2.14.0.',
        service: 'edge-gateway',
        severity: 'SEV1',
        status: 'Investigating',
        assignee: 'Rohan DevOps',
        runbook: runbooks[1]._id,
        createdBy: demoUser._id,
        timeline: [
          {
            message: 'Incident created with severity SEV1 and status Open',
            type: 'status_change',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 35 * 60000),
          },
          {
            message: 'Status changed from Open to Investigating',
            type: 'status_change',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 25 * 60000),
          },
          {
            message: 'Confirmed 5xx spike started 4 minutes after v2.14.0 rollout. Preparing rollback.',
            type: 'action',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 12 * 60000),
          },
        ],
      },
      {
        title: 'Payments DB connection pool at 95% utilization',
        description: 'Latency on POST /v1/charges increased from 120ms to 2.4s due to DB pool queuing.',
        service: 'payments-api',
        severity: 'SEV2',
        status: 'Mitigated',
        assignee: 'Ananya SRE',
        runbook: runbooks[0]._id,
        createdBy: demoUser._id,
        timeline: [
          {
            message: 'Incident created with severity SEV2 and status Open',
            type: 'status_change',
            author: 'Ananya SRE',
            createdAt: new Date(now - 90 * 60000),
          },
          {
            message: 'Scaled down batch reconciliation workers; connection usage dropped to 62%.',
            type: 'action',
            author: 'Ananya SRE',
            createdAt: new Date(now - 45 * 60000),
          },
        ],
      },
      {
        title: 'Redis session cache eviction spike',
        description: 'Increased login re-prompts observed due to memory cap reached on primary shard.',
        service: 'session-store',
        severity: 'SEV3',
        status: 'Resolved',
        assignee: 'Rohan DevOps',
        runbook: runbooks[2]._id,
        createdAt: new Date(now - 240 * 60000),
        resolvedAt: new Date(now - 195 * 60000),
        createdBy: demoUser._id,
        timeline: [
          {
            message: 'Incident created with severity SEV3 and status Open',
            type: 'status_change',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 240 * 60000),
          },
          {
            message: 'Added missing 24h TTL on ephemeral token keys and expanded shard memory.',
            type: 'action',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 210 * 60000),
          },
          {
            message: 'Status changed from Mitigated to Resolved',
            type: 'status_change',
            author: 'Rohan DevOps',
            createdAt: new Date(now - 195 * 60000),
          },
        ],
      },
    ]);

    console.log('Seed complete!');
    console.log('Demo login -> Email: demo@pulseops.dev | Password: password123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
