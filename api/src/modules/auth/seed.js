import bcrypt from 'bcryptjs';
import { User } from './user.model.js';

// Demo accounts for reviewers. All use the password "demo1234".
export async function seedUsers() {
  const passwordHash = await bcrypt.hash('demo1234', 10);
  await Promise.all(
    ['alice', 'bob', 'carol'].map((name) =>
      User.updateOne({ email: `${name}@demo.test` }, { $setOnInsert: { passwordHash } }, { upsert: true }),
    ),
  );
}
