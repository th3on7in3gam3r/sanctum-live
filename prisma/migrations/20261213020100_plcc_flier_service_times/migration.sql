-- Dec 12 2026: service times from PLCC's official Weekly Programs & Services flier.
UPDATE "ServiceTime" SET "closes" = '20:00', "endLabel" = '8:00 p.m.'
  WHERE "name" = 'Wednesday Upper Room Service';
UPDATE "ServiceTime" SET "closes" = '16:00', "endLabel" = '4:00 p.m.'
  WHERE "name" = 'Wednesday Evangelism Outreach';
-- Rename only where the organization doesn't already have a "New Life Class" row.
UPDATE "ServiceTime" st SET "name" = 'New Life Class', "closes" = '09:30', "endLabel" = '9:30 a.m.'
  WHERE st."name" = 'New Members & New Believers'
    AND NOT EXISTS (SELECT 1 FROM "ServiceTime" o WHERE o."organizationId" = st."organizationId" AND o."name" = 'New Life Class');
UPDATE "ServiceTime" SET "note" = 'Monday to Friday, on TikTok. With Ps. GraceLove Hiire.'
  WHERE "name" = 'Daily Morning Glory';
UPDATE "ServiceTime" SET "note" = 'Monday to Friday, on TikTok.'
  WHERE "name" = 'Lunch Hour Service';
UPDATE "ServiceTime" SET "note" = 'Every night, on Microsoft Teams.'
  WHERE "name" = 'Midnight Watch';
UPDATE "ServiceTime" SET "note" = 'At the beginning and end of every month.', "isPlaceholder" = false
  WHERE "name" = 'Monthly overnight prayer';
