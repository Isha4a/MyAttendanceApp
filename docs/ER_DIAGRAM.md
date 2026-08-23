# Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ COURSE : "teaches (if TEACHER)"
    USER ||--o{ ENROLLMENT : "enrolls (if STUDENT)"
    USER ||--o{ ATTENDANCE_RECORD : "is marked in"
    USER ||--o{ CLASS_SESSION : "creates (if TEACHER)"
    USER ||--o{ AUDIT_LOG : "performs (if ADMIN)"
    COURSE ||--o{ ENROLLMENT : has
    COURSE ||--o{ CLASS_SESSION : schedules
    CLASS_SESSION ||--o{ ATTENDANCE_RECORD : produces
    ATTENDANCE_RECORD ||--o{ AUDIT_LOG : "overridden via"

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        string role "STUDENT|TEACHER|ADMIN"
        string rollNumber UK "nullable"
    }
    COURSE {
        string id PK
        string code UK
        string name
        string teacherId FK
    }
    ENROLLMENT {
        string id PK
        string studentId FK
        string courseId FK
    }
    HOLIDAY {
        string id PK
        date date UK
        string description
    }
    CLASS_SESSION {
        string id PK
        string courseId FK
        string teacherId FK
        datetime scheduledAt
        string status "SCHEDULED|COMPLETED|CANCELLED"
        bool isDoubleLab
    }
    ATTENDANCE_RECORD {
        string id PK
        string sessionId FK
        string studentId FK
        string status "PRESENT|ABSENT|LATE"
        datetime markedAt
        string overriddenBy "nullable"
        string overrideReason "nullable"
    }
    AUDIT_LOG {
        string id PK
        string adminId FK
        string attendanceRecordId FK
        string action
        string previousStatus
        string newStatus
        string reason
        datetime timestamp
    }
```

Paste this into [mermaid.live](https://mermaid.live) or view it directly on
GitHub, which renders ```mermaid code blocks natively.
