-- Marketplace Revision 1.1 boundary A.
-- This migration name is retained because Neon development already recorded a
-- failed attempt under this exact name. After guarded development-only recovery,
-- it is reapplied with a new checksum as enum-only SQL.
-- PostgreSQL must commit this value before a later migration can use it.
ALTER TYPE "MemberCommerceTier" ADD VALUE IF NOT EXISTS 'MB' BEFORE 'MC';
