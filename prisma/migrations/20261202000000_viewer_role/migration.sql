-- Read-only demo role: can open every admin page, cannot change anything.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'VIEWER';
