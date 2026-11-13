import { verifyAggregates } from '../lib/mock/trades';
import { CURRENT_ADMIN_ID, SEED_USERS } from '../lib/mock/users';

function main() {
  console.log('Running seed verification...');
  const result = verifyAggregates();
  result.checks.forEach((c) => {
    const icon = c.pass ? '✓' : '✗';
    console.log(`${icon} ${c.name}: expected ${c.expected}, got ${c.actual}`);
  });
  const userChecks = [
    { name: 'Total users', expected: 53, actual: SEED_USERS.length, pass: SEED_USERS.length === 53 },
    {
      name: 'Current admin seed exists',
      expected: CURRENT_ADMIN_ID,
      actual: SEED_USERS.some((user) => user.id === CURRENT_ADMIN_ID && user.role === 'ADMIN') ? CURRENT_ADMIN_ID : 'missing',
      pass: SEED_USERS.some((user) => user.id === CURRENT_ADMIN_ID && user.role === 'ADMIN'),
    },
    {
      name: 'Two Demo Trader seed accounts',
      expected: 2,
      actual: SEED_USERS.filter((user) => user.name === 'Demo Trader').length,
      pass: SEED_USERS.filter((user) => user.name === 'Demo Trader').length === 2,
    },
    {
      name: 'No pending-review seed accounts',
      expected: 0,
      actual: SEED_USERS.filter((user) => user.status === 'PENDING').length,
      pass: SEED_USERS.every((user) => user.status !== 'PENDING'),
    },
  ];
  userChecks.forEach((check) => {
    const icon = check.pass ? '✓' : '✗';
    console.log(`${icon} ${check.name}: expected ${check.expected}, got ${check.actual}`);
  });
  if (result.passed && userChecks.every((check) => check.pass)) {
    console.log('\n✓ All seed checks passed!');
  } else {
    console.log('\n✗ Some seed checks FAILED');
    process.exit(1);
  }
}

main();
