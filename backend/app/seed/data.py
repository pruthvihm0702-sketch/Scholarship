from datetime import datetime, date

AUTHORITIES_DATA = [
    {
        "code": "KA-SSP",
        "name": "State Scholarship Portal (SSP), Government of Karnataka",
        "level": "State",
        "state": "Karnataka",
        "portal_url": "https://ssp.postmatric.karnataka.gov.in/",
        "description": "Unified Karnataka State portal for post-matric fee reimbursement and welfare scholarships administered by Social Welfare, Tribal Welfare, BCWD, and Minorities Welfare departments.",
        "contact_email": "postmatrichelp@karnataka.gov.in",
        "helpline_number": "1902 / 080-35254757"
    },
    {
        "code": "GOI-NSP",
        "name": "National Scholarship Portal (NSP), Government of India",
        "level": "Central",
        "state": "All-India",
        "portal_url": "https://scholarships.gov.in/",
        "description": "Mission Mode Project under the Digital India initiative providing a single common electronic platform for implementing various central scholarship schemes.",
        "contact_email": "helpdesk@nsp.gov.in",
        "helpline_number": "0120-6619540"
    },
    {
        "code": "AICTE-GOI",
        "name": "All India Council for Technical Education (AICTE)",
        "level": "Central",
        "state": "All-India",
        "portal_url": "https://www.aicte-india.org/",
        "description": "Statutory body and a national-level council for technical education under the Department of Higher Education, Ministry of Education, Government of India.",
        "contact_email": "pragati@aicte-india.org",
        "helpline_number": "011-29581333"
    },
    {
        "code": "DST-INSPIRE",
        "name": "Department of Science and Technology (DST), Ministry of Science and Technology",
        "level": "Central",
        "state": "All-India",
        "portal_url": "https://online-inspire.gov.in/",
        "description": "Government of India department responsible for fostering scientific and technological inquiry, basic science education, and research grants.",
        "contact_email": "inspire.prog-dst@nic.in",
        "helpline_number": "0120-4676260"
    },
    {
        "code": "DEPWD-MSJE",
        "name": "Department of Empowerment of Persons with Disabilities, MSJE",
        "level": "Central",
        "state": "All-India",
        "portal_url": "https://disabilityaffairs.gov.in/",
        "description": "Administers scholarship schemes for students with disabilities to pursue higher education and technical courses across India.",
        "contact_email": "scholarship-depwd@gov.in",
        "helpline_number": "011-24369054"
    }
]

SCHEMES_DATA = [
    {
        "code": "KA-SSP-SCST-POSTMATRIC",
        "authority_code": "KA-SSP",
        "title": "Post-Matric Scholarship for SC/ST Students (SSP Karnataka)",
        "short_description": "Comprehensive fee reimbursement and maintenance allowance for Scheduled Caste (SC) and Scheduled Tribe (ST) students in Karnataka pursuing post-matric courses.",
        "full_description": "The Social Welfare and Tribal Welfare Departments of Karnataka provide 100% tuition and laboratory fee concessions alongside monthly maintenance allowance for SC/ST students studying in recognized institutions within Karnataka.",
        "scheme_type": "State",
        "state": "Karnataka",
        "education_level": "Post-Matric (Class 11-12), Undergraduate (UG), Postgraduate (PG), Diploma / Polytechnic, Ph.D / Research",
        "target_categories": "SC, ST",
        "gender_eligibility": "All",
        "max_annual_income": 250000.0,
        "min_percentage": None,
        "benefit_type": "Composite",
        "max_benefit_amount": 65000.0,
        "benefit_summary": "100% course tuition fee waiver + monthly maintenance allowance of ₹1,200 to ₹3,500 based on course and hostel status.",
        "application_status": "open",
        "application_start_date": date(2025, 7, 1),
        "application_end_date": date(2026, 3, 31),
        "academic_year": "2025-2026",
        "official_application_url": "https://ssp.postmatric.karnataka.gov.in/",
        "official_source_url": "https://sw.karnataka.gov.in/",
        "official_guidelines_url": "https://sw.karnataka.gov.in/storage/pdf-files/SSP_Guidelines_2024.pdf",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 15, 10, 0, 0),
        "verifier_notes": "Verified against Karnataka Social Welfare Department official portal notification and SSP guidelines.",
        "exclusions": "Students who are already in full-time government employment or receiving concurrent duplicate tuition reimbursement from another scheme.",
        "application_steps": "1. Obtain Caste & Income Certificate RD number from Nadakacheri.\n2. Ensure Aadhaar is seeded to your active bank account for DBT.\n3. Register with Student SATS ID or E-Attestation of study certificate.\n4. Complete and submit application on SSP portal.",
        "benefits": [
            {
                "title": "Full Tuition & Mandatory College Fees Reimbursement",
                "benefit_type": "Tuition Fee Waiver",
                "amount": 50000.0,
                "frequency": "Per Annum",
                "description": "Directly paid to the academic institution or refunded via DBT as per government fee structure."
            },
            {
                "title": "Hostel & Maintenance Allowance",
                "benefit_type": "Maintenance Allowance",
                "amount": 15000.0,
                "frequency": "Per Annum",
                "description": "Monthly allowance credited to student's Aadhaar-seeded bank account."
            }
        ],
        "documents": [
            {
                "document_name": "Caste & Sub-Caste Certificate (RD Number)",
                "description": "Issued by Karnataka Revenue Department (Nadakacheri)",
                "is_mandatory": True,
                "issuing_authority": "Revenue Department, Tahsildar"
            },
            {
                "document_name": "Annual Family Income Certificate",
                "description": "Reflecting gross family income of not more than ₹2.5 Lakhs",
                "is_mandatory": True,
                "issuing_authority": "Revenue Department, Tahsildar"
            },
            {
                "document_name": "College Admission Fee Receipt & Study Certificate",
                "description": "E-attested by the college e-attestation officer",
                "is_mandatory": True,
                "issuing_authority": "College Principal / Registrar"
            },
            {
                "document_name": "Aadhaar Linked Bank Account Details",
                "description": "NPCI mapper active status verified",
                "is_mandatory": True,
                "issuing_authority": "Bank / UIDAI"
            }
        ],
        "rules": [
            {
                "field_name": "domicile_state",
                "operator": "in",
                "target_value": '["Karnataka"]',
                "is_mandatory": True,
                "criterion_name": "Karnataka Domicile",
                "description": "Student must be a resident of Karnataka.",
                "failure_message": "Applicant domicile must be Karnataka for SSP State Post-Matric scheme.",
                "missing_message": "Domicile state is required to evaluate SSP eligibility.",
                "source_reference": "SSP Guidelines Section 2.1",
                "rule_order": 1
            },
            {
                "field_name": "social_category",
                "operator": "in",
                "target_value": '["SC", "ST"]',
                "is_mandatory": True,
                "criterion_name": "Social Category (SC/ST)",
                "description": "Must belong to Scheduled Caste (SC) or Scheduled Tribe (ST).",
                "failure_message": "This scheme is exclusively reserved for SC and ST students.",
                "missing_message": "Social category is required to verify caste eligibility.",
                "source_reference": "SSP Guidelines Section 3",
                "rule_order": 2
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "250000",
                "is_mandatory": True,
                "criterion_name": "Family Income Ceiling",
                "description": "Total annual family income must not exceed ₹2,50,000.",
                "failure_message": "Annual family income exceeds the maximum threshold of ₹2,50,000.",
                "missing_message": "Annual family income is required to verify economic ceiling.",
                "source_reference": "Government Order SWD 115 SMW 2017",
                "rule_order": 3
            }
        ]
    },
    {
        "code": "KA-SSP-OBC-POSTMATRIC",
        "authority_code": "KA-SSP",
        "title": "Post-Matric Scholarship for Backward Classes (SSP Karnataka)",
        "short_description": "Fee concession and scholarship for eligible Other Backward Classes (OBC: Category 1, 2A, 3A, 3B) students studying in Karnataka.",
        "full_description": "Administered by the Department of Backward Classes Welfare (BCWD), Karnataka, this scheme offers fee exemptions and Vidyasiri / food-and-hostel maintenance stipends to eligible OBC students.",
        "scheme_type": "State",
        "state": "Karnataka",
        "education_level": "Post-Matric (Class 11-12), Undergraduate (UG), Postgraduate (PG), Diploma / Polytechnic",
        "target_categories": "OBC",
        "gender_eligibility": "All",
        "max_annual_income": 250000.0,
        "min_percentage": None,
        "benefit_type": "Direct Benefit Transfer",
        "max_benefit_amount": 25000.0,
        "benefit_summary": "Tuition fee reimbursement as per government rates + Vidyasiri stipend (₹1,500/month for 10 months for hostellers).",
        "application_status": "open",
        "application_start_date": date(2025, 8, 1),
        "application_end_date": date(2026, 3, 31),
        "academic_year": "2025-2026",
        "official_application_url": "https://ssp.postmatric.karnataka.gov.in/",
        "official_source_url": "https://bcwd.karnataka.gov.in/",
        "official_guidelines_url": "https://bcwd.karnataka.gov.in/info-2/Scholarship+Schemes/en",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 10, 11, 30, 0),
        "verifier_notes": "Official rules verified from BCWD Karnataka notification.",
        "exclusions": "Students whose parents are government employees in Group A or B cadre.",
        "application_steps": "1. Verify OBC Category certificate RD number.\n2. Submit income certificate under ₹2.5 Lakh (Cat 1) or ₹1.0 Lakh (2A/3A/3B).\n3. Complete registration on SSP portal.",
        "benefits": [
            {
                "title": "Vidyasiri / Food & Accommodation Stipend",
                "benefit_type": "Maintenance Allowance",
                "amount": 15000.0,
                "frequency": "Per Annum",
                "description": "₹1,500 per month for up to 10 months for students not residing in departmental hostels."
            },
            {
                "title": "Post-Matric Fee Concession",
                "benefit_type": "Tuition Fee Waiver",
                "amount": 10000.0,
                "frequency": "Per Annum",
                "description": "Government-notified fee waiver directly adjusted with institution."
            }
        ],
        "documents": [
            {
                "document_name": "OBC Caste Certificate (RD Number)",
                "description": "Category 1, 2A, 2B, 3A, or 3B issued by Revenue Department",
                "is_mandatory": True,
                "issuing_authority": "Tahsildar"
            },
            {
                "document_name": "Income Certificate",
                "description": "Income below threshold",
                "is_mandatory": True,
                "issuing_authority": "Tahsildar"
            }
        ],
        "rules": [
            {
                "field_name": "domicile_state",
                "operator": "in",
                "target_value": '["Karnataka"]',
                "is_mandatory": True,
                "criterion_name": "Karnataka Domicile",
                "description": "Student must have domicile in Karnataka.",
                "failure_message": "Applicant must reside in Karnataka for BCWD schemes.",
                "missing_message": "Domicile state is required to evaluate eligibility.",
                "source_reference": "BCWD Circular Section 1",
                "rule_order": 1
            },
            {
                "field_name": "social_category",
                "operator": "in",
                "target_value": '["OBC"]',
                "is_mandatory": True,
                "criterion_name": "OBC Category",
                "description": "Must belong to Backward Classes (OBC).",
                "failure_message": "This scheme requires membership in recognized Backward Classes (OBC).",
                "missing_message": "Social category is required.",
                "source_reference": "BCWD Guidelines Section 2",
                "rule_order": 2
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "250000",
                "is_mandatory": True,
                "criterion_name": "Income Threshold",
                "description": "Family income must not exceed ₹2,50,000 per annum.",
                "failure_message": "Annual family income exceeds ₹2,50,000 threshold.",
                "missing_message": "Family income is required to verify income bracket.",
                "source_reference": "BCWD Government Order 2024",
                "rule_order": 3
            }
        ]
    },
    {
        "code": "CENTRAL-NSP-CSSS",
        "authority_code": "GOI-NSP",
        "title": "Central Sector Scheme of Scholarship for College and University Students (PM-USP)",
        "short_description": "Merit-cum-means scholarship for top-percentile Class 12 passed students pursuing regular degree courses in higher education.",
        "full_description": "The Ministry of Education, Government of India, provides 82,000 fresh scholarships every year (allocated 50% for boys and 50% for girls) to meritorious students who scored above the 80th percentile in their Class 12 board examinations and are enrolled in regular graduate courses.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Undergraduate (UG), Postgraduate (PG)",
        "target_categories": "General, OBC, SC, ST, EWS, Minority",
        "gender_eligibility": "All",
        "max_annual_income": 450000.0,
        "min_percentage": 80.0,
        "benefit_type": "Direct Benefit Transfer",
        "max_benefit_amount": 20000.0,
        "benefit_summary": "₹12,000 per annum for 1st-3rd year of undergraduate studies; ₹20,000 per annum for postgraduate studies.",
        "application_status": "open",
        "application_start_date": date(2025, 7, 15),
        "application_end_date": date(2026, 1, 31),
        "academic_year": "2025-2026",
        "official_application_url": "https://scholarships.gov.in/",
        "official_source_url": "https://www.education.gov.in/higher_education",
        "official_guidelines_url": "https://scholarships.gov.in/public/schemeGuidelines/Guidelines_DOHE_CSSS.pdf",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 20, 15, 0, 0),
        "verifier_notes": "Verified against NSP portal published PM-USP guidelines by Ministry of Education.",
        "exclusions": "Students pursuing distance education, correspondence courses, diploma courses, or receiving any other central scholarship.",
        "application_steps": "1. Verify you are above the 80th percentile cut-off list released by your 12th board.\n2. Register on NSP portal (OTR registration).\n3. Fill CSSS application with college AISHE code and upload marksheet.\n4. Institute verifies application online.",
        "benefits": [
            {
                "title": "Undergraduate Level Annual Scholarship",
                "benefit_type": "Direct Benefit Transfer",
                "amount": 12000.0,
                "frequency": "Per Annum",
                "description": "₹12,000 per annum for each of the first 3 years of undergraduate study."
            },
            {
                "title": "Postgraduate Level Annual Scholarship",
                "benefit_type": "Direct Benefit Transfer",
                "amount": 20000.0,
                "frequency": "Per Annum",
                "description": "₹20,000 per annum for 4th and 5th year / 2-year postgraduate program."
            }
        ],
        "documents": [
            {
                "document_name": "Class 12 Passing Marksheet",
                "description": "Showing marks above 80th percentile of relevant state board / CBSE",
                "is_mandatory": True,
                "issuing_authority": "School Examination Board"
            },
            {
                "document_name": "Annual Family Income Certificate",
                "description": "Income below ₹4.50 Lakhs per annum",
                "is_mandatory": True,
                "issuing_authority": "Revenue Authority / Tahsildar"
            },
            {
                "document_name": "College Bonafide Certificate",
                "description": "Enrolled in regular undergraduate degree course",
                "is_mandatory": True,
                "issuing_authority": "College Registrar / Principal"
            }
        ],
        "rules": [
            {
                "field_name": "education_level",
                "operator": "in",
                "target_value": '["Undergraduate (UG)", "Postgraduate (PG)"]',
                "is_mandatory": True,
                "criterion_name": "Eligible Education Level",
                "description": "Must be pursuing a regular undergraduate or postgraduate degree program.",
                "failure_message": "CSSS is strictly for students pursuing regular UG or PG degree courses.",
                "missing_message": "Education level is required to check PM-USP CSSS eligibility.",
                "source_reference": "NSP Guidelines Clause 2(a)",
                "rule_order": 1
            },
            {
                "field_name": "marks_percentage",
                "operator": "greater_than_or_equal",
                "target_value": "80",
                "is_mandatory": True,
                "criterion_name": "Qualifying Marks (80th Percentile)",
                "description": "Must have scored at least 80% (top 20th percentile) in Class 12 board examinations.",
                "failure_message": "Class 12 marks percentage is below the 80% requirement for CSSS merit cut-off.",
                "missing_message": "Class 12 marks percentage is required to verify merit standing.",
                "source_reference": "NSP Guidelines Clause 2(b)",
                "rule_order": 2
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "450000",
                "is_mandatory": True,
                "criterion_name": "Family Income Cap",
                "description": "Gross family annual income must not exceed ₹4,50,000.",
                "failure_message": "Family income exceeds the ₹4,50,000 threshold for PM-USP.",
                "missing_message": "Annual family income is required to determine eligibility.",
                "source_reference": "NSP Guidelines Clause 2(c)",
                "rule_order": 3
            }
        ]
    },
    {
        "code": "CENTRAL-AICTE-PRAGATI",
        "authority_code": "AICTE-GOI",
        "title": "AICTE Pragati Scholarship Scheme for Girl Students",
        "short_description": "Empowerment scheme awarding ₹50,000 per year to girl students admitted to first or second year AICTE approved degree/diploma courses.",
        "full_description": "Administered by the All India Council for Technical Education (AICTE), Pragati scheme awards up to 10,000 girl students per year pursuing technical education (B.E./B.Tech/Pharmacy/Architecture or Polytechnic Diploma). Up to two girls per family are eligible.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Undergraduate (UG), Diploma / Polytechnic",
        "target_categories": "General, OBC, SC, ST, EWS, Minority",
        "gender_eligibility": "Female",
        "max_annual_income": 800000.0,
        "min_percentage": None,
        "benefit_type": "Direct Benefit Transfer",
        "max_benefit_amount": 50000.0,
        "benefit_summary": "₹50,000 per annum lump sum contingency grant for college fees, computer, books, software, and equipment.",
        "application_status": "open",
        "application_start_date": date(2025, 8, 1),
        "application_end_date": date(2026, 2, 28),
        "academic_year": "2025-2026",
        "official_application_url": "https://scholarships.gov.in/",
        "official_source_url": "https://www.aicte-india.org/schemes/students-development-schemes/Pragati",
        "official_guidelines_url": "https://www.aicte-india.org/sites/default/files/pragati-guidelines.pdf",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 18, 14, 0, 0),
        "verifier_notes": "Verified against official AICTE Pragati guidelines 2024-25.",
        "exclusions": "Girl students who have exceeded the 2-girls-per-family limit or studying in unapproved technical institutions.",
        "application_steps": "1. Student must be admitted into 1st year (or 2nd year through Lateral Entry) of an AICTE approved technical degree/diploma course.\n2. Register on NSP portal.\n3. Institutional nodal officer validates admission.",
        "benefits": [
            {
                "title": "Annual Contingency & Study Grant",
                "benefit_type": "Direct Benefit Transfer",
                "amount": 50000.0,
                "frequency": "Per Annum",
                "description": "Lump sum grant of ₹50,000 per annum for tuition fees, laptop, stationery, and hostel fees."
            }
        ],
        "documents": [
            {
                "document_name": "AICTE College Admission Proof & Allotment Letter",
                "description": "Proof of centralized admission or institute confirmation in AICTE approved program",
                "is_mandatory": True,
                "issuing_authority": "State CET Cell / Institute Principal"
            },
            {
                "document_name": "Family Income Certificate",
                "description": "Income not exceeding ₹8,00,000 per annum",
                "is_mandatory": True,
                "issuing_authority": "Revenue Authority / Tahsildar"
            },
            {
                "document_name": "Family Declaration regarding Girl Children",
                "description": "Affidavit confirming maximum 2 girls per family taking benefit",
                "is_mandatory": True,
                "issuing_authority": "Self / Notary"
            }
        ],
        "rules": [
            {
                "field_name": "gender",
                "operator": "equals",
                "target_value": "Female",
                "is_mandatory": True,
                "criterion_name": "Gender (Female Only)",
                "description": "Exclusively for female students.",
                "failure_message": "AICTE Pragati scheme is exclusively open to female students.",
                "missing_message": "Gender is required to evaluate Pragati scheme eligibility.",
                "source_reference": "AICTE Pragati Guidelines Clause 1",
                "rule_order": 1
            },
            {
                "field_name": "education_level",
                "operator": "in",
                "target_value": '["Undergraduate (UG)", "Diploma / Polytechnic"]',
                "is_mandatory": True,
                "criterion_name": "Technical Degree or Diploma Program",
                "description": "Enrolled in AICTE approved undergraduate technical degree or diploma program.",
                "failure_message": "Education level must be Undergraduate technical degree or Diploma/Polytechnic.",
                "missing_message": "Education level is required.",
                "source_reference": "AICTE Pragati Guidelines Clause 2",
                "rule_order": 2
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "800000",
                "is_mandatory": True,
                "criterion_name": "Family Income Limit",
                "description": "Total family annual income must not exceed ₹8,00,000.",
                "failure_message": "Family income exceeds the ₹8,00,000 upper limit.",
                "missing_message": "Family income is required.",
                "source_reference": "AICTE Pragati Guidelines Clause 3",
                "rule_order": 3
            }
        ]
    },
    {
        "code": "CENTRAL-NSP-MINORITY-POSTMATRIC",
        "authority_code": "GOI-NSP",
        "title": "Post-Matric Scholarship Scheme for Minorities (MoMA)",
        "short_description": "Financial assistance for meritorious minority community students from Class 11 up to Ph.D. level across India.",
        "full_description": "Administered by the Ministry of Minority Affairs, this scheme supports notified minority communities (Muslims, Christians, Sikhs, Buddhists, Jains, and Parsis) to pursue post-matric and higher education.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Post-Matric (Class 11-12), Undergraduate (UG), Postgraduate (PG), Diploma / Polytechnic, Ph.D / Research",
        "target_categories": "Minority",
        "gender_eligibility": "All",
        "max_annual_income": 200000.0,
        "min_percentage": 50.0,
        "benefit_type": "Direct Benefit Transfer",
        "max_benefit_amount": 10000.0,
        "benefit_summary": "Admission and tuition fees up to ₹3,000/year + maintenance allowance up to ₹570/month for hostellers.",
        "application_status": "open",
        "application_start_date": date(2025, 7, 1),
        "application_end_date": date(2026, 1, 15),
        "academic_year": "2025-2026",
        "official_application_url": "https://scholarships.gov.in/",
        "official_source_url": "https://www.minorityaffairs.gov.in/",
        "official_guidelines_url": "https://www.minorityaffairs.gov.in/schemes/scholarship-schemes",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 12, 16, 0, 0),
        "verifier_notes": "Verified against Ministry of Minority Affairs official notification.",
        "exclusions": "Students whose family annual income exceeds ₹2.0 Lakhs or who secured below 50% marks in the last qualifying examination.",
        "application_steps": "1. Verify minority community declaration.\n2. Submit income certificate.\n3. Register and upload mark sheet on NSP portal.",
        "benefits": [
            {
                "title": "Tuition & Course Fee Subsidy",
                "benefit_type": "Tuition Fee Waiver",
                "amount": 3000.0,
                "frequency": "Per Annum",
                "description": "Fee reimbursement according to institutional norms."
            },
            {
                "title": "Maintenance Allowance",
                "benefit_type": "Maintenance Allowance",
                "amount": 7000.0,
                "frequency": "Per Annum",
                "description": "Monthly maintenance stipend for 10 months."
            }
        ],
        "documents": [
            {
                "document_name": "Self-Declaration of Minority Community",
                "description": "Signed declaration belonging to notified minority religion",
                "is_mandatory": True,
                "issuing_authority": "Self / Community Head"
            },
            {
                "document_name": "Previous Qualifying Exam Marksheet",
                "description": "Scoring 50% marks or above",
                "is_mandatory": True,
                "issuing_authority": "Board / University"
            },
            {
                "document_name": "Income Certificate",
                "description": "Family income below ₹2,00,000",
                "is_mandatory": True,
                "issuing_authority": "Revenue Authority"
            }
        ],
        "rules": [
            {
                "field_name": "social_category",
                "operator": "in",
                "target_value": '["Minority"]',
                "is_mandatory": True,
                "criterion_name": "Notified Minority Community",
                "description": "Must belong to notified minority community (Muslim, Christian, Sikh, Buddhist, Jain, Parsi).",
                "failure_message": "Applicant must belong to a notified Minority community.",
                "missing_message": "Social category is required.",
                "source_reference": "MoMA Notification Section 3",
                "rule_order": 1
            },
            {
                "field_name": "marks_percentage",
                "operator": "greater_than_or_equal",
                "target_value": "50",
                "is_mandatory": True,
                "criterion_name": "Minimum 50% Marks",
                "description": "Must have secured minimum 50% marks in previous examination.",
                "failure_message": "Marks are below the minimum 50% required threshold.",
                "missing_message": "Marks percentage is required.",
                "source_reference": "MoMA Notification Section 4",
                "rule_order": 2
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "200000",
                "is_mandatory": True,
                "criterion_name": "Income Ceiling",
                "description": "Annual family income must not exceed ₹2,00,000.",
                "failure_message": "Family income exceeds ₹2,00,000 limit.",
                "missing_message": "Family income is required.",
                "source_reference": "MoMA Notification Section 5",
                "rule_order": 3
            }
        ]
    },
    {
        "code": "CENTRAL-DEPWD-DISABILITY-POSTMATRIC",
        "authority_code": "DEPWD-MSJE",
        "title": "Post-Matric Scholarship for Students with Disabilities (DEPwD)",
        "short_description": "Comprehensive scholarship covering tuition, maintenance, and book grants for students with benchmark disability (40%+).",
        "full_description": "The Department of Empowerment of Persons with Disabilities, Ministry of Social Justice and Empowerment, supports disabled students pursuing Class 11 through post-graduate degrees with maintenance and disability assistance.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Post-Matric (Class 11-12), Undergraduate (UG), Postgraduate (PG), Diploma / Polytechnic, Ph.D / Research",
        "target_categories": "General, OBC, SC, ST, EWS, Minority",
        "gender_eligibility": "All",
        "max_annual_income": 250000.0,
        "min_percentage": None,
        "benefit_type": "Composite",
        "max_benefit_amount": 40000.0,
        "benefit_summary": "Maintenance allowance (₹4,000/yr), disability reader allowance (₹2,000 - ₹4,000/yr), book grant, and tuition fee reimbursement.",
        "application_status": "open",
        "application_start_date": date(2025, 7, 1),
        "application_end_date": date(2026, 2, 15),
        "academic_year": "2025-2026",
        "official_application_url": "https://scholarships.gov.in/",
        "official_source_url": "https://disabilityaffairs.gov.in/",
        "official_guidelines_url": "https://disabilityaffairs.gov.in/upload/uploadfiles/files/PostMatricGuidelines.pdf",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 14, 12, 0, 0),
        "verifier_notes": "Verified against DEPwD published scheme guidelines on NSP.",
        "exclusions": "Disability less than 40% or pursuing non-recognized correspondence courses.",
        "application_steps": "1. Provide UDID card number or disability certificate.\n2. Submit income certificate.\n3. Apply on NSP portal under DEPwD post-matric.",
        "benefits": [
            {
                "title": "Maintenance & Reader Allowance",
                "benefit_type": "Maintenance Allowance",
                "amount": 25000.0,
                "frequency": "Per Annum",
                "description": "Monthly maintenance plus escort/reader allowance for visually or motor challenged students."
            },
            {
                "title": "Book Grant & Special Device Subsidy",
                "benefit_type": "Direct Benefit Transfer",
                "amount": 15000.0,
                "frequency": "One-Time",
                "description": "Allowance for braille, assistive devices, and books."
            }
        ],
        "documents": [
            {
                "document_name": "Disability Certificate / UDID Card",
                "description": "Certifying 40% or more benchmark disability",
                "is_mandatory": True,
                "issuing_authority": "Chief Medical Officer / District Medical Board"
            },
            {
                "document_name": "Family Income Certificate",
                "description": "Income below ₹2,50,000 per annum",
                "is_mandatory": True,
                "issuing_authority": "Competent Revenue Authority"
            }
        ],
        "rules": [
            {
                "field_name": "disability_status",
                "operator": "boolean_equals",
                "target_value": "true",
                "is_mandatory": True,
                "criterion_name": "Benchmark Disability (40%+)",
                "description": "Must have certified benchmark disability of 40% or more.",
                "failure_message": "Scheme is specifically for students with certified benchmark disability (40%+).",
                "missing_message": "Disability status not provided.",
                "source_reference": "DEPwD Guidelines Section 2",
                "rule_order": 1
            },
            {
                "field_name": "annual_family_income",
                "operator": "less_than_or_equal",
                "target_value": "250000",
                "is_mandatory": True,
                "criterion_name": "Income Limit",
                "description": "Annual family income must not exceed ₹2,50,000.",
                "failure_message": "Family income exceeds the ₹2,50,000 ceiling.",
                "missing_message": "Family income is required.",
                "source_reference": "DEPwD Guidelines Section 3",
                "rule_order": 2
            }
        ]
    },
    {
        "code": "CENTRAL-DST-INSPIRE-SHE",
        "authority_code": "DST-INSPIRE",
        "title": "INSPIRE Scholarship for Higher Education (SHE)",
        "short_description": "Prestigious national scholarship of ₹80,000/yr for top 1% meritorious students enrolled in natural and basic sciences (B.Sc / Int. M.Sc).",
        "full_description": "Innovation in Science Pursuit for Inspired Research (INSPIRE) is an innovative programme sponsored and managed by the Department of Science & Technology for attracting talent to the study of science and careers with research.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Undergraduate (UG), Postgraduate (PG)",
        "target_categories": "General, OBC, SC, ST, EWS, Minority",
        "gender_eligibility": "All",
        "max_annual_income": None,
        "min_percentage": 90.0,
        "benefit_type": "Direct Benefit Transfer",
        "max_benefit_amount": 80000.0,
        "benefit_summary": "₹80,000 per annum (₹60,000 cash component + ₹20,000 mentorship grant for research project work).",
        "application_status": "open",
        "application_start_date": date(2025, 9, 1),
        "application_end_date": date(2026, 1, 31),
        "academic_year": "2025-2026",
        "official_application_url": "https://online-inspire.gov.in/",
        "official_source_url": "https://dst.gov.in/scientific-programmes/st-and-socio-economic-development/inspire-programme",
        "official_guidelines_url": "https://online-inspire.gov.in/Content/Inspire_SHE_Guidelines.pdf",
        "data_confidence": "verified_official",
        "last_verified_date": datetime(2026, 1, 16, 17, 0, 0),
        "verifier_notes": "Verified against DST INSPIRE official portal and SHE program guidelines.",
        "exclusions": "Engineering, Medicine, Agriculture, and Applied courses are not eligible; strictly for pure/basic natural sciences (Physics, Chemistry, Maths, Biology, etc.).",
        "application_steps": "1. Must be in the top 1% cut-off of Class 12 board or top 10,000 in JEE/NEET.\n2. Must be enrolled in B.Sc, B.S., or 5-year Integrated M.Sc.\n3. Apply online at INSPIRE web portal.",
        "benefits": [
            {
                "title": "Annual Scholarship Grant",
                "benefit_type": "Direct Benefit Transfer",
                "amount": 60000.0,
                "frequency": "Per Annum",
                "description": "₹5,000 per month deposited directly into student SBI bank account."
            },
            {
                "title": "Summer Research Project Mentorship Grant",
                "benefit_type": "Research Grant",
                "amount": 20000.0,
                "frequency": "Per Annum",
                "description": "Support for summer internship under recognized research scientists."
            }
        ],
        "documents": [
            {
                "document_name": "Class 12 Board Marksheet & Advisory Note",
                "description": "Proving placement within the top 1% board cutoff",
                "is_mandatory": True,
                "issuing_authority": "Central / State Board of Secondary Education"
            },
            {
                "document_name": "Endorsement Certificate from College",
                "description": "Signed by Principal/Director verifying enrollment in basic natural science",
                "is_mandatory": True,
                "issuing_authority": "College / University Authority"
            }
        ],
        "rules": [
            {
                "field_name": "education_level",
                "operator": "in",
                "target_value": '["Undergraduate (UG)", "Postgraduate (PG)"]',
                "is_mandatory": True,
                "criterion_name": "Higher Education Level",
                "description": "Must be enrolled in basic science degree (B.Sc / Int. M.Sc).",
                "failure_message": "INSPIRE is open to students pursuing UG/PG courses in basic sciences.",
                "missing_message": "Education level is required.",
                "source_reference": "INSPIRE Guidelines Clause 2",
                "rule_order": 1
            },
            {
                "field_name": "marks_percentage",
                "operator": "greater_than_or_equal",
                "target_value": "90",
                "is_mandatory": True,
                "criterion_name": "Merit Standing (Top 1% Cutoff)",
                "description": "Must rank in top 1% in Class 12 board examinations (typically >= 90%).",
                "failure_message": "Class 12 marks do not meet the indicative top 1% cutoff.",
                "missing_message": "Marks percentage is required.",
                "source_reference": "INSPIRE Guidelines Clause 3",
                "rule_order": 2
            }
        ]
    },
    {
        "code": "DEMO-UNVERIFIED-RESEARCH-SEED",
        "authority_code": "GOI-NSP",
        "title": "[Demo/Unverified] National Advanced Research Fellowship Prototype",
        "short_description": "Sample seed record created for testing platform handling of unverified records and draft proposals.",
        "full_description": "This is an explicit demonstration seed record to illustrate the application's transparent data-confidence tagging, warning indicators, and audit capabilities. NOT FOR APPLICATION DECISIONS.",
        "scheme_type": "Central",
        "state": "All-India",
        "education_level": "Ph.D / Research",
        "target_categories": "All",
        "gender_eligibility": "All",
        "max_annual_income": 600000.0,
        "min_percentage": 75.0,
        "benefit_type": "Stipend / Allowance",
        "max_benefit_amount": 300000.0,
        "benefit_summary": "₹25,000 per month demo research stipend + contingency.",
        "application_status": "upcoming",
        "application_start_date": date(2026, 6, 1),
        "application_end_date": date(2026, 12, 31),
        "academic_year": "2026-2027",
        "official_application_url": "https://scholarships.gov.in/",
        "official_source_url": "https://scholarships.gov.in/",
        "official_guidelines_url": None,
        "data_confidence": "demo_unverified",
        "last_verified_date": datetime(2026, 1, 1, 0, 0, 0),
        "verifier_notes": "Explicitly labeled demo/unverified seed record for development and UX verification tests.",
        "exclusions": "Demo exclusion rule: students cannot rely on unverified draft records.",
        "application_steps": "1. For demonstration purposes only.\n2. Do not attempt submission.",
        "benefits": [
            {
                "title": "Prototype Fellowship Stipend",
                "benefit_type": "Stipend / Allowance",
                "amount": 300000.0,
                "frequency": "Per Annum",
                "description": "Demo allowance amount for UI rendering checks."
            }
        ],
        "documents": [
            {
                "document_name": "Ph.D Registration Proof (Demo)",
                "description": "Demo document placeholder",
                "is_mandatory": True,
                "issuing_authority": "Demo University"
            }
        ],
        "rules": [
            {
                "field_name": "education_level",
                "operator": "in",
                "target_value": '["Ph.D / Research"]',
                "is_mandatory": True,
                "criterion_name": "Ph.D Level Enrollment",
                "description": "Must be enrolled in Ph.D / Doctoral research program.",
                "failure_message": "Demo fellowship requires Ph.D enrollment.",
                "missing_message": "Education level is required.",
                "source_reference": "Demo Rules Section A",
                "rule_order": 1
            }
        ]
    }
]
