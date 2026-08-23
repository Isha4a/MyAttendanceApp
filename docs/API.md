# API Reference

Base URL: `http://localhost:4000/api`
Auth: `Authorization: Bearer <JWT>` on every route except `/auth/*`.

## Auth
| Method | Path | Role | Body | Notes |
|---|---|---|---|---|
| POST | `/auth/register` | public | `{name, email, password, role, rollNumber?}` | `role` ∈ STUDENT/TEACHER/ADMIN |
| POST | `/auth/login` | public | `{email, password}` | returns `{token, user}` |

## Teacher
| Method | Path | Role | Body | Notes |
|---|---|---|---|---|
| POST | `/teacher/sessions` | TEACHER | `{courseId, scheduledAt, isDoubleLab?}` | Creates a session, roster defaults to PRESENT (FR-2.1) |
| POST | `/teacher/sessions/:sessionId/attendance` | TEACHER | `{records: [{studentId, status}]}` | Commits roll call, pushes live updates (FR-2.2) |

## Student
| Method | Path | Role | Notes |
|---|---|---|---|
| GET | `/student/me/attendance` | STUDENT | Returns per-course `{present, total, predictor}` — predictor is holiday-aware (FR-3) |

## Admin
| Method | Path | Role | Body | Notes |
|---|---|---|---|---|
| GET | `/admin/holidays` | ADMIN | — | List official holidays |
| POST | `/admin/holidays` | ADMIN | `{date, description}` | FR-4.1 |
| DELETE | `/admin/holidays/:id` | ADMIN | — | FR-4.1 |
| PATCH | `/admin/attendance/:attendanceRecordId` | ADMIN | `{newStatus, reason}` | Manual override, logged to AuditLog (FR-4.2) — `reason` is mandatory |
| GET | `/admin/audit-logs` | ADMIN | — | Full override history |

## WebSocket events (Socket.io)
Connect with `auth: { token: <JWT> }`.

| Event | Direction | Payload | Notes |
|---|---|---|---|
| `join-course` | client → server | `courseId` | Subscribe to a course room |
| `attendance:update` | server → client | `{studentId, courseId, percentage, status}` | Pushed to the specific student's room after a roll call (NFR-2) |
| `roster:refreshed` | server → course room | `{courseId, count}` | Informational, e.g. for a live "N students marked" teacher view |

## Example: login → fetch predictor
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"aisha@my-attendance.dev","password":"Student@123"}'

curl http://localhost:4000/api/student/me/attendance \
  -H "Authorization: Bearer <token from above>"
```
