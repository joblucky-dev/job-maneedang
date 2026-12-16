# Rollback

The application can be rolled back while leaving `mdg_member_code_seq` in place. This is the safe production rollback because an allocated sequence value is a permanent identity reference and must never be reused.

Dropping the sequence is permitted only in an isolated/test database, or before any environment has allocated a value from it:

```sql
DROP SEQUENCE "mdg_member_code_seq";
```

Do not lower or reset the sequence after any allocation, including an allocation made by a transaction that later rolled back.
