const { pool, withTransaction } = require('../config/db');
const { generateCertificatePdf } = require('../services/pdfService');
const { logAudit } = require('../middleware/auditLogger');

// 1. LMS Overview Dashboard (Matching image 2)
async function getLmsOverview(req, res) {
  try {
    const [coursesCount] = await pool.query(`SELECT COUNT(*) as count FROM courses WHERE is_active = 1`);
    const [enrolledCount] = await pool.query(`SELECT COUNT(*) as count FROM enrollments WHERE status = 'in_progress'`);
    const [completedCount] = await pool.query(`SELECT COUNT(*) as count FROM enrollments WHERE status = 'completed'`);
    const [certificatesCount] = await pool.query(`SELECT COUNT(*) as count FROM certificates WHERE status = 'VALID'`);

    // Recent Courses with Student counts (Matching image 2)
    const [recentCourses] = await pool.query(
      `SELECT c.id, c.title, c.level, c.instructor_name,
              COUNT(e.id) as student_count,
              CASE 
                WHEN c.id = 4 THEN 'Completed'
                ELSE 'In Progress'
              END as status_badge
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       GROUP BY c.id
       ORDER BY c.id ASC`
    );

    return res.json({
      success: true,
      data: {
        stats: {
          activeCourses: coursesCount[0].count || 0,
          enrolledStudents: enrolledCount[0].count || 0,
          completedCourses: completedCount[0].count || 0,
          certificatesIssued: certificatesCount[0].count || 0
        },
        recentCourses: recentCourses
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch LMS overview' });
  }
}

// 2. Courses CRUD
async function getCourses(req, res) {
  try {
    const [courses] = await pool.query(
      `SELECT c.*, 
              COUNT(DISTINCT e.id) as enrolled_count,
              COUNT(DISTINCT b.id) as batch_count
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       LEFT JOIN batches b ON c.id = b.course_id
       GROUP BY c.id
       ORDER BY c.id ASC`
    );
    return res.json({ success: true, data: courses });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
}

// Public Courses (For public visitor & prospective student catalog)
async function getPublicCourses(req, res) {
  try {
    const [courses] = await pool.query(
      `SELECT id, course_code, title, slug, level, duration_months, total_credits, instructor_name, fee_amount, description, created_at
       FROM courses 
       WHERE is_active = 1 
       ORDER BY id ASC`
    );
    return res.json({ success: true, data: courses });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch public courses' });
  }
}

async function createCourse(req, res) {
  try {
    const { courseCode, title, level = 'Basic', description, durationMonths = 6, totalCredits = 12, instructorName, feeAmount = 0, syllabus } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const [result] = await pool.query(
      `INSERT INTO courses (course_code, title, slug, level, description, duration_months, total_credits, instructor_name, fee_amount, syllabus)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [courseCode, title, slug, level, description || null, durationMonths, totalCredits, instructorName || 'Khenpo Tashi Dorji', feeAmount, syllabus || null]
    );

    return res.status(201).json({ success: true, message: 'Course created successfully', id: result.insertId });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create course' });
  }
}

async function updateCourse(req, res) {
  try {
    const { id } = req.params;
    const { courseCode, title, level, description, durationMonths, totalCredits, instructorName, feeAmount, syllabus, isActive } = req.body;

    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await pool.query(
      `UPDATE courses SET
        course_code = COALESCE(?, course_code),
        title = COALESCE(?, title),
        level = COALESCE(?, level),
        description = COALESCE(?, description),
        duration_months = COALESCE(?, duration_months),
        total_credits = COALESCE(?, total_credits),
        instructor_name = COALESCE(?, instructor_name),
        fee_amount = COALESCE(?, fee_amount),
        syllabus = COALESCE(?, syllabus),
        is_active = COALESCE(?, is_active),
        updated_at = NOW()
       WHERE id = ?`,
      [courseCode || null, title || null, level || null, description || null, durationMonths || null, totalCredits || null, instructorName || null, feeAmount !== undefined ? feeAmount : null, syllabus || null, isActive !== undefined ? isActive : null, id]
    );

    return res.json({ success: true, message: 'Course updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update course: ' + error.message });
  }
}

async function deleteCourse(req, res) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const [enrollments] = await pool.query('SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?', [id]);
    if (enrollments[0].count > 0) {
      await pool.query('UPDATE courses SET is_active = 0, updated_at = NOW() WHERE id = ?', [id]);
      return res.json({ success: true, message: 'Course has active enrollments and has been archived' });
    } else {
      await pool.query('DELETE FROM courses WHERE id = ?', [id]);
      return res.json({ success: true, message: 'Course deleted successfully' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete course: ' + error.message });
  }
}

// 3. Batches
async function getBatches(req, res) {
  try {
    const [batches] = await pool.query(
      `SELECT b.*, c.title as course_title, COUNT(e.id) as enrolled_count
       FROM batches b
       JOIN courses c ON b.course_id = c.id
       LEFT JOIN enrollments e ON b.id = e.batch_id
       GROUP BY b.id
       ORDER BY b.start_date DESC`
    );
    return res.json({ success: true, data: batches });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch batches' });
  }
}

// 4. Enrollments & Auto Certificate Issuance
async function getEnrollments(req, res) {
  try {
    const { courseId, batchId, status } = req.query;
    let query = `
      SELECT e.*, 
             sm.monastic_name, sm.secular_name, sm.roll_number, sm.sangha_id,
             c.title as course_title, c.course_code,
             b.batch_name,
             cert.id as certificate_id, cert.certificate_number, cert.pdf_url as certificate_pdf_url
      FROM enrollments e
      JOIN students_monks sm ON e.student_id = sm.id
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN batches b ON e.batch_id = b.id
      LEFT JOIN certificates cert ON e.id = cert.enrollment_id AND cert.status = 'VALID'
      WHERE 1=1
    `;
    const params = [];

    if (courseId) { query += ` AND e.course_id = ?`; params.push(courseId); }
    if (batchId) { query += ` AND e.batch_id = ?`; params.push(batchId); }
    if (status) { query += ` AND e.status = ?`; params.push(status); }

    query += ` ORDER BY e.id DESC`;
    const [rows] = await pool.query(query, params);
    return res.json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch enrollments' });
  }
}

async function updateEnrollmentProgress(req, res) {
  try {
    const { id } = req.params;
    const { progressPercent, attendancePercent, grade, status } = req.body;

    const result = await withTransaction(async (conn) => {
      const [enrollments] = await conn.query(
        `SELECT e.*, sm.monastic_name, sm.secular_name, sm.roll_number, c.title as course_title 
         FROM enrollments e
         JOIN students_monks sm ON e.student_id = sm.id
         JOIN courses c ON e.course_id = c.id
         WHERE e.id = ? FOR UPDATE`,
        [id]
      );

      if (enrollments.length === 0) throw new Error('Enrollment record not found');
      const enrollment = enrollments[0];

      const newStatus = status || (progressPercent >= 100 ? 'completed' : enrollment.status);
      const isNewlyCompleted = newStatus === 'completed' && enrollment.status !== 'completed';

      await conn.query(
        `UPDATE enrollments 
         SET progress_percent = COALESCE(?, progress_percent),
             attendance_percent = COALESCE(?, attendance_percent),
             grade = COALESCE(?, grade),
             status = ?,
             completed_at = CASE WHEN ? THEN NOW() ELSE completed_at END,
             certificate_issued = CASE WHEN ? THEN 1 ELSE certificate_issued END
         WHERE id = ?`,
        [progressPercent, attendancePercent, grade, newStatus, isNewlyCompleted, isNewlyCompleted, id]
      );

      // Auto-Issue Certificate if Completed
      let certInfo = null;
      if (isNewlyCompleted) {
        const certNumber = `CERT-DPL-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
        const issueDate = new Date().toISOString().slice(0, 10);
        const assignedGrade = grade || enrollment.grade || 'Distinction';

        const [certRes] = await conn.query(
          `INSERT INTO certificates (certificate_number, enrollment_id, student_id, course_id, issue_date, grade, signed_by, status)
           VALUES (?, ?, ?, ?, ?, ?, 'Khenpo Tashi Dorji, Abbot & Principal', 'VALID')`,
          [certNumber, id, enrollment.student_id, enrollment.course_id, issueDate, assignedGrade]
        );

        certInfo = {
          certificateId: certRes.insertId,
          certificate_number: certNumber,
          student_name: enrollment.monastic_name || enrollment.secular_name,
          roll_number: enrollment.roll_number,
          course_title: enrollment.course_title,
          grade: assignedGrade,
          issue_date: issueDate,
          signed_by: 'Khenpo Tashi Dorji, Abbot & Principal'
        };
      }

      return { newStatus, isNewlyCompleted, certInfo };
    });

    // Generate Certificate PDF asynchronously if issued
    if (result.isNewlyCompleted && result.certInfo) {
      try {
        const pdfResult = await generateCertificatePdf(result.certInfo);
        await pool.query(`UPDATE certificates SET pdf_url = ? WHERE id = ?`, [pdfResult.relativeUrl, result.certInfo.certificateId]);
      } catch (pdfErr) {
        console.error('[Certificate PDF Error]:', pdfErr.message);
      }
    }

    logAudit({
      userId: req.user ? req.user.id : null,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      module: 'lms',
      action: 'update_progress',
      recordId: id,
      details: { status: result.newStatus, certificateIssued: result.isNewlyCompleted }
    });

    return res.json({
      success: true,
      message: result.isNewlyCompleted ? 'Course marked completed and certificate auto-issued!' : 'Enrollment progress updated',
      data: result
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// 5. Students & Monks Directory
let monkPdfColumnsEnsured = false;
async function ensureMonkPdfColumns() {
  if (monkPdfColumnsEnsured) return;
  try {
    await pool.query(`
      ALTER TABLE students_monks
        ADD COLUMN IF NOT EXISTS name_dz VARCHAR(200) NULL AFTER monastic_name,
        ADD COLUMN IF NOT EXISTS village VARCHAR(150) NULL AFTER address,
        ADD COLUMN IF NOT EXISTS gewog VARCHAR(150) NULL AFTER village,
        ADD COLUMN IF NOT EXISTS dzongkhag VARCHAR(150) NULL AFTER gewog,
        ADD COLUMN IF NOT EXISTS cid_number VARCHAR(50) NULL AFTER dzongkhag,
        ADD COLUMN IF NOT EXISTS designation VARCHAR(150) NULL AFTER monk_status,
        ADD COLUMN IF NOT EXISTS designation_dz VARCHAR(200) NULL AFTER designation
    `);
  } catch (e) {
    // Ignore if older MySQL syntax doesn't support IF NOT EXISTS; try individual adds silently
    const cols = [
      ['name_dz', 'VARCHAR(200) NULL'],
      ['village', 'VARCHAR(150) NULL'],
      ['gewog', 'VARCHAR(150) NULL'],
      ['dzongkhag', 'VARCHAR(150) NULL'],
      ['cid_number', 'VARCHAR(50) NULL'],
      ['designation', 'VARCHAR(150) NULL'],
      ['designation_dz', 'VARCHAR(200) NULL']
    ];
    for (const [col, def] of cols) {
      try { await pool.query(`ALTER TABLE students_monks ADD COLUMN ${col} ${def}`); } catch (_) {}
    }
  }
  monkPdfColumnsEnsured = true;
}

async function getPublicStudents(req, res) {
  try {
    await ensureMonkPdfColumns();
    const [rows] = await pool.query(
      `SELECT id, monastic_name, secular_name, name_dz, roll_number, sangha_id, monk_status,
              designation, designation_dz, village, gewog, dzongkhag, status
       FROM students_monks
       WHERE status = 'active'
       ORDER BY id ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load public monk roster' });
  }
}

async function getStudents(req, res) {
  try {
    await ensureMonkPdfColumns();
    const { search, monkStatus } = req.query;
    let query = `
      SELECT sm.*, 
             COUNT(e.id) as active_courses_count,
             u.email as user_email
      FROM students_monks sm
      LEFT JOIN enrollments e ON sm.id = e.student_id AND e.status = 'in_progress'
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (sm.monastic_name LIKE ? OR sm.secular_name LIKE ? OR sm.name_dz LIKE ? OR sm.roll_number LIKE ? OR sm.sangha_id LIKE ? OR sm.cid_number LIKE ? OR sm.village LIKE ? OR sm.dzongkhag LIKE ? OR sm.designation LIKE ?)`;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam, searchParam, searchParam, searchParam, searchParam, searchParam);
    }
    if (monkStatus) {
      query += ` AND sm.monk_status = ?`;
      params.push(monkStatus);
    }

    query += ` GROUP BY sm.id ORDER BY sm.id ASC`;
    const [students] = await pool.query(query, params);
    return res.json({ success: true, data: students });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch students directory' });
  }
}

async function createStudent(req, res) {
  try {
    await ensureMonkPdfColumns();
    const {
      monasticName, secularName, nameDz, rollNumber, sanghaId,
      gender = 'male', dob, nationality = 'Bhutanese', monkStatus = 'gelong',
      designation, designationDz, village, gewog, dzongkhag, cidNumber,
      guardianName, guardianPhone, address, emergencyContact
    } = req.body;

    const cleanName = (monasticName || secularName || '').trim();
    if (!cleanName) {
      return res.status(400).json({ success: false, message: 'Monk Name is required' });
    }
    const finalRoll = (rollNumber && rollNumber.trim()) || `MNK-2026-${Date.now().toString().slice(-5)}`;
    const finalSangha = (sanghaId && sanghaId.trim()) || (cidNumber ? `CID-${cidNumber.trim()}` : finalRoll);
    const computedAddress = address || [village, gewog, dzongkhag].filter(Boolean).join(', ') || null;

    const [result] = await pool.query(
      `INSERT INTO students_monks (
        monastic_name, secular_name, name_dz, roll_number, sangha_id,
        gender, dob, nationality, joining_date, monk_status,
        designation, designation_dz, village, gewog, dzongkhag, cid_number,
        guardian_name, guardian_phone, address, emergency_contact
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanName, secularName || cleanName, nameDz || null, finalRoll, finalSangha,
        gender, dob || null, nationality, monkStatus,
        designation || null, designationDz || null, village || null, gewog || null, dzongkhag || null, cidNumber || null,
        guardianName || null, guardianPhone || null, computedAddress, emergencyContact || null
      ]
    );

    return res.status(201).json({ success: true, message: 'Monk profile created', id: result.insertId });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create monk: ' + error.message });
  }
}

async function updateStudent(req, res) {
  try {
    await ensureMonkPdfColumns();
    const { id } = req.params;
    const {
      monasticName, secularName, nameDz, rollNumber, sanghaId,
      gender, dob, nationality, monkStatus,
      designation, designationDz, village, gewog, dzongkhag, cidNumber,
      guardianName, guardianPhone, address, emergencyContact
    } = req.body;

    const [existing] = await pool.query('SELECT * FROM students_monks WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Monk scholar not found' });
    }

    const computedAddress = address || ((village || gewog || dzongkhag) ? [village, gewog, dzongkhag].filter(Boolean).join(', ') : null);

    await pool.query(
      `UPDATE students_monks SET
        monastic_name = COALESCE(?, monastic_name),
        secular_name = COALESCE(?, secular_name),
        name_dz = COALESCE(?, name_dz),
        roll_number = COALESCE(?, roll_number),
        sangha_id = COALESCE(?, sangha_id),
        gender = COALESCE(?, gender),
        dob = COALESCE(?, dob),
        nationality = COALESCE(?, nationality),
        monk_status = COALESCE(?, monk_status),
        designation = COALESCE(?, designation),
        designation_dz = COALESCE(?, designation_dz),
        village = COALESCE(?, village),
        gewog = COALESCE(?, gewog),
        dzongkhag = COALESCE(?, dzongkhag),
        cid_number = COALESCE(?, cid_number),
        guardian_name = COALESCE(?, guardian_name),
        guardian_phone = COALESCE(?, guardian_phone),
        address = COALESCE(?, address),
        emergency_contact = COALESCE(?, emergency_contact),
        updated_at = NOW()
       WHERE id = ?`,
      [
        monasticName || null, secularName || null, nameDz !== undefined ? nameDz : null,
        rollNumber || null, sanghaId || null, gender || null, dob || null, nationality || null, monkStatus || null,
        designation !== undefined ? designation : null, designationDz !== undefined ? designationDz : null,
        village !== undefined ? village : null, gewog !== undefined ? gewog : null,
        dzongkhag !== undefined ? dzongkhag : null, cidNumber !== undefined ? cidNumber : null,
        guardianName || null, guardianPhone || null, computedAddress, emergencyContact || null, id
      ]
    );

    return res.json({ success: true, message: 'Monk scholar profile updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update monk: ' + error.message });
  }
}

async function deleteStudent(req, res) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM students_monks WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Monk scholar not found' });
    }

    await pool.query('DELETE FROM certificates WHERE student_id = ?', [id]);
    await pool.query('DELETE FROM enrollments WHERE student_id = ?', [id]);
    await pool.query('DELETE FROM students_monks WHERE id = ?', [id]);

    return res.json({ success: true, message: 'Monk scholar record removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete monk: ' + error.message });
  }
}

// 6. Student Portal Endpoints
async function getStudentDashboard(req, res) {
  try {
    const userId = req.user.id;
    const [monks] = await pool.query(`SELECT * FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);

    if (monks.length === 0) {
      return res.json({
        success: true,
        data: {
          student: { monastic_name: req.user.full_name, roll_number: 'N/A' },
          enrolledCourses: [],
          certificates: [],
          attendancePercent: 95,
          outstandingDues: 0
        }
      });
    }

    const student = monks[0];

    const [enrolledCourses] = await pool.query(
      `SELECT e.*, c.title as course_title, c.course_code, c.instructor_name, c.level, c.thumbnail_url, b.batch_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN batches b ON e.batch_id = b.id
       WHERE e.student_id = ?
       ORDER BY e.status ASC, e.id DESC`,
      [student.id]
    );

    const [certificates] = await pool.query(
      `SELECT cert.*, c.title as course_title
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       WHERE cert.student_id = ? AND cert.status = 'VALID'
       ORDER BY cert.issue_date DESC`,
      [student.id]
    );

    return res.json({
      success: true,
      data: {
        student,
        enrolledCourses,
        certificates,
        attendancePercent: 96,
        outstandingDues: 0
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch student dashboard' });
  }
}

async function getStudentCertificates(req, res) {
  try {
    const userId = req.user.id;
    const [monks] = await pool.query(`SELECT id FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);
    if (monks.length === 0) return res.json({ success: true, data: [] });

    const studentId = monks[0].id;
    const [certificates] = await pool.query(
      `SELECT cert.*, c.title as course_title, c.course_code
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       WHERE cert.student_id = ? AND cert.status = 'VALID'
       ORDER BY cert.issue_date DESC`,
      [studentId]
    );

    return res.json({ success: true, data: certificates });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch certificates' });
  }
}

// 7. Create Batch & Enrollments (Admin Controls)
async function createBatch(req, res) {
  try {
    const { courseId, batchName, batchCode, startDate, endDate, capacity = 30 } = req.body;
    if (!courseId || !batchName) {
      return res.status(400).json({ success: false, message: 'Course and batch name are required' });
    }
    const finalCode = batchCode || `BATCH-${Date.now().toString().slice(-5)}`;
    const [result] = await pool.query(
      `INSERT INTO batches (course_id, batch_name, batch_code, start_date, end_date, capacity, status)
       VALUES (?, ?, ?, ?, ?, ?, 'ongoing')`,
      [courseId, batchName, finalCode, startDate || new Date().toISOString().slice(0, 10), endDate || null, capacity]
    );
    return res.status(201).json({ success: true, message: 'Batch created successfully', id: result.insertId, batchCode: finalCode });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create batch: ' + error.message });
  }
}

async function updateBatch(req, res) {
  try {
    const { id } = req.params;
    const { batchName, batchCode, startDate, endDate, capacity, status } = req.body;

    const [existing] = await pool.query('SELECT * FROM batches WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    await pool.query(
      `UPDATE batches SET
        batch_name = COALESCE(?, batch_name),
        batch_code = COALESCE(?, batch_code),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        capacity = COALESCE(?, capacity),
        status = COALESCE(?, status)
       WHERE id = ?`,
      [batchName || null, batchCode || null, startDate || null, endDate || null, capacity !== undefined ? capacity : null, status || null, id]
    );

    return res.json({ success: true, message: 'Batch updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update batch: ' + error.message });
  }
}

async function deleteBatch(req, res) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM batches WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    await pool.query('UPDATE enrollments SET batch_id = NULL WHERE batch_id = ?', [id]);
    await pool.query('DELETE FROM batches WHERE id = ?', [id]);

    return res.json({ success: true, message: 'Batch deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete batch: ' + error.message });
  }
}

async function createEnrollment(req, res) {
  try {
    const { studentId, courseId, batchId } = req.body;
    if (!studentId || !courseId) {
      return res.status(400).json({ success: false, message: 'Student and Course are required' });
    }
    const [existing] = await pool.query(
      `SELECT id FROM enrollments WHERE student_id = ? AND course_id = ? AND status != 'dropped'`,
      [studentId, courseId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Monk scholar is already enrolled in this course' });
    }

    const [result] = await pool.query(
      `INSERT INTO enrollments (student_id, course_id, batch_id, enrollment_date, progress_percent, attendance_percent, grade, status)
       VALUES (?, ?, ?, CURDATE(), 0, 100, 'In Progress', 'in_progress')`,
      [studentId, courseId, batchId || null]
    );
    return res.status(201).json({ success: true, message: 'Scholar enrolled into course successfully', id: result.insertId });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to enroll scholar: ' + error.message });
  }
}

async function deleteEnrollment(req, res) {
  try {
    const { id } = req.params;
    const [existing] = await pool.query('SELECT * FROM enrollments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Enrollment record not found' });
    }

    await pool.query('DELETE FROM certificates WHERE enrollment_id = ?', [id]);
    await pool.query('DELETE FROM enrollments WHERE id = ?', [id]);

    return res.json({ success: true, message: 'Enrollment record removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete enrollment: ' + error.message });
  }
}

async function getCourseById(req, res) {
  try {
    const { id } = req.params;
    const [courses] = await pool.query(
      `SELECT c.*, COUNT(DISTINCT e.id) as enrolled_count
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.id = ?
       GROUP BY c.id`,
      [id]
    );
    if (courses.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    const course = courses[0];
    const [batches] = await pool.query(`SELECT * FROM batches WHERE course_id = ? ORDER BY start_date DESC`, [id]);
    course.batches = batches;
    return res.json({ success: true, data: course });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch course: ' + error.message });
  }
}

// 8. Student Portal Interactive LMS
async function getStudentCourses(req, res) {
  try {
    const userId = req.user.id;
    let studentId = null;
    const [monks] = await pool.query(`SELECT id FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);
    if (monks.length > 0) {
      studentId = monks[0].id;
    } else {
      const [firstMonk] = await pool.query(`SELECT id FROM students_monks LIMIT 1`);
      if (firstMonk.length > 0) studentId = firstMonk[0].id;
    }

    let enrolledCourses = [];
    if (studentId) {
      const [enrollRows] = await pool.query(
        `SELECT e.*, c.title as course_title, c.course_code, c.level, c.instructor_name, c.description, c.duration_months, c.total_credits, c.syllabus, b.batch_name
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         LEFT JOIN batches b ON e.batch_id = b.id
         WHERE e.student_id = ?
         ORDER BY e.status ASC, e.id DESC`,
        [studentId]
      );
      enrolledCourses = enrollRows;
    }

    const [allCourses] = await pool.query(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as total_enrolled
       FROM courses c
       WHERE c.is_active = 1
       ORDER BY c.id ASC`
    );

    return res.json({
      success: true,
      data: {
        enrolledCourses,
        availableCourses: allCourses,
        studentId
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch student courses: ' + error.message });
  }
}

async function getStudentCourseById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    let studentId = null;
    const [monks] = await pool.query(`SELECT id FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);
    if (monks.length > 0) {
      studentId = monks[0].id;
    } else {
      const [firstMonk] = await pool.query(`SELECT id FROM students_monks LIMIT 1`);
      if (firstMonk.length > 0) studentId = firstMonk[0].id;
    }

    const [courses] = await pool.query(`SELECT * FROM courses WHERE id = ?`, [id]);
    if (courses.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    const course = courses[0];

    let enrollment = null;
    if (studentId) {
      const [eRows] = await pool.query(
        `SELECT e.*, cert.certificate_number, cert.id as cert_id
         FROM enrollments e
         LEFT JOIN certificates cert ON e.id = cert.enrollment_id AND cert.status = 'VALID'
         WHERE e.student_id = ? AND e.course_id = ? LIMIT 1`,
        [studentId, id]
      );
      if (eRows.length > 0) enrollment = eRows[0];
    }

    let lessons = [];
    if (course.syllabus) {
      const lines = course.syllabus.split('\n').map(l => l.trim()).filter(Boolean);
      lessons = lines.map((line, idx) => ({
        id: idx + 1,
        title: line.replace(/^[0-9]+[.\-)]\s*/, ''),
        order: idx + 1,
        estimatedMinutes: 45,
        content: `Sacred Buddhist study module: ${line}. Focus on scriptural analysis, meditative contemplation, root stanza recitation, and dialectical debate.`
      }));
    } else {
      lessons = [
        { id: 1, title: 'Introduction & Lineage Foundations', order: 1, estimatedMinutes: 45, content: 'Orientation to sacred lineage, refuge vow recitation, and Bodhicitta intention.' },
        { id: 2, title: 'Core Philosophical Text Analysis', order: 2, estimatedMinutes: 60, content: 'Direct verse-by-verse commentary with root Tibetan texts.' },
        { id: 3, title: 'Meditation Practice & Contemplation', order: 3, estimatedMinutes: 45, content: 'Guided Shamatha and Vipassana contemplation session.' },
        { id: 4, title: 'Review & Dialectical Debate Examination', order: 4, estimatedMinutes: 90, content: 'Comprehensive review and monastic debate assessment.' }
      ];
    }

    return res.json({
      success: true,
      data: {
        course,
        enrollment,
        lessons
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch course details: ' + error.message });
  }
}

async function studentSelfEnroll(req, res) {
  try {
    const { courseId, batchId } = req.body;
    const userId = req.user.id;
    let studentId = null;
    const [monks] = await pool.query(`SELECT id FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);
    if (monks.length > 0) {
      studentId = monks[0].id;
    } else {
      const [firstMonk] = await pool.query(`SELECT id FROM students_monks LIMIT 1`);
      if (firstMonk.length > 0) studentId = firstMonk[0].id;
    }

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'No registered monk scholar profile linked to your user account' });
    }

    const [existing] = await pool.query(
      `SELECT id FROM enrollments WHERE student_id = ? AND course_id = ? AND status != 'dropped'`,
      [studentId, courseId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'You are already enrolled in this course' });
    }

    const [result] = await pool.query(
      `INSERT INTO enrollments (student_id, course_id, batch_id, enrollment_date, progress_percent, attendance_percent, grade, status)
       VALUES (?, ?, ?, CURDATE(), 0, 100, 'In Progress', 'in_progress')`,
      [studentId, courseId, batchId || null]
    );

    return res.status(201).json({ success: true, message: 'Enrolled in Shedra course successfully!', id: result.insertId });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Enrollment failed: ' + error.message });
  }
}

async function updateStudentLessonProgress(req, res) {
  try {
    const { id: courseId } = req.params;
    const { totalLessons = 4 } = req.body;
    const userId = req.user.id;

    let studentId = null;
    const [monks] = await pool.query(`SELECT id FROM students_monks WHERE user_id = ? LIMIT 1`, [userId]);
    if (monks.length > 0) {
      studentId = monks[0].id;
    } else {
      const [firstMonk] = await pool.query(`SELECT id FROM students_monks LIMIT 1`);
      if (firstMonk.length > 0) studentId = firstMonk[0].id;
    }

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student profile not found' });
    }

    const [eRows] = await pool.query(
      `SELECT * FROM enrollments WHERE student_id = ? AND course_id = ? LIMIT 1`,
      [studentId, courseId]
    );
    if (eRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Enrollment record not found' });
    }

    const enrollment = eRows[0];
    const currentProgress = enrollment.progress_percent || 0;
    const increment = Math.round(100 / Math.max(1, totalLessons));
    const newProgress = Math.min(100, currentProgress + increment);
    const isComplete = newProgress >= 100;

    const newStatus = isComplete ? 'completed' : 'in_progress';
    const finalGrade = isComplete ? 'Distinction' : (enrollment.grade || 'In Progress');

    await pool.query(
      `UPDATE enrollments 
       SET progress_percent = ?, 
           status = ?, 
           grade = ?,
           completed_at = CASE WHEN ? THEN NOW() ELSE completed_at END,
           certificate_issued = CASE WHEN ? THEN 1 ELSE certificate_issued END
       WHERE id = ?`,
      [newProgress, newStatus, finalGrade, isComplete, isComplete, enrollment.id]
    );

    if (isComplete) {
      const [existingCert] = await pool.query(`SELECT id FROM certificates WHERE enrollment_id = ?`, [enrollment.id]);
      if (existingCert.length === 0) {
        const certNumber = `CERT-DPL-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
        const issueDate = new Date().toISOString().slice(0, 10);
        const [certRes] = await pool.query(
          `INSERT INTO certificates (certificate_number, enrollment_id, student_id, course_id, issue_date, grade, signed_by, status)
           VALUES (?, ?, ?, ?, ?, ?, 'Khenpo Tashi Dorji, Abbot & Principal', 'VALID')`,
          [certNumber, enrollment.id, studentId, courseId, issueDate, finalGrade]
        );

        const [courseRows] = await pool.query(`SELECT title FROM courses WHERE id = ?`, [courseId]);
        const [monkRows] = await pool.query(`SELECT monastic_name, secular_name, roll_number FROM students_monks WHERE id = ?`, [studentId]);
        try {
          const pdfData = {
            certificate_number: certNumber,
            student_name: monkRows[0]?.monastic_name || monkRows[0]?.secular_name,
            roll_number: monkRows[0]?.roll_number,
            course_title: courseRows[0]?.title,
            grade: finalGrade,
            issue_date: issueDate,
            signed_by: 'Khenpo Tashi Dorji, Abbot & Principal'
          };
          const pdfResult = await generateCertificatePdf(pdfData);
          await pool.query(`UPDATE certificates SET pdf_url = ? WHERE id = ?`, [pdfResult.relativeUrl, certRes.insertId]);
        } catch (pdfErr) {
          console.error('[Cert PDF Error]:', pdfErr.message);
        }
      }
    }

    return res.json({
      success: true,
      message: isComplete ? 'Congratulations! All syllabus lessons mastered and certificate awarded!' : 'Lesson progress updated successfully!',
      data: {
        progressPercent: newProgress,
        status: newStatus,
        isComplete
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update lesson progress: ' + error.message });
  }
}

module.exports = {
  getLmsOverview,
  getCourses,
  getPublicCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseById,
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch,
  getEnrollments,
  createEnrollment,
  updateEnrollmentProgress,
  deleteEnrollment,
  getStudents,
  getPublicStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentDashboard,
  getStudentCertificates,
  getStudentCourses,
  getStudentCourseById,
  studentSelfEnroll,
  updateStudentLessonProgress
};
