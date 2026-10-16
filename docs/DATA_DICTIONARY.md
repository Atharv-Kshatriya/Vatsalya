# VATSALYA Data Dictionary

Every column across all tables is classified under one of the four categories:
- **Public**: Safe for anonymous or unauthenticated access (e.g. system status, minimal village directory).
- **Internal**: Accessible to active staff/volunteers within assigned scope.
- **Sensitive**: Confidential personal data (e.g. child first name/alias, birth year, home language, caregiver name). Stored with strict RLS and encrypted locally when offline.
- **Restricted**: Highest sensitivity (urgent safety concern notes, consent revocation records). Only accessible to safeguarding leads or strictly audited actors.

---

## 1. `villages`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Village identifier |
| `name` | text | Internal | Village name |
| `block` | text | Internal | Taluka/Block |
| `district` | text | Internal | District |
| `created_at` | timestamptz | Internal | Record creation timestamp |

## 2. `profiles`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | References auth.users(id) |
| `full_name` | text | Internal | Volunteer / Coordinator full name |
| `phone` | text | Internal | Contact phone number |
| `role` | user_role | Internal | volunteer, coordinator, admin |
| `status` | account_status | Internal | pending, active, disabled |
| `safeguarding_lead` | boolean | Internal | Safeguarding flag |
| `conduct_signed_at` | timestamptz | Internal | Timestamp of code of conduct signing |
| `orientation_done_at` | timestamptz | Internal | Safeguarding orientation completion |
| `created_at` | timestamptz | Internal | Timestamp of account registration |

## 3. `volunteer_villages`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `profile_id` | uuid | Internal | User ID |
| `village_id` | uuid | Internal | Assigned village |

## 4. `consents`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Client-generated UUID |
| `village_id` | uuid | Internal | Village ID |
| `given_by` | text | Sensitive | 'parent' / 'guardian' / 'caregiver' |
| `given_by_name` | text | Sensitive | Caregiver name |
| `method` | consent_method | Sensitive | 'spoken' / 'written' / 'thumbprint' |
| `witness_name` | text | Sensitive | Required if thumbprint |
| `language` | text | Internal | Language used ('mr', 'en', 'hi') |
| `text_version` | text | Internal | e.g. 'v1' |
| `given_at` | timestamptz | Internal | Timestamp of consent |
| `withdrawn_at` | timestamptz | Restricted | Withdrawal timestamp (null if valid) |
| `created_by` | uuid | Internal | Profile ID of recording volunteer |

## 5. `households`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Client-generated UUID |
| `village_id` | uuid | Internal | Village ID |
| `consent_id` | uuid | Internal | Foreign key to consents |
| `created_by` | uuid | Internal | Profile ID |
| `created_at` | timestamptz | Internal | Timestamp |

## 6. `groups`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Group ID |
| `village_id` | uuid | Internal | Village ID |
| `name` | text | Internal | Group name |
| `volunteer_id` | uuid | Internal | Assigned volunteer |
| `session_minutes` | int | Internal | 30, 45, or 60 |
| `teaching_days` | int[] | Internal | e.g. {1,2,3,4,5} |
| `materials` | text | Internal | 'none', 'slate', 'cards' |
| `language` | text | Internal | Group instruction language |
| `created_at` | timestamptz | Internal | Timestamp |

## 7. `children`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Client-generated UUID |
| `household_id` | uuid | Internal | Household ID |
| `village_id` | uuid | Internal | Village ID |
| `consent_id` | uuid | Internal | Consent ID |
| `first_name` | text | Sensitive | First name or alias ONLY. No surnames. |
| `birth_year` | int | Sensitive | Birth year (between 2005 and 2030) |
| `home_language` | text | Sensitive | Home language |
| `group_id` | uuid | Internal | Assigned group ID |
| `status` | text | Internal | 'active', 'moved', 'withdrawn' |
| `case_code` | text | Internal | Random 10-char hex for anonymous QR/passport |
| `created_by` | uuid | Internal | Profile ID |
| `created_at` | timestamptz | Internal | Timestamp |
| `updated_at` | timestamptz | Internal | Timestamp |
| `version` | int | Internal | Optimistic concurrency version |

## 8. `migration_events`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Event UUID |
| `village_id` | uuid | Internal | Village ID |
| `household_id` | uuid | Internal | Household ID |
| `child_id` | uuid | Internal | Child ID |
| `origin` | text | Sensitive | Origin location text |
| `destination` | text | Sensitive | Destination location text |
| `period_text` | text | Internal | Approximate period (e.g. Nov-Mar) |
| `reason` | text | Internal | Reason (e.g. seasonal brick kiln) |
| `verification` | verification_state | Internal | verified / reported / unverified / unknown |
| `recorded_by` | uuid | Internal | Volunteer profile ID |
| `created_at` | timestamptz | Internal | Timestamp |

## 9. `skills` & `lessons`
| Table | Column | Type | Classification | Notes |
|---|---|---|---|---|
| `skills` | all columns | mixed | Internal | Curriculum skills ladder |
| `lessons` | all columns | mixed | Internal | Scripted lesson cards and fillers |

## 10. `assessments`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `id` | uuid | Internal | Assessment UUID |
| `child_id` | uuid | Internal | Child ID |
| `subject` | subject_t | Internal | 'reading' / 'maths' |
| `level` | int | Internal | 0 to 3 |
| `kind` | text | Internal | 'baseline' / 'recheck' |
| `assessed_by` | uuid | Internal | Profile ID |
| `assessed_at` | timestamptz | Internal | Timestamp |

## 11. `session_plans`, `sessions`, `attendance`, `child_skill_progress`
All columns are **Internal** scoped strictly by assigned village.

## 12. `urgent_concerns` & `urgent_events`
| Column | Type | Classification | Notes |
|---|---|---|---|
| `description` | text | Restricted | Incident summary (minimal, no child name) |
| `family_contact_hint` | text | Restricted | Reach hint |
| All other columns | mixed | Restricted | Scoped to raiser and safeguarding lead |
