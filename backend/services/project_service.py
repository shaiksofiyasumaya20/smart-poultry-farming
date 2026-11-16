from typing import Dict, Any

class ProjectService:
    def get_project_metadata(self) -> Dict[str, Any]:
        return {
            "project_title": "Smart Poultry Monitoring System",
            "project_category": "Community Service Project",
            "batch_number": "B5",
            "guide": {
                "name": "Mr. Y. Suresh",
                "designation": "Assistant Professor"
            },
            "team_members": [
                {
                    "name": "Shaik Karishma",
                    "roll_no": "24BQ1A4798",
                    "role": "ESP32 Programming & Data Transmission",
                    "description": "Writing code to collect sensor readings, configuring ESP32 and Wi-Fi, processing sensor data, and sending real-time data to cloud/database."
                },
                {
                    "name": "Shaik Nisar Fathima",
                    "roll_no": "24BQ1A47A4",
                    "role": "AI Disease Detection & Alert System",
                    "description": "Collecting poultry images, preparing dataset, developing AI-assisted disease detection model, identifying abnormal/diseased birds, and generating health alerts."
                },
                {
                    "name": "Shaik Sofiya Sumaya",
                    "roll_no": "24BQ1A47A8",
                    "role": "IoT Dashboard & System Integration",
                    "description": "Building web/mobile dashboard, displaying real-time sensor and AI results, designing graphs and alerts, integrating all modules, and performing system testing."
                },
                {
                    "name": "M. Mani Sankar Reddy",
                    "roll_no": "24BQ1A4773",
                    "role": "Hardware & Circuit Design",
                    "description": "Sensor selection and interfacing, temperature & humidity monitoring, gas/air-quality monitoring, sound monitoring, ESP32 wiring, and hardware testing."
                }
            ],
            "hardware_bom": [
                {"sno": 1, "component": "ESP32 Controller", "purpose": "Primary microcontroller & Wi-Fi gateway", "cost_inr": 400},
                {"sno": 2, "component": "DHT11 Sensor", "purpose": "Ambient temperature & relative humidity sensing", "cost_inr": 100},
                {"sno": 3, "component": "MQ-135 Sensor", "purpose": "Ammonia / hazardous gas detection", "cost_inr": 150},
                {"sno": 4, "component": "ESP32-CAM Module", "purpose": "Visual capture for AI health screening", "cost_inr": 600},
                {"sno": 5, "component": "5V DC Exhaust Fan", "purpose": "Automated poultry-house ventilation", "cost_inr": 150},
                {"sno": 6, "component": "Miscellaneous", "purpose": "Relay module, buzzer, breadboard, power adapter, wires", "cost_inr": 350}
            ],
            "total_budget_inr": 1750,
            "architecture_flow": [
                {"step": 1, "title": "Sensors", "description": "DHT11, MQ-135, and ESP32-CAM collect real-time ambient data and bird images"},
                {"step": 2, "title": "ESP32 Microcontroller", "description": "Acquires sensor data, converts ADC readings, and handles Wi-Fi transmission"},
                {"step": 3, "title": "Data Processing & AI", "description": "Evaluates environmental thresholds and runs PoultryNet image classifier"},
                {"step": 4, "title": "Actuation & Control", "description": "Triggers 5V exhaust fan via relay and buzzer alarm on critical thresholds"},
                {"step": 5, "title": "Farmer Monitoring UI", "description": "IoT Dashboard provides unified telemetry, diagnostic alerts, and trend history"}
            ]
        }

project_service = ProjectService()
