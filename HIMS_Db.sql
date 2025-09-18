-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: MYSQL5047.site4now.net
-- Generation Time: Sep 16, 2025 at 04:01 AM
-- Server version: 5.7.33
-- PHP Version: 8.3.8

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_aa42ec_wtdb`
--

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `slot_date` varchar(20) NOT NULL,
  `slot_time` varchar(10) NOT NULL,
  `amount` decimal(10,2) DEFAULT '0.00',
  `date` datetime NOT NULL,
  `cancelled` tinyint(1) DEFAULT '0',
  `is_completed` tinyint(1) DEFAULT '0',
  `payment` tinyint(1) DEFAULT '0',
  `type` varchar(50) DEFAULT 'Consultation',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `checked_in` tinyint(1) DEFAULT '0',
  `check_in_time` datetime DEFAULT NULL,
  `check_out_time` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `appointments`
--

INSERT INTO `appointments` (`id`, `patient_id`, `doctor_id`, `slot_date`, `slot_time`, `amount`, `date`, `cancelled`, `is_completed`, `payment`, `type`, `created_at`, `updated_at`, `checked_in`, `check_in_time`, `check_out_time`) VALUES
(1, 1, 22, '2025-09-13', '10:00:00', 150.00, '2025-09-13 00:00:00', 0, 1, 1, 'Consultation', '2025-09-13 11:00:00', '2025-09-16 06:55:47', 0, NULL, NULL),
(2, 2, 1, '2025-09-13', '11:00:00', 150.00, '2025-09-13 00:00:00', 0, 0, 0, 'Consultation', '2025-09-13 12:00:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(3, 3, 1, '2025-09-14', '09:00:00', 200.00, '2025-09-14 00:00:00', 0, 0, 0, 'Follow-up', '2025-09-13 15:45:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(4, 4, 1, '2025-09-14', '10:30:00', 150.00, '2025-09-14 00:00:00', 1, 0, 0, 'Consultation', '2025-09-13 18:15:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(5, 5, 1, '2025-09-15', '11:00:00', 180.00, '2025-09-15 00:00:00', 0, 1, 1, 'Check-up', '2025-09-13 12:50:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(6, 1, 1, '2025-09-15', '14:00:00', 150.00, '2025-09-15 00:00:00', 0, 0, 0, 'Consultation', '2025-09-14 10:00:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(7, 6, 1, '2025-09-16', '09:30:00', 220.00, '2025-09-16 00:00:00', 0, 0, 0, 'Specialist', '2025-09-14 11:45:00', '2025-09-13 16:13:54', 0, NULL, NULL),
(8, 2, 1, '2025-09-16', '15:00:00', 150.00, '2025-09-16 00:00:00', 1, 1, 1, 'Consultation', '2025-09-14 14:15:00', '2025-09-15 10:35:57', 0, NULL, NULL),
(9, 7, 1, '2025-09-17', '10:00:00', 150.00, '2025-09-17 00:00:00', 1, 1, 0, 'Consultation', '2025-09-14 17:00:00', '2025-09-13 21:34:16', 0, NULL, NULL),
(10, 3, 1, '2025-09-17', '16:30:00', 200.00, '2025-09-17 00:00:00', 1, 0, 0, 'Follow-up', '2025-09-14 18:50:00', '2025-09-13 16:39:34', 0, NULL, NULL),
(11, 91, 1, '2025-09-14', '12:30', 800.00, '2025-09-13 17:21:26', 0, 0, 0, 'Emergency', '2025-09-13 18:51:26', '2025-09-13 18:51:26', 0, NULL, NULL),
(12, 92, 1, '2025-09-05', '13:30', 800.00, '2025-09-15 18:44:07', 0, 0, 0, 'Emergency', '2025-09-15 13:14:06', '2025-09-15 13:14:06', 0, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `billing`
--

CREATE TABLE `billing` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `appointment_id` int(11) DEFAULT NULL,
  `receptionist_id` int(11) DEFAULT NULL,
  `bill_number` varchar(50) NOT NULL,
  `consultation_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `lab_charges` decimal(10,2) NOT NULL DEFAULT '0.00',
  `medicine_charges` decimal(10,2) NOT NULL DEFAULT '0.00',
  `room_charges` decimal(10,2) NOT NULL DEFAULT '0.00',
  `other_charges` decimal(10,2) NOT NULL DEFAULT '0.00',
  `additional_services` text,
  `subtotal` decimal(10,2) NOT NULL,
  `discount_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `tax_percentage` decimal(5,2) NOT NULL DEFAULT '18.00',
  `tax_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(10,2) NOT NULL,
  `payment_status` enum('Pending','Partial','Paid','Cancelled','Refunded') NOT NULL DEFAULT 'Pending',
  `payment_method` enum('Cash','Card','UPI','Net Banking','Cheque','Insurance') DEFAULT NULL,
  `paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `balance_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `payment_reference` varchar(100) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  `insurance_company` varchar(100) DEFAULT NULL,
  `insurance_policy_number` varchar(50) DEFAULT NULL,
  `insurance_coverage` decimal(10,2) NOT NULL DEFAULT '0.00',
  `insurance_claim_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `generated_by` varchar(100) DEFAULT NULL,
  `notes` text,
  `issue_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `billing`
--

INSERT INTO `billing` (`id`, `patient_id`, `doctor_id`, `appointment_id`, `receptionist_id`, `bill_number`, `consultation_fee`, `lab_charges`, `medicine_charges`, `room_charges`, `other_charges`, `additional_services`, `subtotal`, `discount_percentage`, `discount_amount`, `tax_percentage`, `tax_amount`, `total_amount`, `payment_status`, `payment_method`, `paid_amount`, `balance_amount`, `payment_reference`, `payment_date`, `insurance_company`, `insurance_policy_number`, `insurance_coverage`, `insurance_claim_amount`, `generated_by`, `notes`, `issue_date`, `due_date`, `created_at`, `updated_at`) VALUES
(1, 1, NULL, NULL, NULL, 'BILL-000001', 500.00, 200.00, 150.00, 0.00, 0.00, NULL, 850.00, 0.00, 0.00, 18.00, 0.00, 850.00, 'Paid', NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-09-15 07:00:00', '2025-09-15 10:45:14'),
(2, 2, NULL, NULL, NULL, 'BILL-000002', 300.00, 0.00, 100.00, 0.00, 0.00, NULL, 400.00, 0.00, 0.00, 18.00, 0.00, 400.00, 'Pending', NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-09-15 07:00:00', '2025-09-15 10:45:14'),
(3, 3, NULL, NULL, NULL, 'BILL-000003', 600.00, 500.00, 200.00, 0.00, 0.00, NULL, 1300.00, 0.00, 0.00, 18.00, 0.00, 1300.00, 'Paid', NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, 0.00, 0.00, NULL, NULL, NULL, NULL, '2025-09-15 07:00:00', '2025-09-15 10:45:14');

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text,
  `head_doctor_id` int(11) DEFAULT NULL,
  `capacity` int(11) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `name`, `description`, `head_doctor_id`, `capacity`, `created_at`, `updated_at`) VALUES
(2, 'Orthopedics', 'Bone, joint, and musculoskeletal system treatment ', 2, 10, '2025-09-13 13:42:56', '2025-09-15 12:19:40'),
(3, 'Neurology', 'Brain, spinal cord, and nervous system disorders diagnosis and treatment', 3, 20, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(6, 'Gynecology', 'Women health, reproductive medicine, and obstetric care', 6, 25, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(7, 'Psychiatry', 'Mental health, behavioral disorders, and psychological counseling', 7, 20, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(8, 'General Surgery', 'Various surgical procedures and emergency surgical interventions', 8, 40, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(9, 'Internal Medicine', 'Comprehensive adult healthcare and chronic disease management', 9, 30, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(10, 'Oncology', 'Cancer diagnosis, treatment, chemotherapy, and radiation therapy', 10, 25, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(11, 'Radiology', 'Medical imaging, X-rays, CT scans, MRI, and diagnostic imaging', 11, 15, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(12, 'Emergency Medicine', 'Emergency care, trauma treatment, and critical patient stabilization', 13, 50, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(13, 'Ophthalmology', 'Eye care, vision correction, and eye surgery services', 15, 20, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(14, 'ENT', 'Ear, nose, throat conditions and related surgical procedures', 16, 18, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(15, 'Urology', 'Urinary system, kidney diseases, and male reproductive health', 17, 22, '2025-09-13 13:42:56', '2025-09-13 13:42:56');

-- --------------------------------------------------------

--
-- Table structure for table `doctors`
--

CREATE TABLE `doctors` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `degree` varchar(100) DEFAULT NULL,
  `speciality` varchar(100) DEFAULT NULL,
  `experience` int(11) DEFAULT '0',
  `fees` decimal(10,2) DEFAULT '0.00',
  `address_line1` varchar(255) DEFAULT NULL,
  `address_line2` varchar(255) DEFAULT NULL,
  `about` text,
  `available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `doctors`
--

INSERT INTO `doctors` (`id`, `user_id`, `degree`, `speciality`, `experience`, `fees`, `address_line1`, `address_line2`, `about`, `available`, `created_at`, `updated_at`) VALUES
(1, 3, 'MBBS, MD', 'Cardiology', 15, 800.00, '123 Heart Street', 'Medical District', 'Experienced cardiologist specializing in heart diseases and interventional cardiology.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(2, 4, 'MBBS, MS', 'Orthopedics', 12, 700.00, '456 Bone Avenue', 'Surgery Wing', 'Orthopedic surgeon with expertise in joint replacement and sports medicine.', 1, '2025-09-13 13:42:56', '2025-09-15 12:19:21'),
(3, 5, 'MBBS, MD', 'Neurology', 18, 900.00, '789 Brain Boulevard', 'Neuro Center', 'Neurologist specializing in brain and nervous system disorders.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(4, 6, 'MBBS, MD', 'Pediatrics', 10, 600.00, '321 Child Lane', 'Pediatric Ward', 'Pediatrician dedicated to child healthcare and development.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(5, 7, 'MBBS, MD', 'Dermatology', 8, 500.00, '654 Skin Street', 'Dermatology Clinic', 'Dermatologist expert in skin conditions and cosmetic procedures.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(6, 8, 'MBBS, MD', 'Gynecology', 14, 750.00, '987 Women Way', 'Obstetrics Unit', 'Gynecologist specializing in women health and reproductive medicine.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(7, 9, 'MBBS, MD', 'Psychiatry', 11, 650.00, '147 Mind Avenue', 'Mental Health Wing', 'Psychiatrist focusing on mental health and behavioral disorders.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(8, 10, 'MBBS, MS', 'General Surgery', 16, 850.00, '258 Surgery Street', 'Operating Theater', 'General surgeon with expertise in various surgical procedures.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(9, 11, 'MBBS, MD', 'Internal Medicine', 13, 550.00, '369 Internal Road', 'General Medicine', 'Internal medicine specialist for comprehensive adult care.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(10, 12, 'MBBS, MD', 'Oncology', 20, 1000.00, '741 Cancer Center', 'Oncology Department', 'Oncologist specializing in cancer diagnosis and treatment.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(11, 13, 'MBBS, MD', 'Radiology', 9, 400.00, '852 Imaging Lane', 'Radiology Department', 'Radiologist expert in medical imaging and diagnostics.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(12, 14, 'MBBS, MD', 'Anesthesiology', 7, 600.00, '963 Sleep Street', 'Anesthesia Unit', 'Anesthesiologist ensuring patient comfort during surgeries.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(13, 15, 'MBBS, MD', 'Emergency Medicine', 6, 700.00, '174 Emergency Ave', 'ER Department', 'Emergency medicine physician handling critical care situations.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(14, 16, 'MBBS, MD', 'Pathology', 12, 450.00, '285 Lab Boulevard', 'Laboratory', 'Pathologist specializing in disease diagnosis through lab analysis.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(15, 17, 'MBBS, MD', 'Ophthalmology', 14, 650.00, '396 Eye Street', 'Eye Clinic', 'Ophthalmologist expert in eye care and vision correction.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(16, 18, 'MBBS, MD', 'ENT', 10, 550.00, '507 Throat Lane', 'ENT Department', 'ENT specialist for ear, nose, and throat conditions.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(17, 19, 'MBBS, MD', 'Urology', 11, 700.00, '618 Kidney Road', 'Urology Unit', 'Urologist specializing in urinary system and male reproductive health.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(18, 20, 'MBBS, MD', 'Endocrinology', 9, 600.00, '729 Hormone Ave', 'Endocrine Clinic', 'Endocrinologist expert in hormonal and metabolic disorders.', 0, '2025-09-13 13:42:56', '2025-09-15 19:09:22'),
(19, 21, 'MBBS, MS', 'Plastic Surgery', 13, 950.00, '840 Beauty Street', 'Plastic Surgery', 'Plastic surgeon specializing in reconstructive and cosmetic surgery.', 0, '2025-09-13 13:42:56', '2025-09-15 19:09:23'),
(20, 22, 'MBBS, MD', 'Rheumatology', 8, 650.00, '951 Joint Avenue', 'Rheumatology Clinic', 'Rheumatologist treating arthritis and autoimmune conditions.', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(21, 51, 'MBBS, MD', 'Gynecologist', 1, 1500.00, 'omax', '', 'testing describtion', 1, '2025-09-13 21:25:58', '2025-09-13 21:25:58'),
(22, 52, 'MBBS', 'Gynecologist', 10, 2000.00, 'Indore', '324006', 'test', 1, '2025-09-15 12:00:47', '2025-09-16 06:52:44');

-- --------------------------------------------------------

--
-- Table structure for table `hospital_settings`
--

CREATE TABLE `hospital_settings` (
  `id` int(11) NOT NULL,
  `hospital_name` varchar(200) NOT NULL,
  `contact_email` varchar(100) DEFAULT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `address` text,
  `working_hours_start` time DEFAULT '08:00:00',
  `working_hours_end` time DEFAULT '20:00:00',
  `appointment_duration` int(11) DEFAULT '30',
  `max_advance_booking` int(11) DEFAULT '30',
  `currency` varchar(10) DEFAULT 'USD',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `hospital_settings`
--

INSERT INTO `hospital_settings` (`id`, `hospital_name`, `contact_email`, `contact_phone`, `address`, `working_hours_start`, `working_hours_end`, `appointment_duration`, `max_advance_booking`, `currency`, `updated_at`) VALUES
(1, 'City General Hospital', 'admin@cityhospital.com', '+1 (555) 123-4567', '123 Medical Center Drive, City, State 12345', '08:00:00', '23:00:00', 30, 20, 'INR', '2025-09-16 08:54:41');

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `id` int(11) NOT NULL,
  `medicine_name` varchar(100) NOT NULL,
  `generic_name` varchar(100) DEFAULT NULL,
  `category` varchar(50) DEFAULT NULL,
  `quantity` int(11) DEFAULT '0',
  `unit_price` decimal(10,2) DEFAULT '0.00',
  `expiry_date` date DEFAULT NULL,
  `supplier` varchar(100) DEFAULT NULL,
  `batch_number` varchar(50) DEFAULT NULL,
  `minimum_stock` int(11) DEFAULT '10',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) DEFAULT NULL,
  `appointment_id` int(11) DEFAULT NULL,
  `invoice_number` varchar(50) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `paid_amount` decimal(10,2) DEFAULT '0.00',
  `status` enum('Pending','Paid','Cancelled') DEFAULT 'Pending',
  `invoice_date` date NOT NULL,
  `due_date` date DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `patient_id`, `doctor_id`, `appointment_id`, `invoice_number`, `total_amount`, `paid_amount`, `status`, `invoice_date`, `due_date`, `payment_method`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 1, NULL, 'INV-1757750647046-1', 50.00, 0.00, 'Cancelled', '2025-09-13', '2025-09-19', NULL, 'asasasas', '2025-09-13 15:04:07', '2025-09-13 15:04:11'),
(2, 2, 1, NULL, 'INV-1757774013401-2', 10.00, 10.00, 'Paid', '2025-09-13', '2025-09-15', 'Cash', 'testing', '2025-09-13 21:33:33', '2025-09-15 19:10:13'),
(3, 92, 22, NULL, 'INV-1758012847335-3', 200.00, 200.00, 'Paid', '2025-09-17', '2025-09-18', 'Cash', NULL, '2025-09-16 08:54:07', '2025-09-16 08:54:23');

-- --------------------------------------------------------

--
-- Table structure for table `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` int(11) NOT NULL,
  `invoice_id` int(11) NOT NULL,
  `item_type` enum('Consultation','Lab Test','Medicine','Room Charges','Equipment','Procedure','Other') NOT NULL DEFAULT 'Other',
  `item_name` varchar(255) NOT NULL,
  `item_code` varchar(50) DEFAULT NULL,
  `description` text,
  `quantity` int(11) NOT NULL DEFAULT '1',
  `unit` varchar(20) NOT NULL DEFAULT 'pcs',
  `unit_price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `discount_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `tax_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `tax_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `final_amount` decimal(10,2) NOT NULL,
  `is_taxable` tinyint(1) NOT NULL DEFAULT '1',
  `notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `invoice_items`
--

INSERT INTO `invoice_items` (`id`, `invoice_id`, `item_type`, `item_name`, `item_code`, `description`, `quantity`, `unit`, `unit_price`, `total_price`, `discount_percentage`, `discount_amount`, `tax_percentage`, `tax_amount`, `final_amount`, `is_taxable`, `notes`, `created_at`, `updated_at`) VALUES
(18, 3, 'Medicine', 'Bandage', NULL, NULL, 100, 'pcs', 2.00, 200.00, 0.00, 0.00, 0.00, 0.00, 0.00, 1, NULL, '2025-09-16 08:54:07', '2025-09-16 08:54:07');

-- --------------------------------------------------------

--
-- Table structure for table `lab_tests`
--

CREATE TABLE `lab_tests` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `test_name` varchar(100) NOT NULL,
  `status` enum('Pending','In Progress','Completed') DEFAULT 'Pending',
  `requested_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  `results` text
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `medical_notes`
--

CREATE TABLE `medical_notes` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `appointment_id` int(11) DEFAULT NULL,
  `note_text` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `patients`
--

CREATE TABLE `patients` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `address_line1` varchar(255) DEFAULT NULL,
  `address_line2` varchar(255) DEFAULT NULL,
  `gender` enum('Male','Female','Other') NOT NULL,
  `dob` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `patients`
--

INSERT INTO `patients` (`id`, `name`, `email`, `phone`, `image`, `address_line1`, `address_line2`, `gender`, `dob`, `created_at`, `updated_at`) VALUES
(1, 'Alexander Johnson', 'alex.johnson@email.com', '+1234567940', 'patient1.jpg', '123 Main Street', 'Apartment 1A', 'Male', '1985-03-15', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(2, 'Emma Williams', 'emma.williams@email.com', '+1234567941', 'patient2.jpg', '456 Oak Avenue', 'Suite 2B', 'Female', '1992-07-22', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(3, 'Michael Brown', 'michael.brown@email.com', '+1234567942', 'patient3.jpg', '789 Pine Road', 'Unit 3C', 'Male', '1978-11-08', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(4, 'Olivia Davis', 'olivia.davis@email.com', '+1234567943', 'patient4.jpg', '321 Elm Street', 'Floor 4', 'Female', '1995-01-30', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(5, 'William Miller', 'william.miller@email.com', '+1234567944', 'patient5.jpg', '654 Maple Lane', 'Apt 5D', 'Male', '1983-09-12', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(6, 'Sophia Wilson', 'sophia.wilson@email.com', '+1234567945', 'patient6.jpg', '987 Birch Way', 'Room 6E', 'Female', '1990-05-18', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(7, 'James Moore', 'james.moore@email.com', '+1234567946', 'patient7.jpg', '147 Cedar Drive', 'Unit 7F', 'Male', '1987-12-03', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(8, 'Isabella Taylor', 'isabella.taylor@email.com', '+1234567947', 'patient8.jpg', '258 Willow Street', 'Apt 8G', 'Female', '1993-08-25', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(9, 'Benjamin Anderson', 'benjamin.anderson@email.com', '+1234567948', 'patient9.jpg', '369 Spruce Avenue', 'Suite 9H', 'Male', '1981-04-14', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(10, 'Mia Thomas', 'mia.thomas@email.com', '+1234567949', 'patient10.jpg', '741 Fir Road', 'Floor 10I', 'Female', '1989-10-07', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(11, 'Lucas Jackson', 'lucas.jackson@email.com', '+1234567950', 'patient11.jpg', '852 Ash Lane', 'Apt 11J', 'Male', '1986-06-19', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(12, 'Charlotte White', 'charlotte.white@email.com', '+1234567951', 'patient12.jpg', '963 Poplar Way', 'Unit 12K', 'Female', '1991-02-28', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(13, 'Henry Harris', 'henry.harris@email.com', '+1234567952', 'patient13.jpg', '174 Hickory Drive', 'Room 13L', 'Male', '1984-11-16', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(14, 'Amelia Martin', 'amelia.martin@email.com', '+1234567953', 'patient14.jpg', '285 Walnut Street', 'Apt 14M', 'Female', '1988-07-04', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(15, 'Alexander Thompson', 'alex.thompson@email.com', '+1234567954', 'patient15.jpg', '396 Chestnut Avenue', 'Suite 15N', 'Male', '1982-03-21', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(16, 'Harper Garcia', 'harper.garcia@email.com', '+1234567955', 'patient16.jpg', '507 Beech Road', 'Floor 16O', 'Female', '1994-09-13', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(17, 'Sebastian Martinez', 'sebastian.martinez@email.com', '+1234567956', 'patient17.jpg', '618 Sycamore Lane', 'Unit 17P', 'Male', '1980-12-09', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(18, 'Evelyn Robinson', 'evelyn.robinson@email.com', '+1234567957', 'patient18.jpg', '729 Magnolia Way', 'Apt 18Q', 'Female', '1987-05-26', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(19, 'Jack Clark', 'jack.clark@email.com', '+1234567958', 'patient19.jpg', '840 Dogwood Drive', 'Room 19R', 'Male', '1985-01-11', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(20, 'Abigail Rodriguez', 'abigail.rodriguez@email.com', '+1234567959', 'patient20.jpg', '951 Redwood Street', 'Suite 20S', 'Female', '1992-08-17', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(21, 'Daniel Lewis', 'daniel.lewis@email.com', '+1234567960', 'patient21.jpg', '123 First Avenue', 'Apt 21A', 'Male', '1979-04-05', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(22, 'Emily Lee', 'emily.lee@email.com', '+1234567961', 'patient22.jpg', '456 Second Street', 'Unit 22B', 'Female', '1996-10-12', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(23, 'Matthew Walker', 'matthew.walker@email.com', '+1234567962', 'patient23.jpg', '789 Third Road', 'Floor 23C', 'Male', '1983-06-28', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(24, 'Madison Hall', 'madison.hall@email.com', '+1234567963', 'patient24.jpg', '321 Fourth Lane', 'Apt 24D', 'Female', '1991-02-14', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(25, 'David Allen', 'david.allen@email.com', '+1234567964', 'patient25.jpg', '654 Fifth Way', 'Room 25E', 'Male', '1988-11-30', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(26, 'Elizabeth Young', 'elizabeth.young@email.com', '+1234567965', 'patient26.jpg', '987 Sixth Drive', 'Suite 26F', 'Female', '1984-07-16', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(27, 'Joseph Hernandez', 'joseph.hernandez@email.com', '+1234567966', 'patient27.jpg', '147 Seventh Street', 'Unit 27G', 'Male', '1990-03-03', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(28, 'Victoria King', 'victoria.king@email.com', '+1234567967', 'patient28.jpg', '258 Eighth Avenue', 'Apt 28H', 'Female', '1986-09-20', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(29, 'Andrew Wright', 'andrew.wright@email.com', '+1234567968', 'patient29.jpg', '369 Ninth Road', 'Floor 29I', 'Male', '1993-05-07', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(30, 'Grace Lopez', 'grace.lopez@email.com', '+1234567969', 'patient30.jpg', '741 Tenth Lane', 'Room 30J', 'Female', '1982-12-24', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(31, 'Ryan Hill', 'ryan.hill@email.com', '+1234567970', 'patient31.jpg', '852 Eleventh Way', 'Suite 31K', 'Male', '1989-08-11', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(32, 'Chloe Scott', 'chloe.scott@email.com', '+1234567971', 'patient32.jpg', '963 Twelfth Drive', 'Unit 32L', 'Female', '1987-04-27', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(33, 'Joshua Green', 'joshua.green@email.com', '+1234567972', 'patient33.jpg', '174 Thirteenth Street', 'Apt 33M', 'Male', '1994-01-13', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(34, 'Zoe Adams', 'zoe.adams@email.com', '+1234567973', 'patient34.jpg', '285 Fourteenth Avenue', 'Floor 34N', 'Female', '1981-10-01', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(35, 'Nathan Baker', 'nathan.baker@email.com', '+1234567974', 'patient35.jpg', '396 Fifteenth Road', 'Room 35O', 'Male', '1988-06-18', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(36, 'Lily Gonzalez', 'lily.gonzalez@email.com', '+1234567975', 'patient36.jpg', '507 Sixteenth Lane', 'Suite 36P', 'Female', '1985-02-05', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(37, 'Caleb Nelson', 'caleb.nelson@email.com', '+1234567976', 'patient37.jpg', '618 Seventeenth Way', 'Unit 37Q', 'Male', '1992-11-22', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(38, 'Hannah Carter', 'hannah.carter@email.com', '+1234567977', 'patient38.jpg', '729 Eighteenth Drive', 'Apt 38R', 'Female', '1983-07-09', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(39, 'Elijah Mitchell', 'elijah.mitchell@email.com', '+1234567978', 'patient39.jpg', '840 Nineteenth Street', 'Floor 39S', 'Male', '1990-03-26', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(40, 'Aria Perez', 'aria.perez@email.com', '+1234567979', 'patient40.jpg', '951 Twentieth Avenue', 'Room 40T', 'Female', '1986-12-12', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(41, 'Samuel Roberts', 'samuel.roberts@email.com', '+1234567980', 'patient41.jpg', '111 Park Street', 'Apt 41', 'Male', '1977-05-15', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(42, 'Scarlett Turner', 'scarlett.turner@email.com', '+1234567981', 'patient42.jpg', '222 Garden Avenue', 'Unit 42', 'Female', '1995-11-08', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(43, 'Owen Phillips', 'owen.phillips@email.com', '+1234567982', 'patient43.jpg', '333 Forest Road', 'Suite 43', 'Male', '1984-08-23', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(44, 'Penelope Campbell', 'penelope.campbell@email.com', '+1234567983', 'patient44.jpg', '444 River Lane', 'Floor 44', 'Female', '1991-04-10', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(45, 'Luke Parker', 'luke.parker@email.com', '+1234567984', 'patient45.jpg', '555 Mountain Way', 'Apt 45', 'Male', '1988-01-27', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(46, 'Layla Evans', 'layla.evans@email.com', '+1234567985', 'patient46.jpg', '666 Valley Drive', 'Room 46', 'Female', '1993-09-14', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(47, 'Gabriel Edwards', 'gabriel.edwards@email.com', '+1234567986', 'patient47.jpg', '777 Ocean Street', 'Unit 47', 'Male', '1980-06-01', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(48, 'Nora Collins', 'nora.collins@email.com', '+1234567987', 'patient48.jpg', '888 Lake Avenue', 'Suite 48', 'Female', '1987-02-18', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(49, 'Julian Stewart', 'julian.stewart@email.com', '+1234567988', 'patient49.jpg', '999 Hill Road', 'Floor 49', 'Male', '1985-10-05', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(50, 'Riley Sanchez', 'riley.sanchez@email.com', '+1234567989', 'patient50.jpg', '101 Bridge Lane', 'Apt 50', 'Female', '1992-07-22', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(51, 'Levi Morris', 'levi.morris@email.com', '+1234567990', 'patient51.jpg', '202 Tower Way', 'Room 51', 'Male', '1989-03-09', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(52, 'Aubrey Rogers', 'aubrey.rogers@email.com', '+1234567991', 'patient52.jpg', '303 Castle Drive', 'Unit 52', 'Female', '1986-11-26', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(53, 'Wyatt Reed', 'wyatt.reed@email.com', '+1234567992', 'patient53.jpg', '404 Palace Street', 'Suite 53', 'Male', '1983-08-13', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(54, 'Zoey Cook', 'zoey.cook@email.com', '+1234567993', 'patient54.jpg', '505 Manor Avenue', 'Floor 54', 'Female', '1990-04-30', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(55, 'Grayson Bailey', 'grayson.bailey@email.com', '+1234567994', 'patient55.jpg', '606 Estate Road', 'Apt 55', 'Male', '1987-12-17', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(56, 'Stella Rivera', 'stella.rivera@email.com', '+1234567995', 'patient56.jpg', '707 Villa Lane', 'Room 56', 'Female', '1994-09-04', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(57, 'Leo Cooper', 'leo.cooper@email.com', '+1234567996', 'patient57.jpg', '808 Mansion Way', 'Unit 57', 'Male', '1981-05-21', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(58, 'Violet Richardson', 'violet.richardson@email.com', '+1234567997', 'patient58.jpg', '909 Cottage Drive', 'Suite 58', 'Female', '1988-01-08', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(59, 'Jaxon Cox', 'jaxon.cox@email.com', '+1234567998', 'patient59.jpg', '1010 Cabin Street', 'Floor 59', 'Male', '1985-10-25', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(60, 'Aurora Howard', 'aurora.howard@email.com', '+1234567999', 'patient60.jpg', '1111 Lodge Avenue', 'Apt 60', 'Female', '1992-06-12', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(61, 'Mason Ward', 'mason.ward@email.com', '+1234568000', 'patient61.jpg', '1212 Plaza Road', 'Room 61', 'Male', '1984-02-28', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(62, 'Savannah Torres', 'savannah.torres@email.com', '+1234568001', 'patient62.jpg', '1313 Square Lane', 'Unit 62', 'Female', '1991-11-15', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(63, 'Lincoln Peterson', 'lincoln.peterson@email.com', '+1234568002', 'patient63.jpg', '1414 Circle Way', 'Suite 63', 'Male', '1988-07-02', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(64, 'Bella Gray', 'bella.gray@email.com', '+1234568003', 'patient64.jpg', '1515 Triangle Drive', 'Floor 64', 'Female', '1993-03-19', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(65, 'Hudson Ramirez', 'hudson.ramirez@email.com', '+1234568004', 'patient65.jpg', '1616 Diamond Street', 'Apt 65', 'Male', '1980-12-06', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(66, 'Skylar James', 'skylar.james@email.com', '+1234568005', 'patient66.jpg', '1717 Ruby Avenue', 'Room 66', 'Female', '1987-08-23', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(67, 'Carter Watson', 'carter.watson@email.com', '+1234568006', 'patient67.jpg', '1818 Pearl Road', 'Unit 67', 'Male', '1985-04-10', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(68, 'Luna Brooks', 'luna.brooks@email.com', '+1234568007', 'patient68.jpg', '1919 Gold Lane', 'Suite 68', 'Female', '1992-01-27', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(69, 'Easton Kelly', 'easton.kelly@email.com', '+1234568008', 'patient69.jpg', '2020 Silver Way', 'Floor 69', 'Male', '1989-09-14', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(70, 'Paisley Sanders', 'paisley.sanders@email.com', '+1234568009', 'patient70.jpg', '2121 Bronze Drive', 'Apt 70', 'Female', '1986-05-01', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(71, 'Asher Price', 'asher.price@email.com', '+1234568010', 'patient71.jpg', '2222 Copper Street', 'Room 71', 'Male', '1983-01-18', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(72, 'Hazel Bennett', 'hazel.bennett@email.com', '+1234568011', 'patient72.jpg', '2323 Iron Avenue', 'Unit 72', 'Female', '1990-10-05', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(73, 'Axel Wood', 'axel.wood@email.com', '+1234568012', 'patient73.jpg', '2424 Steel Road', 'Suite 73', 'Male', '1987-06-22', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(74, 'Claire Barnes', 'claire.barnes@email.com', '+1234568013', 'patient74.jpg', '2525 Aluminum Lane', 'Floor 74', 'Female', '1994-02-09', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(75, 'Maverick Ross', 'maverick.ross@email.com', '+1234568014', 'patient75.jpg', '2626 Titanium Way', 'Apt 75', 'Male', '1981-11-26', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(76, 'Ellie Henderson', 'ellie.henderson@email.com', '+1234568015', 'patient76.jpg', '2727 Platinum Drive', 'Room 76', 'Female', '1988-07-13', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(77, 'Kai Coleman', 'kai.coleman@email.com', '+1234568016', 'patient77.jpg', '2828 Crystal Street', 'Unit 77', 'Male', '1985-03-30', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(78, 'Nova Jenkins', 'nova.jenkins@email.com', '+1234568017', 'patient78.jpg', '2929 Marble Avenue', 'Suite 78', 'Female', '1992-12-17', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(79, 'Brayden Perry', 'brayden.perry@email.com', '+1234568018', 'patient79.jpg', '3030 Granite Road', 'Floor 79', 'Male', '1989-08-04', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(80, 'Willow Powell', 'willow.powell@email.com', '+1234568019', 'patient80.jpg', '3131 Slate Lane', 'Apt 80', 'Female', '1986-04-21', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(81, 'Miles Long', 'miles.long@email.com', '+1234568020', 'patient81.jpg', '3232 Quartz Way', 'Room 81', 'Male', '1983-12-08', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(82, 'Kinsley Hughes', 'kinsley.hughes@email.com', '+1234568021', 'patient82.jpg', '3333 Jade Drive', 'Unit 82', 'Female', '1990-09-25', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(83, 'Adrian Flores', 'adrian.flores@email.com', '+1234568022', 'patient83.jpg', '3434 Onyx Street', 'Suite 83', 'Male', '1987-05-12', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(84, 'Natalie Washington', 'natalie.washington@email.com', '+1234568023', 'patient84.jpg', '3535 Opal Avenue', 'Floor 84', 'Female', '1994-01-29', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(85, 'Colton Butler', 'colton.butler@email.com', '+1234568024', 'patient85.jpg', '3636 Topaz Road', 'Apt 85', 'Male', '1981-10-16', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(86, 'Madelyn Simmons', 'madelyn.simmons@email.com', '+1234568025', 'patient86.jpg', '3737 Amber Lane', 'Room 86', 'Female', '1988-06-03', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(87, 'Bryce Foster', 'bryce.foster@email.com', '+1234568026', 'patient87.jpg', '3838 Coral Way', 'Unit 87', 'Male', '1985-02-20', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(88, 'Delilah Gonzales', 'delilah.gonzales@email.com', '+1234568027', 'patient88.jpg', '3939 Turquoise Drive', 'Suite 88', 'Female', '1992-11-07', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(89, 'Ryder Bryant', 'ryder.bryant@email.com', '+1234568028', 'patient89.jpg', '4040 Emerald Street', 'Floor 89', 'Male', '1989-07-24', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(90, 'Serenity Alexander', 'serenity.alexander@email.com', '+1234568029', 'patient90.jpg', '4141 Sapphire Avenue', 'Apt 90', 'Female', '1986-03-11', '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(91, 'Admin User', 'test@email.com', '9163800979', NULL, 'test', 'test1', 'Male', '2025-09-03', '2025-09-13 18:48:01', '2025-09-13 18:48:01'),
(92, 'test user', 'test@gmail.com', '123456789', NULL, 'test', '', 'Male', '2025-09-04', '2025-09-13 21:35:37', '2025-09-13 21:35:37'),
(93, 'Basic Wash', 'demo@example.com', '1234567890', NULL, 'test', 'test', 'Male', '2025-09-01', '2025-09-15 12:55:20', '2025-09-15 12:55:20');

-- --------------------------------------------------------

--
-- Table structure for table `prescriptions`
--

CREATE TABLE `prescriptions` (
  `id` int(11) NOT NULL,
  `patient_id` int(11) NOT NULL,
  `doctor_id` int(11) NOT NULL,
  `appointment_id` int(11) DEFAULT NULL,
  `prescription_date` date NOT NULL,
  `notes` text,
  `fulfilled` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `prescription_medications`
--

CREATE TABLE `prescription_medications` (
  `id` int(11) NOT NULL,
  `prescription_id` int(11) NOT NULL,
  `medication_name` varchar(100) NOT NULL,
  `dosage` varchar(50) DEFAULT NULL,
  `frequency` varchar(50) DEFAULT NULL,
  `duration` varchar(50) DEFAULT NULL,
  `instructions` text
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `receptionists`
--

CREATE TABLE `receptionists` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `department` varchar(100) DEFAULT NULL,
  `shift` varchar(50) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `receptionists`
--

INSERT INTO `receptionists` (`id`, `user_id`, `department`, `shift`, `created_at`, `updated_at`) VALUES
(1, 19, 'Front Desk', 'Morning', '2025-09-13 18:39:57', '2025-09-13 18:39:57'),
(2, 23, 'Front Desk', 'Morning', '2025-09-13 18:40:39', '2025-09-13 18:40:39');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('Admin','Doctor','Receptionist','Pharmacist') NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `phone`, `image`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'John Admin', 'admin@hospital.com', '$2a$12$1/yJIQr1OZ.qsDAohc6T1O.Wc0bs7sRKhjJSw15A6/Vlh.kfoS8UG', 'Admin', '+1234567890', 'admin1.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 20:26:30'),
(2, 'Sarah Manager', 'sarah.admin@hospital.com', '$2a$12$1/yJIQr1OZ.qsDAohc6T1O.Wc0bs7sRKhjJSw15A6/Vlh.kfoS8UG', 'Admin', '+1234567891', 'admin2.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 17:46:26'),
(3, 'Dr. Michael Smith', 'dr.smith@hospital.com', '$2a$12$1/yJIQr1OZ.qsDAohc6T1O.Wc0bs7sRKhjJSw15A6/Vlh.kfoS8UG', 'Doctor', '+1234567892', 'doctor1.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 17:46:26'),
(4, 'Dr. Emily Johnson', 'dr.johnson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Receptionist', '+1234567893', 'doctor2.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:48:41'),
(5, 'Dr. David Brown', 'dr.brown@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567894', 'doctor3.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:48:48'),
(6, 'Dr. Lisa Davis', 'dr.davis@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567895', 'doctor4.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:48:58'),
(7, 'Dr. Robert Wilson', 'dr.wilson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567896', 'doctor5.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:07'),
(8, 'Dr. Jennifer Miller', 'dr.miller@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567897', 'doctor6.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:14'),
(9, 'Dr. James Anderson', 'dr.anderson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567898', 'doctor7.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:20'),
(10, 'Dr. Mary Taylor', 'dr.taylor@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567899', 'doctor8.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:27'),
(11, 'Dr. Christopher Thomas', 'dr.thomas@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567900', 'doctor9.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:34'),
(12, 'Dr. Patricia Jackson', 'dr.jackson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567901', 'doctor10.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:42'),
(13, 'Dr. Mark White', 'dr.white@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567902', 'doctor11.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:49'),
(14, 'Dr. Linda Harris', 'dr.harris@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567903', 'doctor12.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:49:56'),
(15, 'Dr. Steven Martin', 'dr.martin@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567904', 'doctor13.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:03'),
(16, 'Dr. Barbara Thompson', 'dr.thompson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567905', 'doctor14.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:11'),
(17, 'Dr. Kevin Garcia', 'dr.garcia@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567906', 'doctor15.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:17'),
(18, 'Dr. Susan Martinez', 'dr.martinez@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567907', 'doctor16.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:25'),
(19, 'Dr. Paul Robinson', 'dr.robinson@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567908', 'doctor17.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:32'),
(20, 'Dr. Nancy Clark', 'dr.clark@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567909', 'doctor18.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:41'),
(21, 'Dr. Daniel Rodriguez', 'dr.rodriguez@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567910', 'doctor19.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:49'),
(22, 'Dr. Helen Lewis', 'dr.lewis@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Doctor', '+1234567911', 'doctor20.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:50:57'),
(23, 'Alice Reception', 'alice.reception@hospital.com', '$2a$12$bSlrADyWPvjZPsZEbNX2Mu0WeyFtUoGHi3zoIjdpKbz35Uts.jctW', 'Receptionist', '+1234567912', 'reception1.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 18:41:55'),
(24, 'Betty Front', 'betty.front@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Receptionist', '+1234567913', 'reception2.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:51:04'),
(25, 'Carol Desk', 'carol.desk@hospital.com', '$2a$12$iIzYyUaO4RKOUCLARg0uMOR3dZyavmeRBcBF9hy1aTSHOIkFm6dBi', 'Receptionist', '+1234567914', 'reception3.jpg', 1, '2025-09-13 13:42:56', '2025-09-15 12:51:11'),
(26, 'Diana Welcome', 'diana.welcome@hospital.com', '$2b$10$hashedpassword26', 'Receptionist', '+1234567915', 'reception4.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(27, 'Eva Register', 'eva.register@hospital.com', '$2b$10$hashedpassword27', 'Receptionist', '+1234567916', 'reception5.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(28, 'Fiona Schedule', 'fiona.schedule@hospital.com', '$2b$10$hashedpassword28', 'Receptionist', '+1234567917', 'reception6.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(29, 'Grace Counter', 'grace.counter@hospital.com', '$2b$10$hashedpassword29', 'Receptionist', '+1234567918', 'reception7.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(30, 'Hannah Info', 'hannah.info@hospital.com', '$2b$10$hashedpassword30', 'Receptionist', '+1234567919', 'reception8.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(31, 'Iris Help', 'iris.help@hospital.com', '$2b$10$hashedpassword31', 'Receptionist', '+1234567920', 'reception9.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(32, 'Julia Assist', 'julia.assist@hospital.com', '$2b$10$hashedpassword32', 'Receptionist', '+1234567921', 'reception10.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(33, 'Kate Support', 'kate.support@hospital.com', '$2b$10$hashedpassword33', 'Receptionist', '+1234567922', 'reception11.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(34, 'Laura Guide', 'laura.guide@hospital.com', '$2b$10$hashedpassword34', 'Receptionist', '+1234567923', 'reception12.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(35, 'Maria Service', 'maria.service@hospital.com', '$2b$10$hashedpassword35', 'Receptionist', '+1234567924', 'reception13.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(36, 'Nina Check', 'nina.check@hospital.com', '$2b$10$hashedpassword36', 'Receptionist', '+1234567925', 'reception14.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(37, 'Olivia Entry', 'olivia.entry@hospital.com', '$2b$10$hashedpassword37', 'Receptionist', '+1234567926', 'reception15.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(38, 'Peter Pharmacy', 'peter.pharmacy@hospital.com', '$2b$10$hashedpassword38', 'Pharmacist', '+1234567927', 'pharmacy1.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(39, 'Quinn Medicine', 'quinn.medicine@hospital.com', '$2b$10$hashedpassword39', 'Pharmacist', '+1234567928', 'pharmacy2.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(40, 'Rachel Drug', 'rachel.drug@hospital.com', '$2b$10$hashedpassword40', 'Pharmacist', '+1234567929', 'pharmacy3.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(41, 'Sam Prescription', 'sam.prescription@hospital.com', '$2b$10$hashedpassword41', 'Pharmacist', '+1234567930', 'pharmacy4.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(42, 'Tina Pills', 'tina.pills@hospital.com', '$2b$10$hashedpassword42', 'Pharmacist', '+1234567931', 'pharmacy5.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(43, 'Uma Medication', 'uma.medication@hospital.com', '$2b$10$hashedpassword43', 'Pharmacist', '+1234567932', 'pharmacy6.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(44, 'Victor Dosage', 'victor.dosage@hospital.com', '$2b$10$hashedpassword44', 'Pharmacist', '+1234567933', 'pharmacy7.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(45, 'Wendy Capsule', 'wendy.capsule@hospital.com', '$2b$10$hashedpassword45', 'Pharmacist', '+1234567934', 'pharmacy8.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(46, 'Xavier Tablet', 'xavier.tablet@hospital.com', '$2b$10$hashedpassword46', 'Pharmacist', '+1234567935', 'pharmacy9.jpg', 1, '2025-09-13 13:42:56', '2025-09-13 13:42:56'),
(47, 'Yara Syrup', 'yara.syrup@hospital.com', '$2b$10$hashedpassword47', 'Pharmacist', '+1234567936', 'pharmacy10.jpg', 0, '2025-09-13 13:42:56', '2025-09-13 15:35:13'),
(48, 'test', 'test@gmail.com', '$2b$10$pLaHYAtxf4a/B3QPi/lxjOO1B2JJ/FpJH7/7g.jEOumW8oleERrdW', 'Admin', NULL, NULL, 1, '2025-09-13 20:14:45', '2025-09-13 20:14:45'),
(51, 'Sanjay Singh', 'sanjay.singh@gmail.com', '$2b$10$6VEd.LJ51VVBqXObk5MimugCPRrlnAhfZ/Bq6GZAxSHdXTlBLXUT2', 'Admin', NULL, 'https://res.cloudinary.com/dmqisheme/image/upload/v1757773557/r5aepu67e3wzcbmrj83t.png', 1, '2025-09-13 21:25:58', '2025-09-13 21:29:52'),
(52, 'Dr Harsh', 'harsh@gmail.com', '$2b$10$MBJib6iP0w1NLYNSYhPupuvFJTNbQbHsiBxwo9L5Adea8FdOAn4bK', 'Doctor', NULL, 'https://res.cloudinary.com/dmqisheme/image/upload/v1757937647/komdq8onaep8q9mv0vco.png', 1, '2025-09-15 12:00:47', '2025-09-15 12:00:47');

-- --------------------------------------------------------

--
-- Table structure for table `visitors`
--

CREATE TABLE `visitors` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `purpose` varchar(255) NOT NULL,
  `patient_name` varchar(100) DEFAULT NULL,
  `patient_id` int(11) DEFAULT NULL,
  `relationship` varchar(50) DEFAULT NULL,
  `visitor_type` enum('Patient Relative','Business','Official','Vendor','Other') NOT NULL DEFAULT 'Patient Relative',
  `check_in_time` datetime NOT NULL,
  `check_out_time` datetime DEFAULT NULL,
  `receptionist_id` int(11) DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_appointments_patient` (`patient_id`),
  ADD KEY `idx_appointments_doctor` (`doctor_id`),
  ADD KEY `idx_appointments_date` (`date`),
  ADD KEY `idx_appointments_slot_date` (`slot_date`),
  ADD KEY `idx_appointments_status` (`cancelled`,`is_completed`);

--
-- Indexes for table `billing`
--
ALTER TABLE `billing`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `bill_number` (`bill_number`),
  ADD KEY `idx_patient_id` (`patient_id`),
  ADD KEY `idx_doctor_id` (`doctor_id`),
  ADD KEY `idx_appointment_id` (`appointment_id`),
  ADD KEY `idx_receptionist_id` (`receptionist_id`),
  ADD KEY `idx_bill_number` (`bill_number`),
  ADD KEY `idx_payment_status` (`payment_status`),
  ADD KEY `idx_issue_date` (`issue_date`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD KEY `head_doctor_id` (`head_doctor_id`),
  ADD KEY `idx_departments_name` (`name`);

--
-- Indexes for table `doctors`
--
ALTER TABLE `doctors`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_doctors_speciality` (`speciality`),
  ADD KEY `idx_doctors_available` (`available`),
  ADD KEY `idx_doctors_fees` (`fees`);

--
-- Indexes for table `hospital_settings`
--
ALTER TABLE `hospital_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_inventory_name` (`medicine_name`),
  ADD KEY `idx_inventory_category` (`category`),
  ADD KEY `idx_inventory_quantity` (`quantity`),
  ADD KEY `idx_inventory_expiry` (`expiry_date`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoice_number` (`invoice_number`),
  ADD KEY `doctor_id` (`doctor_id`),
  ADD KEY `appointment_id` (`appointment_id`),
  ADD KEY `idx_invoices_patient` (`patient_id`),
  ADD KEY `idx_invoices_status` (`status`),
  ADD KEY `idx_invoices_date` (`invoice_date`),
  ADD KEY `idx_invoices_number` (`invoice_number`);

--
-- Indexes for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_billing_id` (`invoice_id`),
  ADD KEY `idx_item_type` (`item_type`),
  ADD KEY `idx_item_code` (`item_code`);

--
-- Indexes for table `lab_tests`
--
ALTER TABLE `lab_tests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_lab_tests_patient` (`patient_id`),
  ADD KEY `idx_lab_tests_doctor` (`doctor_id`),
  ADD KEY `idx_lab_tests_status` (`status`),
  ADD KEY `idx_lab_tests_requested` (`requested_at`);

--
-- Indexes for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `appointment_id` (`appointment_id`),
  ADD KEY `idx_medical_notes_patient` (`patient_id`),
  ADD KEY `idx_medical_notes_doctor` (`doctor_id`),
  ADD KEY `idx_medical_notes_date` (`created_at`);

--
-- Indexes for table `patients`
--
ALTER TABLE `patients`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_patients_name` (`name`),
  ADD KEY `idx_patients_email` (`email`),
  ADD KEY `idx_patients_phone` (`phone`),
  ADD KEY `idx_patients_dob` (`dob`);

--
-- Indexes for table `prescriptions`
--
ALTER TABLE `prescriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `appointment_id` (`appointment_id`),
  ADD KEY `idx_prescriptions_patient` (`patient_id`),
  ADD KEY `idx_prescriptions_doctor` (`doctor_id`),
  ADD KEY `idx_prescriptions_date` (`prescription_date`),
  ADD KEY `idx_prescriptions_fulfilled` (`fulfilled`);

--
-- Indexes for table `prescription_medications`
--
ALTER TABLE `prescription_medications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `prescription_id` (`prescription_id`);

--
-- Indexes for table `receptionists`
--
ALTER TABLE `receptionists`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_email` (`email`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_active` (`is_active`);

--
-- Indexes for table `visitors`
--
ALTER TABLE `visitors`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_patient_id` (`patient_id`),
  ADD KEY `idx_receptionist_id` (`receptionist_id`),
  ADD KEY `idx_visitor_type` (`visitor_type`),
  ADD KEY `idx_check_in_time` (`check_in_time`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `billing`
--
ALTER TABLE `billing`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `doctors`
--
ALTER TABLE `doctors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `hospital_settings`
--
ALTER TABLE `hospital_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `lab_tests`
--
ALTER TABLE `lab_tests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `medical_notes`
--
ALTER TABLE `medical_notes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `patients`
--
ALTER TABLE `patients`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=94;

--
-- AUTO_INCREMENT for table `prescriptions`
--
ALTER TABLE `prescriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `prescription_medications`
--
ALTER TABLE `prescription_medications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `receptionists`
--
ALTER TABLE `receptionists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- AUTO_INCREMENT for table `visitors`
--
ALTER TABLE `visitors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`head_doctor_id`) REFERENCES `doctors` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `doctors`
--
ALTER TABLE `doctors`
  ADD CONSTRAINT `doctors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `invoices_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `invoices_ibfk_3` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `fk_invoice_items_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `billing` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `invoice_items_ibfk_1` FOREIGN KEY (`invoice_id`) REFERENCES `billing` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lab_tests`
--
ALTER TABLE `lab_tests`
  ADD CONSTRAINT `lab_tests_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `lab_tests_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `medical_notes`
--
ALTER TABLE `medical_notes`
  ADD CONSTRAINT `medical_notes_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `medical_notes_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `medical_notes_ibfk_3` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `prescriptions`
--
ALTER TABLE `prescriptions`
  ADD CONSTRAINT `prescriptions_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prescriptions_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prescriptions_ibfk_3` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `prescription_medications`
--
ALTER TABLE `prescription_medications`
  ADD CONSTRAINT `prescription_medications_ibfk_1` FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `receptionists`
--
ALTER TABLE `receptionists`
  ADD CONSTRAINT `receptionists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `visitors`
--
ALTER TABLE `visitors`
  ADD CONSTRAINT `visitors_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `patients` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `visitors_ibfk_2` FOREIGN KEY (`receptionist_id`) REFERENCES `receptionists` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
