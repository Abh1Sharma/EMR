from weasyprint import HTML, CSS
from jinja2 import Template
from datetime import datetime
from typing import Optional
from ..models import Delivery, User


class PDFGenerator:
    """Service for generating PDF documents"""
    
    def __init__(self):
        self.template = self._get_delivery_template()
        self.css = self._get_pdf_styles()
    
    def generate_delivery_summary(self, delivery: Delivery, user: User) -> bytes:
        """Generate delivery summary PDF"""
        
        # Prepare template data
        context = self._prepare_delivery_context(delivery, user)
        
        # Render HTML
        html_content = self.template.render(**context)
        
        # Generate PDF
        html = HTML(string=html_content)
        pdf_bytes = html.write_pdf(stylesheets=[CSS(string=self.css)])
        
        return pdf_bytes
    
    def _prepare_delivery_context(self, delivery: Delivery, user: User) -> dict:
        """Prepare template context for delivery PDF"""
        
        encounter = delivery.encounter
        patient = encounter.patient
        
        # Format GA
        ga_display = ""
        if patient.ega_weeks is not None:
            ga_display = f"{patient.ega_weeks}"
            if patient.ega_days is not None:
                ga_display += f"+{patient.ega_days}"
            ga_display += " weeks"
        
        # Format baby data
        babies_data = []
        for baby in delivery.babies:
            baby_ga = ""
            if baby.ega_at_delivery_weeks is not None:
                baby_ga = f"{baby.ega_at_delivery_weeks}"
                if baby.ega_at_delivery_days is not None:
                    baby_ga += f"+{baby.ega_at_delivery_days}"
                baby_ga += " weeks"
            
            babies_data.append({
                "label": baby.label,
                "sex": baby.sex.value if baby.sex else "Unknown",
                "birth_datetime": baby.birth_datetime.strftime("%Y-%m-%d %H:%M") if baby.birth_datetime else "",
                "ga": baby_ga,
                "weight_g": baby.weight_g or "",
                "length_cm": baby.length_cm or "",
                "head_circum_cm": baby.head_circum_cm or "",
                "apgar_1": baby.apgar_1 or "",
                "apgar_5": baby.apgar_5 or "",
                "apgar_10": baby.apgar_10 or "",
                "resus_steps": ", ".join(baby.resus_steps) if baby.resus_steps else "None",
                "dcc": "Yes" if baby.delayed_cord_clamping else "No",
                "dcc_duration": f"{baby.dcc_duration_min} min" if baby.dcc_duration_min else "",
                "cord_gas": "Yes" if baby.cord_gas_taken else "No",
                "arterial_ph": baby.cord_gas_arterial_pH or "",
                "venous_ph": baby.cord_gas_venous_pH or "",
                "shoulder_dystocia": "Yes" if baby.shoulder_dystocia else "No",
                "dystocia_length": f"{baby.dystocia_length_sec} sec" if baby.dystocia_length_sec else "",
                "dystocia_interventions": ", ".join(baby.dystocia_interventions) if baby.dystocia_interventions else "",
                "complications": ", ".join(baby.neonatal_complications) if baby.neonatal_complications else "None",
                "id_bands_verified": "Yes" if baby.id_bands_verified else "No",
                "id_bands_by": baby.id_bands_verified_by or "",
                "nicu_transfer": "Yes" if baby.transfer_to_nicu else "No",
            })
        
        return {
            "patient": {
                "mrn": patient.mrn,
                "display_name": patient.display_name,
                "gp": patient.gp or "",
                "ga": ga_display,
            },
            "encounter": {
                "room": encounter.room,
                "attending": encounter.attending or "",
                "nurse": encounter.nurse or "",
            },
            "delivery": {
                "delivery_type": delivery.delivery_type.value if delivery.delivery_type else "Unknown",
                "induction_methods": ", ".join(delivery.induction_methods) if delivery.induction_methods else "None",
                "induction_reason": delivery.induction_reason or "",
                "fetal_surveillance": ", ".join(delivery.fetal_surveillance) if delivery.fetal_surveillance else "",
                "pain_management": ", ".join(delivery.pain_management) if delivery.pain_management else "",
                "rom_type": delivery.rom_type or "",
                "rom_datetime": delivery.rom_datetime.strftime("%Y-%m-%d %H:%M") if delivery.rom_datetime else "",
                "maternal_fever": "Yes" if delivery.maternal_fever else "No",
                "antibiotics": "Yes" if delivery.antibiotics_before_birth else "No",
                "antibiotics_last": delivery.antibiotics_last_datetime.strftime("%Y-%m-%d %H:%M") if delivery.antibiotics_last_datetime else "",
                "vbac_eligible": "Yes" if delivery.vbac_eligible else "No",
                "vbac_attempted": "Yes" if delivery.vbac_attempted else "No" if delivery.vbac_attempted is False else "",
                "start_labor": delivery.start_labor_ts.strftime("%Y-%m-%d %H:%M") if delivery.start_labor_ts else "",
                "fully_dilated": delivery.fully_dilated_ts.strftime("%Y-%m-%d %H:%M") if delivery.fully_dilated_ts else "",
                "pushing_start": delivery.pushing_start_ts.strftime("%Y-%m-%d %H:%M") if delivery.pushing_start_ts else "",
                "laceration": delivery.laceration or "None",
                "episiotomy": delivery.episiotomy or "None",
                "cs_stage": delivery.cs_stage or "",
                "cs_dilation": delivery.cs_dilation_cm or "",
                "cs_type": delivery.cs_type or "",
                "complications": ", ".join(delivery.complications) if delivery.complications else "None",
                "staff_caught": delivery.staff_caught_baby or "",
                "other_staff": ", ".join(delivery.other_staff) if delivery.other_staff else "",
                "instruments_count": delivery.instruments_count or 0,
                "needles_count": delivery.needles_count or 0,
                "sponges_count": delivery.sponges_count or 0,
            },
            "babies": babies_data,
            "generated": {
                "by": user.display_name,
                "at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "system": "L&D Overlay v1.0",
            }
        }
    
    def _get_delivery_template(self) -> Template:
        """Get Jinja2 template for delivery PDF"""
        template_str = """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Delivery Summary - {{ patient.mrn }}</title>
        </head>
        <body>
            <div class="header">
                <h1>Delivery Summary</h1>
                <div class="patient-info">
                    <div><strong>MRN:</strong> {{ patient.mrn }}</div>
                    <div><strong>Patient:</strong> {{ patient.display_name }}</div>
                    <div><strong>Room:</strong> {{ encounter.room }}</div>
                    <div><strong>GA:</strong> {{ patient.ga }}</div>
                    <div><strong>G/P:</strong> {{ patient.gp }}</div>
                    <div><strong>MRP:</strong> {{ encounter.attending }}</div>
                    <div><strong>Nurse:</strong> {{ encounter.nurse }}</div>
                    <div><strong>Delivery Type:</strong> {{ delivery.delivery_type }}</div>
                </div>
            </div>

            <div class="section">
                <h2>Maternal & Labour</h2>
                <div class="two-column">
                    <div>
                        <p><strong>Induction Methods:</strong> {{ delivery.induction_methods }}</p>
                        <p><strong>Induction Reason:</strong> {{ delivery.induction_reason }}</p>
                        <p><strong>Fetal Surveillance:</strong> {{ delivery.fetal_surveillance }}</p>
                        <p><strong>Pain Management:</strong> {{ delivery.pain_management }}</p>
                        <p><strong>ROM:</strong> {{ delivery.rom_type }} {{ delivery.rom_datetime }}</p>
                        <p><strong>Maternal Fever:</strong> {{ delivery.maternal_fever }}</p>
                        <p><strong>Antibiotics:</strong> {{ delivery.antibiotics }}</p>
                        {% if delivery.antibiotics_last %}
                        <p><strong>Last Antibiotic Dose:</strong> {{ delivery.antibiotics_last }}</p>
                        {% endif %}
                    </div>
                    <div>
                        <p><strong>VBAC Eligible:</strong> {{ delivery.vbac_eligible }}</p>
                        {% if delivery.vbac_attempted %}
                        <p><strong>VBAC Attempted:</strong> {{ delivery.vbac_attempted }}</p>
                        {% endif %}
                        <p><strong>Start Labor:</strong> {{ delivery.start_labor }}</p>
                        {% if delivery.fully_dilated %}
                        <p><strong>Fully Dilated:</strong> {{ delivery.fully_dilated }}</p>
                        {% endif %}
                        {% if delivery.pushing_start %}
                        <p><strong>Pushing Started:</strong> {{ delivery.pushing_start }}</p>
                        {% endif %}
                        <p><strong>Laceration:</strong> {{ delivery.laceration }}</p>
                        <p><strong>Episiotomy:</strong> {{ delivery.episiotomy }}</p>
                        {% if delivery.cs_stage %}
                        <p><strong>C/S Stage:</strong> {{ delivery.cs_stage }}</p>
                        <p><strong>C/S Dilation:</strong> {{ delivery.cs_dilation }} cm</p>
                        <p><strong>C/S Type:</strong> {{ delivery.cs_type }}</p>
                        {% endif %}
                        <p><strong>Complications:</strong> {{ delivery.complications }}</p>
                    </div>
                </div>
            </div>

            {% for baby in babies %}
            <div class="section">
                <h2>Baby {{ baby.label }}</h2>
                <div class="two-column">
                    <div>
                        <p><strong>Sex:</strong> {{ baby.sex }}</p>
                        <p><strong>Birth:</strong> {{ baby.birth_datetime }}</p>
                        <p><strong>GA at Delivery:</strong> {{ baby.ga }}</p>
                        <p><strong>Weight:</strong> {{ baby.weight_g }}g</p>
                        <p><strong>Length:</strong> {{ baby.length_cm }}cm</p>
                        <p><strong>Head Circumference:</strong> {{ baby.head_circum_cm }}cm</p>
                        
                        <div class="apgar-table">
                            <h3>APGAR Scores</h3>
                            <table>
                                <tr><td>1 min:</td><td>{{ baby.apgar_1 }}</td></tr>
                                <tr><td>5 min:</td><td>{{ baby.apgar_5 }}</td></tr>
                                {% if baby.apgar_10 %}
                                <tr><td>10 min:</td><td>{{ baby.apgar_10 }}</td></tr>
                                {% endif %}
                            </table>
                        </div>
                        
                        <p><strong>Resuscitation:</strong> {{ baby.resus_steps }}</p>
                    </div>
                    <div>
                        <p><strong>Delayed Cord Clamping:</strong> {{ baby.dcc }} {{ baby.dcc_duration }}</p>
                        <p><strong>Cord Gas:</strong> {{ baby.cord_gas }}</p>
                        {% if baby.arterial_ph %}
                        <p><strong>Arterial pH:</strong> {{ baby.arterial_ph }}</p>
                        {% endif %}
                        {% if baby.venous_ph %}
                        <p><strong>Venous pH:</strong> {{ baby.venous_ph }}</p>
                        {% endif %}
                        
                        {% if baby.shoulder_dystocia == "Yes" %}
                        <div class="dystocia">
                            <p><strong>Shoulder Dystocia:</strong> {{ baby.shoulder_dystocia }}</p>
                            <p><strong>Duration:</strong> {{ baby.dystocia_length }}</p>
                            <p><strong>Interventions:</strong> {{ baby.dystocia_interventions }}</p>
                        </div>
                        {% endif %}
                        
                        <p><strong>Complications:</strong> {{ baby.complications }}</p>
                        <p><strong>ID Bands Verified:</strong> {{ baby.id_bands_verified }} {% if baby.id_bands_by %}by {{ baby.id_bands_by }}{% endif %}</p>
                        <p><strong>Transfer to NICU:</strong> {{ baby.nicu_transfer }}</p>
                    </div>
                </div>
            </div>
            {% endfor %}

            <div class="section">
                <h2>Staff & Counts</h2>
                <p><strong>Staff Caught Baby:</strong> {{ delivery.staff_caught }}</p>
                <p><strong>Other Staff:</strong> {{ delivery.other_staff }}</p>
                <div class="counts">
                    <div><strong>Instruments:</strong> {{ delivery.instruments_count }}</div>
                    <div><strong>Needles:</strong> {{ delivery.needles_count }}</div>
                    <div><strong>Sponges:</strong> {{ delivery.sponges_count }}</div>
                </div>
            </div>

            <div class="footer">
                <p>Generated by {{ generated.by }} on {{ generated.at }}</p>
                <p>{{ generated.system }}</p>
            </div>
        </body>
        </html>
        """
        return Template(template_str)
    
    def _get_pdf_styles(self) -> str:
        """Get CSS styles for PDF"""
        return """
        @page {
            size: A4;
            margin: 1in;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.3;
        }
        
        .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        
        .header h1 {
            margin: 0 0 10px 0;
            font-size: 18pt;
        }
        
        .patient-info {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 10px;
            font-size: 10pt;
        }
        
        .section {
            margin-bottom: 20px;
            page-break-inside: avoid;
        }
        
        .section h2 {
            background-color: #f0f0f0;
            padding: 5px 10px;
            margin: 0 0 10px 0;
            font-size: 14pt;
            border-left: 4px solid #333;
        }
        
        .section h3 {
            font-size: 12pt;
            margin: 10px 0 5px 0;
        }
        
        .two-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }
        
        .apgar-table table {
            border-collapse: collapse;
            margin-top: 5px;
        }
        
        .apgar-table td {
            border: 1px solid #ccc;
            padding: 3px 8px;
            font-size: 10pt;
        }
        
        .counts {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 10px;
            margin-top: 10px;
        }
        
        .dystocia {
            background-color: #fffbf0;
            border: 1px solid #ffa500;
            padding: 8px;
            margin: 5px 0;
        }
        
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 9pt;
            color: #666;
            border-top: 1px solid #ccc;
            padding-top: 10px;
        }
        
        p {
            margin: 3px 0;
        }
        
        strong {
            font-weight: bold;
        }
        """