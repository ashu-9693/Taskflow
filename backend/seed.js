const bcrypt = require('bcryptjs');
const { getDb } = require('./db/database');

async function seed() {
  const db = getDb();

  const adminHash = await bcrypt.hash('admin123', 10);
  const memberHash = await bcrypt.hash('member123', 10);

  const admin = db.prepare('INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)').run(
    'Ashutosh Admin', 'admin@demo.com', adminHash, 'admin',
    'https://ui-avatars.com/api/?name=Ashutosh+Admin&background=ff6b00&color=fff&bold=true'
  );

  const member1 = db.prepare('INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)').run(
    'Rahul Member', 'member@demo.com', memberHash, 'member',
    'https://ui-avatars.com/api/?name=Rahul+Member&background=00d4ff&color=fff&bold=true'
  );

  const member2 = db.prepare('INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)').run(
    'Priya Sharma', 'jordan@demo.com', await bcrypt.hash('demo123', 10), 'member',
    'https://ui-avatars.com/api/?name=Priya+Sharma&background=ec4899&color=fff&bold=true'
  );

  const p1 = db.prepare('INSERT INTO projects (name, description, color, owner_id) VALUES (?, ?, ?, ?)').run(
    'Campus Portal Upgrade', 'Improve dashboard, task tracking, and user experience', '#ff6b00', admin.lastInsertRowid
  );

  const p2 = db.prepare('INSERT INTO projects (name, description, color, owner_id) VALUES (?, ?, ?, ?)').run(
    'Student Task Manager', 'Add reminders, priority filters, role-based access, and dark mode', '#00d4ff', admin.lastInsertRowid
  );

  const am = db.prepare('INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)');

  [p1, p2].forEach(p => {
    am.run(p.lastInsertRowid, admin.lastInsertRowid, 'admin');
    am.run(p.lastInsertRowid, member1.lastInsertRowid, 'member');
  });

  am.run(p1.lastInsertRowid, member2.lastInsertRowid, 'member');

  const today = new Date();
  const d = (n) => new Date(today.getTime() + n * 86400000).toISOString().split('T')[0];

  const it = db.prepare(
    'INSERT INTO tasks (title, description, status, priority, project_id, assignee_id, reporter_id, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const t1 = it.run(
    'Create new dashboard layout',
    'Design a clean and responsive dashboard for task overview',
    'done',
    'high',
    p1.lastInsertRowid,
    member2.lastInsertRowid,
    admin.lastInsertRowid,
    d(-5)
  );

  const t2 = it.run(
    'Update UI theme colors',
    'Replace default colors with orange and cyan based custom theme',
    'in_progress',
    'urgent',
    p1.lastInsertRowid,
    member1.lastInsertRowid,
    admin.lastInsertRowid,
    d(3)
  );

  const t3 = it.run(
    'Write project introduction content',
    'Prepare short project description for presentation and report',
    'todo',
    'medium',
    p1.lastInsertRowid,
    member2.lastInsertRowid,
    admin.lastInsertRowid,
    d(7)
  );

  const t4 = it.run(
    'Check mobile responsiveness',
    'Test layout on mobile, tablet, and desktop screens',
    'review',
    'medium',
    p1.lastInsertRowid,
    member1.lastInsertRowid,
    admin.lastInsertRowid,
    d(-1)
  );

  it.run(
    'Add notification placeholder',
    null,
    'todo',
    'low',
    p1.lastInsertRowid,
    null,
    admin.lastInsertRowid,
    d(14)
  );

  const t6 = it.run(
    'Improve task filtering',
    'Add filtering by priority, status, and assigned member',
    'in_progress',
    'urgent',
    p2.lastInsertRowid,
    member1.lastInsertRowid,
    admin.lastInsertRowid,
    d(2)
  );

  it.run(
    'Add secure login flow',
    'Improve login validation and session handling',
    'todo',
    'high',
    p2.lastInsertRowid,
    member1.lastInsertRowid,
    admin.lastInsertRowid,
    d(5)
  );

  it.run(
    'Complete dark mode polish',
    'Improve dark mode colors and button visibility',
    'review',
    'medium',
    p2.lastInsertRowid,
    admin.lastInsertRowid,
    admin.lastInsertRowid,
    d(1)
  );

  it.run(
    'Optimize frontend loading',
    'Improve loading speed and reduce unnecessary rendering',
    'done',
    'high',
    p2.lastInsertRowid,
    admin.lastInsertRowid,
    admin.lastInsertRowid,
    d(-3)
  );

  const ic = db.prepare('INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)');

  ic.run(
    t2.lastInsertRowid,
    admin.lastInsertRowid,
    'Please keep the UI clean and make the dashboard look different from the default version.'
  );

  ic.run(
    t2.lastInsertRowid,
    member1.lastInsertRowid,
    'Theme update started. I am changing cards, buttons, and dashboard colors.'
  );

  ic.run(
    t6.lastInsertRowid,
    member1.lastInsertRowid,
    'Filtering logic is being improved for better task management.'
  );

  ic.run(
    t4.lastInsertRowid,
    member2.lastInsertRowid,
    'Mobile responsiveness checked. Some spacing fixes are still needed.'
  );

  console.log('✅ Custom demo data seeded!');
  console.log('   admin@demo.com / admin123');
  console.log('   member@demo.com / member123');
  console.log('   jordan@demo.com / demo123');
}

module.exports = seed;

if (require.main === module) {
  const { initDb } = require('./db/database');

  initDb()
    .then(seed)
    .then(() => process.exit(0))
    .catch(e => {
      console.error(e);
      process.exit(1);
    });
}