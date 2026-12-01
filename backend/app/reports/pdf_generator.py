"""
PDF Health Report Generator
Generates clinical-style, production-grade PDF health summary reports using ReportLab.
"""

import io
import json
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, HRFlowable
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    """Adds page numbers and footer to all pages."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        # Top banner line
        self.setStrokeColor(colors.HexColor("#0284C7"))
        self.setLineWidth(2)
        self.line(40, 755, 572, 755)

        # Footer
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(40, 40, 572, 40)
        self.drawString(40, 28, "Intelligent Health Parameter Analysis Report • Informational Only")
        self.drawRightString(572, 28, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()


def get_status_color(status_text: str) -> colors.HexColor:
    s = status_text.lower()
    if any(k in s for k in ["optimal", "normal"]):
        return colors.HexColor("#10B981")  # Emerald
    elif any(k in s for k in ["elevated", "overweight", "insufficient", "mild", "attention", "moderate"]):
        return colors.HexColor("#F59E0B")  # Amber
    else:
        return colors.HexColor("#EF4444")  # Crimson


def generate_health_pdf_report(user, health_record, analysis) -> io.BytesIO:
    """
    Builds a professional medical health analysis PDF document.
    Returns in-memory BytesIO buffer.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=40,
        rightMargin=40,
        topMargin=45,
        bottomMargin=50
    )

    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0F172A")
    )

    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#64748B")
    )

    section_heading = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#0284C7"),
        spaceBefore=8,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1E293B")
    )

    bullet_style = ParagraphStyle(
        "BulletItem",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
        leftIndent=12,
        firstLineIndent=-10,
        spaceAfter=3
    )

    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#475569")
    )

    story = []

    # 1. Header Banner
    story.append(Paragraph("INTELLIGENT HEALTH PARAMETER ANALYSIS", title_style))
    story.append(Paragraph("Automated Clinical Biomarker & Lifestyle Risk Assessment", subtitle_style))
    story.append(Spacer(1, 10))

    # 2. Patient / Demographics Card
    created_date_str = health_record.created_at.strftime("%B %d, %Y at %H:%M UTC") if health_record.created_at else datetime.utcnow().strftime("%B %d, %Y")
    
    patient_data = [
        [
            Paragraph(f"<b>Patient Name:</b> {user.name}", body_style),
            Paragraph(f"<b>Assessment Date:</b> {created_date_str}", body_style)
        ],
        [
            Paragraph(f"<b>Age / Gender:</b> {user.age} yrs • {user.gender}", body_style),
            Paragraph(f"<b>Record Reference ID:</b> #{health_record.id}", body_style)
        ]
    ]
    patient_table = Table(patient_data, colWidths=[266, 266])
    patient_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#E2E8F0")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(patient_table)
    story.append(Spacer(1, 10))

    # 3. Overall Health Status Hero Box
    overall_status_str = analysis.overall_status if analysis else "Assessment Completed"
    status_hex = get_status_color(overall_status_str)
    
    overall_data = [
        [
            Paragraph("<b>Overall Health Status:</b>", ParagraphStyle("WhiteText", parent=styles["Normal"], textColor=colors.white, fontName="Helvetica-Bold", fontSize=10)),
            Paragraph(f"<b>{overall_status_str.upper()}</b>", ParagraphStyle("WhiteStatus", parent=styles["Normal"], textColor=colors.white, fontName="Helvetica-Bold", fontSize=11, alignment=2))
        ]
    ]
    overall_table = Table(overall_data, colWidths=[240, 292])
    overall_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), status_hex),
        ('ALIGN', (0, 0), (0, 0), 'LEFT'),
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(overall_table)
    story.append(Spacer(1, 10))

    # 4. Parameters Table
    story.append(Paragraph("RECORDED PARAMETERS & CLINICAL CLASSIFICATION", section_heading))
    
    table_headers = [
        Paragraph("<b>Parameter</b>", body_style),
        Paragraph("<b>Recorded Value</b>", body_style),
        Paragraph("<b>Reference Interval</b>", body_style),
        Paragraph("<b>Status Classification</b>", body_style)
    ]
    
    params_rows = [
        table_headers,
        [
            Paragraph("Body Mass Index (BMI)", body_style),
            Paragraph(f"{analysis.bmi} kg/m² ({health_record.weight} kg, {health_record.height} cm)", body_style),
            Paragraph("18.5 – 24.9 kg/m²", body_style),
            Paragraph(f"<b>{analysis.bmi_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.bmi_status)))
        ],
        [
            Paragraph("Blood Pressure (BP)", body_style),
            Paragraph(f"{health_record.systolic_bp} / {health_record.diastolic_bp} mmHg", body_style),
            Paragraph("&lt; 120 / &lt; 80 mmHg", body_style),
            Paragraph(f"<b>{analysis.bp_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.bp_status)))
        ],
        [
            Paragraph("Resting Heart Rate", body_style),
            Paragraph(f"{health_record.heart_rate} bpm", body_style),
            Paragraph("60 – 100 bpm", body_style),
            Paragraph(f"<b>{analysis.heart_rate_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.heart_rate_status)))
        ],
        [
            Paragraph("Oxygen Saturation (SpO2)", body_style),
            Paragraph(f"{health_record.spo2} %", body_style),
            Paragraph("95 – 100 %", body_style),
            Paragraph(f"<b>{analysis.spo2_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.spo2_status)))
        ],
        [
            Paragraph("Blood Glucose", body_style),
            Paragraph(f"{health_record.blood_glucose} mg/dL", body_style),
            Paragraph("70 – 99 mg/dL (Fasting)", body_style),
            Paragraph(f"<b>{analysis.glucose_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.glucose_status)))
        ],
        [
            Paragraph("Body Temperature", body_style),
            Paragraph(f"{health_record.temperature} °C", body_style),
            Paragraph("36.1 – 37.2 °C", body_style),
            Paragraph(f"<b>{analysis.temperature_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.temperature_status)))
        ],
        [
            Paragraph("Sleep Duration", body_style),
            Paragraph(f"{health_record.sleep_hours} hours", body_style),
            Paragraph("7.0 – 9.0 hours", body_style),
            Paragraph(f"<b>{analysis.sleep_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.sleep_status)))
        ],
        [
            Paragraph("Physical Activity", body_style),
            Paragraph(f"{health_record.physical_activity}", body_style),
            Paragraph("Moderate / Active", body_style),
            Paragraph(f"<b>{analysis.activity_status}</b>", ParagraphStyle("StatusCol", parent=body_style, textColor=get_status_color(analysis.activity_status)))
        ]
    ]

    metrics_table = Table(params_rows, colWidths=[150, 150, 112, 120])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 10))

    # 5. Narrative Multi-Parameter Synthesis
    story.append(Paragraph("INTELLIGENT MULTI-PARAMETER SYNTHESIS", section_heading))
    summary_text = analysis.analysis_summary if analysis else "No analysis summary available."
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 8))

    # Contributing Attention Parameters
    contributing = []
    if analysis and analysis.contributing_parameters:
        try:
            contributing = json.loads(analysis.contributing_parameters)
        except Exception:
            contributing = [analysis.contributing_parameters]

    if contributing:
        story.append(Paragraph("<b>Primary Parameters Requiring Attention:</b>", body_style))
        for item in contributing:
            story.append(Paragraph(f"• {item}", bullet_style))
        story.append(Spacer(1, 6))

    # 6. Actionable Suggestions
    story.append(Paragraph("ACTIONABLE LIFESTYLE & PREVENTIVE GUIDELINES", section_heading))
    suggestions = []
    if analysis and analysis.suggestions:
        try:
            suggestions = json.loads(analysis.suggestions)
        except Exception:
            suggestions = [analysis.suggestions]

    if suggestions:
        for idx, sug in enumerate(suggestions, 1):
            story.append(Paragraph(f"<b>{idx}.</b> {sug}", bullet_style))
    else:
        story.append(Paragraph("Maintain active hydration, regular sleep patterns, and annual physical reviews.", body_style))
    story.append(Spacer(1, 10))

    # 7. Medical Disclaimer Box
    disclaimer_content = [
        [
            Paragraph(
                "<b>IMPORTANT MEDICAL DISCLAIMER:</b><br/>"
                "This report has been automatically generated by the Intelligent Health Parameter Analysis Web Application for "
                "educational and informational screening purposes only. It does NOT constitute medical diagnosis, professional "
                "consultation, or pharmaceutical prescription. Individuals with persistent symptoms or abnormal readings should "
                "consult a qualified medical doctor or primary healthcare provider immediately.",
                disclaimer_style
            )
        ]
    ]
    disclaimer_table = Table(disclaimer_content, colWidths=[532])
    disclaimer_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#E2E8F0")),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(KeepTogether([disclaimer_table]))

    # Build document with custom canvas
    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer
