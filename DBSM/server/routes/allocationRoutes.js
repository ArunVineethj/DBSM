const express = require('express');
const router = express.Router();
const Allocation = require('../models/Allocation');
const Trainee = require('../models/Trainee');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');
const { generateRoomAllocation } = require('../utils/allocationAlgorithm');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// @route   GET /api/allocations/active
// @desc    Get the current active allocation (public)
// @access  Public
router.get('/active', async (req, res) => {
  try {
    // Get the most recent active allocation
    const allocation = await Allocation.findOne({ isActive: true }).sort({ createdAt: -1 });

    if (!allocation) {
      return res.status(200).json({
        success: true,
        hasActiveAllocation: false,
        message: 'No active room allocation found',
        allocation: null
      });
    }

    // Calculate days remaining
    const now = new Date();
    const expiry = new Date(allocation.expiryDate);
    const diffTime = expiry - now;
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // If expired, mark as inactive
    if (daysRemaining === 0 && diffTime < 0) {
      allocation.isActive = false;
      await allocation.save();
      return res.status(200).json({
        success: true,
        hasActiveAllocation: false,
        message: 'Allocation has expired',
        allocation: null
      });
    }

    res.status(200).json({
      success: true,
      hasActiveAllocation: true,
      daysRemaining,
      allocation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching active allocation',
      error: error.message
    });
  }
});

// @route   GET /api/allocations
// @desc    Get all allocations (history)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const allocations = await Allocation.find().sort({ createdAt: -1 }).limit(20);

    res.status(200).json({
      success: true,
      count: allocations.length,
      allocations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching allocations',
      error: error.message
    });
  }
});

// @route   GET /api/allocations/:id
// @desc    Get a specific allocation
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: 'Allocation not found'
      });
    }

    const daysRemaining = allocation.getDaysRemaining();

    res.status(200).json({
      success: true,
      daysRemaining,
      allocation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching allocation',
      error: error.message
    });
  }
});

// @route   POST /api/allocations/generate
// @desc    Generate a new room allocation
// @access  Private
router.post('/generate', protect, async (req, res) => {
  try {
    const { durationDays } = req.body;

    if (!durationDays || durationDays < 1) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid duration in days (minimum 1)'
      });
    }

    // Fetch all active trainees and rooms
    const trainees = await Trainee.find({ isActive: true });
    const rooms = await Room.find({ isActive: true });

    if (trainees.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active trainees found. Please add trainees before generating allocation.'
      });
    }

    if (rooms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active rooms found. Please add rooms before generating allocation.'
      });
    }

    // Run the allocation algorithm
    const allocationResult = generateRoomAllocation(trainees, rooms, durationDays);

    // Deactivate all previous active allocations
    await Allocation.updateMany({ isActive: true }, { isActive: false });

    // Save the new allocation
    const newAllocation = await Allocation.create({
      allocationDate: allocationResult.allocationDate,
      expiryDate: allocationResult.expiryDate,
      durationDays: allocationResult.durationDays,
      allocations: allocationResult.allocations,
      totalTraineesAllocated: allocationResult.totalTraineesAllocated,
      totalRoomsUsed: allocationResult.totalRoomsUsed,
      boysAllocated: allocationResult.boysAllocated,
      girlsAllocated: allocationResult.girlsAllocated,
      isActive: true,
      createdBy: req.admin._id
    });

    res.status(201).json({
      success: true,
      message: 'Room allocation generated successfully!',
      daysRemaining: durationDays,
      statistics: allocationResult.statistics,
      warnings: allocationResult.warnings,
      unallocated: {
        boys: allocationResult.unallocatedBoys,
        girls: allocationResult.unallocatedGirls
      },
      allocation: newAllocation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating room allocation',
      error: error.message
    });
  }
});

// @route   DELETE /api/allocations/:id
// @desc    Delete an allocation
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: 'Allocation not found'
      });
    }

    await Allocation.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Allocation deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting allocation',
      error: error.message
    });
  }
});

// @route   GET /api/allocations/:id/download/pdf
// @desc    Download allocation as PDF
// @access  Public
router.get('/:id/download/pdf', async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: 'Allocation not found'
      });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=DBSM_Room_Allocation_${new Date().toISOString().split('T')[0]}.pdf`);

    // Pipe the PDF to the response
    doc.pipe(res);

    // ── Header ──────────────────────────────────────────────────────────────
    doc.fillColor('#1a3a5c')
       .rect(0, 0, doc.page.width, 90)
       .fill();

    doc.fillColor('#ffffff')
       .fontSize(18)
       .font('Helvetica-Bold')
       .text('DON BOSCO SKILL MISSION (DBSM)', 50, 20, { align: 'center' })
       .fontSize(13)
       .text('Bengaluru - Hostel Management System', 50, 45, { align: 'center' })
       .fontSize(11)
       .text('ROOM ALLOCATION REPORT', 50, 68, { align: 'center' });

    doc.moveDown(2);

    // ── Summary Section ──────────────────────────────────────────────────────
    const summaryY = 110;
    doc.fillColor('#1a3a5c')
       .fontSize(13)
       .font('Helvetica-Bold')
       .text('Allocation Summary', 50, summaryY);

    doc.moveTo(50, summaryY + 18).lineTo(545, summaryY + 18).strokeColor('#1a3a5c').lineWidth(1).stroke();

    doc.fillColor('#333333').fontSize(10).font('Helvetica');
    const colA = 50, colB = 300;
    let infoY = summaryY + 28;

    const infoRows = [
      ['Allocation Date:', new Date(allocation.allocationDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })],
      ['Valid Until:', new Date(allocation.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })],
      ['Duration:', `${allocation.durationDays} Days`],
      ['Total Trainees:', `${allocation.totalTraineesAllocated}`],
      ['Boys Allocated:', `${allocation.boysAllocated}`],
      ['Girls Allocated:', `${allocation.girlsAllocated}`],
      ['Total Rooms Used:', `${allocation.totalRoomsUsed}`],
    ];

    infoRows.forEach(([label, value], idx) => {
      const x = idx % 2 === 0 ? colA : colB;
      const y = infoY + Math.floor(idx / 2) * 20;
      doc.font('Helvetica-Bold').text(label, x, y, { continued: true })
         .font('Helvetica').text(`  ${value}`);
    });

    doc.moveDown(4);

    // ── Room Allocation Details ───────────────────────────────────────────────
    let currentY = doc.y + 10;

    doc.fillColor('#1a3a5c')
       .fontSize(13)
       .font('Helvetica-Bold')
       .text('Room Allocation Details', 50, currentY);

    currentY += 20;
    doc.moveTo(50, currentY).lineTo(545, currentY).strokeColor('#1a3a5c').lineWidth(1).stroke();
    currentY += 10;

    const boysRooms = allocation.allocations.filter(a => a.genderType === 'Boys');
    const girlsRooms = allocation.allocations.filter(a => a.genderType === 'Girls');

    const renderSection = (title, roomAllocations, color) => {
      // Add page break if needed
      if (currentY > 700) {
        doc.addPage();
        currentY = 50;
      }

      // Section heading
      doc.fillColor(color)
         .fontSize(12)
         .font('Helvetica-Bold')
         .text(title, 50, currentY);
      currentY += 22;

      roomAllocations.forEach(roomAlloc => {
        // Add page break if needed
        if (currentY > 680) {
          doc.addPage();
          currentY = 50;
        }

        // Room header row
        doc.fillColor(color)
           .rect(50, currentY, 495, 22)
           .fill();

        doc.fillColor('#ffffff')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text(`Room ${roomAlloc.roomNumber} - ${roomAlloc.roomName}`, 58, currentY + 6, { continued: true })
           .text(`  |  Capacity: ${roomAlloc.capacity}  |  Occupied: ${roomAlloc.assignedTrainees.length}`, { align: 'right', width: 480 });

        currentY += 22;

        if (roomAlloc.assignedTrainees.length === 0) {
          doc.fillColor('#777777').fontSize(9).font('Helvetica').text('  No trainees assigned', 58, currentY + 5);
          currentY += 20;
        } else {
          // Column headers
          doc.fillColor('#555555').fontSize(9).font('Helvetica-Bold')
             .text('#', 58, currentY + 4)
             .text('Name', 80, currentY + 4)
             .text('Location', 300, currentY + 4);
          currentY += 18;

          roomAlloc.assignedTrainees.forEach((trainee, idx) => {
            if (currentY > 700) {
              doc.addPage();
              currentY = 50;
            }

            // Alternate row shading
            if (idx % 2 === 0) {
              doc.fillColor('#f5f7fa').rect(50, currentY, 495, 18).fill();
            }

            doc.fillColor('#333333').fontSize(9).font('Helvetica')
               .text(String(idx + 1), 58, currentY + 4)
               .text(trainee.name, 80, currentY + 4)
               .text(trainee.fromLocation, 300, currentY + 4);

            currentY += 18;
          });
        }

        currentY += 12;
      });

      currentY += 8;
    };

    renderSection("BOYS ROOMS", boysRooms, '#1a3a5c');
    renderSection("GIRLS ROOMS", girlsRooms, '#b5451b');

    // ── Footer ───────────────────────────────────────────────────────────────
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc.fillColor('#1a3a5c')
         .rect(0, doc.page.height - 40, doc.page.width, 40)
         .fill();
      doc.fillColor('#ffffff')
         .fontSize(8)
         .font('Helvetica')
         .text(
           `DBSM Bengaluru Hostel Management System  |  Generated on ${new Date().toLocaleString('en-IN')}  |  Page ${i + 1} of ${pageCount}`,
           50,
           doc.page.height - 24,
           { align: 'center', width: doc.page.width - 100 }
         );
    }

    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating PDF',
      error: error.message
    });
  }
});

// @route   GET /api/allocations/:id/download/excel
// @desc    Download allocation as Excel
// @access  Public
router.get('/:id/download/excel', async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id);

    if (!allocation) {
      return res.status(404).json({
        success: false,
        message: 'Allocation not found'
      });
    }

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'DBSM Hostel Management System';
    workbook.created = new Date();

    // ── Summary Sheet ──────────────────────────────────────────────────────
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { key: 'key', width: 30 },
      { key: 'value', width: 30 }
    ];

    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 14 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1a3a5c' } },
      alignment: { horizontal: 'center' }
    };

    // Title
    summarySheet.mergeCells('A1:B1');
    summarySheet.getCell('A1').value = 'DBSM Bengaluru - Room Allocation Report';
    summarySheet.getCell('A1').style = headerStyle;
    summarySheet.getRow(1).height = 30;

    summarySheet.mergeCells('A2:B2');
    summarySheet.getCell('A2').value = 'Allocation Summary';
    summarySheet.getCell('A2').style = {
      font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2d6a9f' } },
      alignment: { horizontal: 'center' }
    };

    const summaryLabelStyle = {
      font: { bold: true, color: { argb: 'FF1a3a5c' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFe8f0f7' } },
      border: { bottom: { style: 'thin', color: { argb: 'FFd0d8e4' } } }
    };

    const summaryRows = [
      ['Allocation Date', new Date(allocation.allocationDate).toLocaleDateString('en-IN')],
      ['Valid Until', new Date(allocation.expiryDate).toLocaleDateString('en-IN')],
      ['Duration', `${allocation.durationDays} Days`],
      ['Total Trainees Allocated', allocation.totalTraineesAllocated],
      ['Boys Allocated', allocation.boysAllocated],
      ['Girls Allocated', allocation.girlsAllocated],
      ['Total Rooms Used', allocation.totalRoomsUsed],
    ];

    summaryRows.forEach((row, i) => {
      const r = summarySheet.addRow({ key: row[0], value: row[1] });
      r.getCell('key').style = summaryLabelStyle;
      r.getCell('value').style = { border: { bottom: { style: 'thin', color: { argb: 'FFd0d8e4' } } } };
    });

    // ── Boys Allocation Sheet ──────────────────────────────────────────────
    const boysSheet = workbook.addWorksheet('Boys Allocation');
    boysSheet.columns = [
      { header: 'Room No.', key: 'roomNumber', width: 12 },
      { header: 'Room Name', key: 'roomName', width: 15 },
      { header: 'Capacity', key: 'capacity', width: 10 },
      { header: 'Occupied', key: 'occupied', width: 10 },
      { header: 'Trainee Name', key: 'name', width: 28 },
      { header: 'From Location', key: 'fromLocation', width: 22 }
    ];

    // Style header row
    boysSheet.getRow(1).eachCell(cell => {
      cell.style = {
        font: { bold: true, color: { argb: 'FFFFFFFF' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1a3a5c' } },
        alignment: { horizontal: 'center', vertical: 'middle' },
        border: { bottom: { style: 'medium', color: { argb: 'FF000000' } } }
      };
    });
    boysSheet.getRow(1).height = 22;

    allocation.allocations.filter(a => a.genderType === 'Boys').forEach(roomAlloc => {
      roomAlloc.assignedTrainees.forEach((trainee, idx) => {
        const row = boysSheet.addRow({
          roomNumber: idx === 0 ? roomAlloc.roomNumber : '',
          roomName: idx === 0 ? roomAlloc.roomName : '',
          capacity: idx === 0 ? roomAlloc.capacity : '',
          occupied: idx === 0 ? roomAlloc.assignedTrainees.length : '',
          name: trainee.name,
          fromLocation: trainee.fromLocation
        });

        const rowStyle = {
          fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFf0f4f8' : 'FFFFFFFF' } },
          border: { bottom: { style: 'thin', color: { argb: 'FFd0d8e4' } } }
        };
        row.eachCell(cell => { cell.style = rowStyle; });
      });

      // Separator row between rooms
      const sep = boysSheet.addRow({});
      sep.height = 6;
    });

    // ── Girls Allocation Sheet ──────────────────────────────────────────────
    const girlsSheet = workbook.addWorksheet('Girls Allocation');
    girlsSheet.columns = [
      { header: 'Room No.', key: 'roomNumber', width: 12 },
      { header: 'Room Name', key: 'roomName', width: 15 },
      { header: 'Capacity', key: 'capacity', width: 10 },
      { header: 'Occupied', key: 'occupied', width: 10 },
      { header: 'Trainee Name', key: 'name', width: 28 },
      { header: 'From Location', key: 'fromLocation', width: 22 }
    ];

    girlsSheet.getRow(1).eachCell(cell => {
      cell.style = {
        font: { bold: true, color: { argb: 'FFFFFFFF' } },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8B2252' } },
        alignment: { horizontal: 'center', vertical: 'middle' },
        border: { bottom: { style: 'medium', color: { argb: 'FF000000' } } }
      };
    });
    girlsSheet.getRow(1).height = 22;

    allocation.allocations.filter(a => a.genderType === 'Girls').forEach(roomAlloc => {
      roomAlloc.assignedTrainees.forEach((trainee, idx) => {
        const row = girlsSheet.addRow({
          roomNumber: idx === 0 ? roomAlloc.roomNumber : '',
          roomName: idx === 0 ? roomAlloc.roomName : '',
          capacity: idx === 0 ? roomAlloc.capacity : '',
          occupied: idx === 0 ? roomAlloc.assignedTrainees.length : '',
          name: trainee.name,
          fromLocation: trainee.fromLocation
        });

        const rowStyle = {
          fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFfff0f5' : 'FFFFFFFF' } },
          border: { bottom: { style: 'thin', color: { argb: 'FFd0d8e4' } } }
        };
        row.eachCell(cell => { cell.style = rowStyle; });
      });

      const sep = girlsSheet.addRow({});
      sep.height = 6;
    });

    // Send the Excel file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=DBSM_Room_Allocation_${new Date().toISOString().split('T')[0]}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating Excel',
      error: error.message
    });
  }
});

module.exports = router;
