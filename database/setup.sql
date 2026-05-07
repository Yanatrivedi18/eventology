-- ============================================
-- Eventology Database Setup
-- Run this file in MySQL to set up the database
--
-- HOW TO RUN:
--   1. Open your MySQL terminal or MySQL Workbench
--   2. Copy and paste ALL of this code
--   3. Press Enter / Execute
-- ============================================


-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS eventology;

-- Step 2: Use it
USE eventology;


-- ============================================
-- TABLE 1: events
-- Stores all club events
-- ============================================
CREATE TABLE IF NOT EXISTS events (
  id          INT AUTO_INCREMENT PRIMARY KEY,  -- Unique ID, auto-increases
  title       VARCHAR(255) NOT NULL,           -- Event name
  description TEXT NOT NULL,                  -- Full description
  date        DATE NOT NULL,                  -- Event date (YYYY-MM-DD)
  time        TIME NOT NULL,                  -- Event time (HH:MM:SS)
  venue       VARCHAR(255) NOT NULL,           -- Location / place
  image_url   VARCHAR(500) DEFAULT NULL,       -- Optional image link
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- When record was added
);


-- ============================================
-- TABLE 2: registrations
-- Stores student registrations for events
-- ============================================
CREATE TABLE IF NOT EXISTS registrations (
  id          INT AUTO_INCREMENT PRIMARY KEY,  -- Unique registration ID
  event_id    INT NOT NULL,                    -- Which event they registered for
  name        VARCHAR(255) NOT NULL,           -- Student's name
  email       VARCHAR(255) NOT NULL,           -- Student's email
  phone       VARCHAR(15) NOT NULL,            -- Student's phone number
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- When they registered

  -- Foreign key: event_id links to events.id
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  --                                            ^^ If event deleted, registrations also delete
);


-- ============================================
-- SAMPLE DATA — 5 example events to get started
-- ============================================
INSERT INTO events (title, description, date, time, venue, image_url) VALUES
(
  'Techfest 2025 — Annual Tech Fest',
  'Join us for the biggest technical event of the year! Featuring coding competitions, hackathons, robotics workshops, and guest talks from industry leaders. Open to all branches.',
  '2025-09-15',
  '09:00:00',
  'Main Auditorium, Academic Block A',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'
),
(
  'Cultural Night — Rang de Basanti',
  'An evening of music, dance, drama, and food representing the vibrant cultures across India. Performances by student groups from all departments.',
  '2025-09-22',
  '18:30:00',
  'Open Air Theatre, Central Campus',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800'
),
(
  'Workshop: Web Development Bootcamp',
  'A two-day hands-on workshop covering HTML, CSS, JavaScript, and Node.js basics. Perfect for beginners. Certificates provided to all participants.',
  '2025-10-01',
  '10:00:00',
  'Computer Lab 3, IT Block',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800'
),
(
  'Business Plan Competition',
  'Present your startup ideas to a panel of investors and mentors. Top 3 teams win seed funding and mentorship opportunities. Register your team of 2-4.',
  '2025-10-10',
  '11:00:00',
  'Seminar Hall, Management Block',
  'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800'
),
(
  'Annual Sports Day 2025',
  'Compete in cricket, football, badminton, table tennis, chess, and athletics. Open to all students. Medals for top 3 in each category.',
  '2025-10-18',
  '08:00:00',
  'Sports Ground & Indoor Stadium',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800'
);


-- ============================================
-- VERIFY: Check what was created
-- ============================================
SELECT 'Database setup complete! ✅' AS status;
SELECT COUNT(*) AS total_events FROM events;

-- To view all events:
-- SELECT * FROM events;

-- To view all registrations:
-- SELECT r.*, e.title AS event_title FROM registrations r JOIN events e ON r.event_id = e.id;
