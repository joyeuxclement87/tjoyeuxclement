-- Seed only the work-history items listed in the owner's CV.
-- Preserve any entries already added through Site settings.
update public.site_settings
set experience_entries = '[
  {
    "id": "global-engineering-agency-2025",
    "role": "Senior Graphic Designer",
    "organization": "GLOBAL ENGINEERING AGENCY",
    "period": "2025",
    "location": "",
    "description": ""
  },
  {
    "id": "heza-country-tours-2024",
    "role": "Senior Graphic Designer",
    "organization": "HEZA COUNTRY TOURS",
    "period": "2024",
    "location": "",
    "description": ""
  },
  {
    "id": "sign-engineering-ea-2023",
    "role": "Junior Graphic Designer",
    "organization": "SIGN ENGINEERING E.A",
    "period": "2023",
    "location": "",
    "description": ""
  }
]'::jsonb,
updated_at = now()
where id = 1
  and experience_entries = '[]'::jsonb;
