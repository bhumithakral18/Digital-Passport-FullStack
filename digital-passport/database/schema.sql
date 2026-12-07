-- PostgreSQL Reference Schema (Aligned with PPT Architecture)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone_encrypted TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('user', 'startup', 'admin', 'government')) NOT NULL,
    department VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE startups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(150) NOT NULL,
    domain VARCHAR(30) CHECK (domain IN ('Digital', 'Mechanical', 'Electrical')) NOT NULL,
    registration_number VARCHAR(80) UNIQUE NOT NULL,
    gst_or_cin_encrypted TEXT NOT NULL,
    city VARCHAR(80) NOT NULL,
    contact_email VARCHAR(150) NOT NULL,
    contact_phone_encrypted TEXT NOT NULL,
    services_offered TEXT NOT NULL,
    certifications TEXT,
    experience_years INT DEFAULT 1,
    verification_status VARCHAR(20) CHECK (verification_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    score_expertise NUMERIC(3,2) DEFAULT 0,
    score_affordability NUMERIC(3,2) DEFAULT 0,
    score_speed NUMERIC(3,2) DEFAULT 0,
    score_resolution NUMERIC(3,2) DEFAULT 0,
    score_satisfaction NUMERIC(3,2) DEFAULT 0,
    composite_score NUMERIC(4,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
