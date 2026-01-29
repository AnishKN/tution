-- ============================================
-- TUITION CENTER MANAGEMENT SYSTEM
-- Database Schema
-- ============================================

-- Drop tables if they exist (for fresh setup)
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS tuition_centers;
DROP TABLE IF EXISTS admins;

-- ============================================
-- ADMINS TABLE
-- ============================================
CREATE TABLE admins (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Store hashed password
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TUITION CENTERS TABLE
-- ============================================
CREATE TABLE tuition_centers (
    center_id INT PRIMARY KEY AUTO_INCREMENT,
    center_name VARCHAR(200) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    
    -- Login credentials (set by admin)
    user_id VARCHAR(50) UNIQUE DEFAULT NULL,
    password VARCHAR(255) DEFAULT NULL, -- Store hashed password
    
    -- Registration and approval status
    registration_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_by ENUM('self', 'admin') DEFAULT 'self',
    created_by_admin_id INT DEFAULT NULL,
    
    -- Approval details
    approved_by_admin_id INT DEFAULT NULL,
    approved_at TIMESTAMP NULL DEFAULT NULL,
    rejection_reason TEXT DEFAULT NULL,
    
    -- Additional info
    description TEXT DEFAULT NULL,
    contact_person VARCHAR(100) DEFAULT NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (created_by_admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by_admin_id) REFERENCES admins(admin_id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_email (email),
    INDEX idx_user_id (user_id),
    INDEX idx_registration_status (registration_status),
    INDEX idx_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- STUDENTS TABLE
-- ============================================
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    center_id INT NOT NULL,
    
    -- Student details
    student_name VARCHAR(100) NOT NULL,
    date_of_birth DATE DEFAULT NULL,
    gender ENUM('male', 'female', 'other') DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    address TEXT DEFAULT NULL,
    
    -- Academic details
    grade VARCHAR(20) DEFAULT NULL,
    section VARCHAR(10) DEFAULT NULL,
    roll_number VARCHAR(50) DEFAULT NULL,
    school_name VARCHAR(200) DEFAULT NULL,
    
    -- Parent/Guardian details
    parent_name VARCHAR(100) DEFAULT NULL,
    parent_phone VARCHAR(20) DEFAULT NULL,
    parent_email VARCHAR(100) DEFAULT NULL,
    
    -- Enrollment details
    enrollment_date DATE DEFAULT NULL,
    status ENUM('active', 'inactive', 'graduated', 'dropped') DEFAULT 'active',
    
    -- Additional info
    notes TEXT DEFAULT NULL,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (center_id) REFERENCES tuition_centers(center_id) ON DELETE CASCADE,
    
    -- Indexes
    INDEX idx_center_id (center_id),
    INDEX idx_student_name (student_name),
    INDEX idx_status (status),
    INDEX idx_grade (grade),
    INDEX idx_enrollment_date (enrollment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- INSERT DEFAULT ADMIN
-- ============================================
-- Password: Admin@123 (This should be changed in production)
-- Use bcrypt to hash: $2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa
INSERT INTO admins (username, password, email, full_name) 
VALUES ('admin', '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'admin@system.com', 'System Administrator');

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Sample pending tuition center registration
INSERT INTO tuition_centers (center_name, email, phone, address, registration_status, created_by) 
VALUES 
('Bright Future Academy', 'info@brightfuture.com', '9876543210', '123 Main Street, City', 'pending', 'self'),
('Excel Learning Center', 'contact@excellearning.com', '9876543211', '456 Park Avenue, City', 'pending', 'self');

-- Sample approved tuition center (created by admin)
INSERT INTO tuition_centers (center_name, email, phone, address, user_id, password, registration_status, created_by, created_by_admin_id, approved_by_admin_id, approved_at) 
VALUES 
('Smart Kids Academy', 'admin@smartkids.com', '9876543212', '789 School Road, City', 'smartkids001', '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa', 'approved', 'admin', 1, 1, CURRENT_TIMESTAMP);

-- Sample students for approved center
INSERT INTO students (center_id, student_name, date_of_birth, gender, email, phone, grade, section, parent_name, parent_phone, enrollment_date, status) 
VALUES 
(3, 'Rahul Kumar', '2010-05-15', 'male', 'rahul@email.com', '9123456789', '8th', 'A', 'Mr. Kumar', '9123456788', '2024-01-15', 'active'),
(3, 'Priya Sharma', '2011-08-22', 'female', 'priya@email.com', '9123456790', '7th', 'B', 'Mrs. Sharma', '9123456791', '2024-01-20', 'active'),
(3, 'Amit Patel', '2009-12-10', 'male', 'amit@email.com', '9123456792', '9th', 'A', 'Mr. Patel', '9123456793', '2024-02-01', 'active');
