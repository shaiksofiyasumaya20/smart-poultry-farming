import os
import csv
from typing import List, Dict, Any, Optional

WORKSPACE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CSV_PATH = os.path.join(WORKSPACE, "smart_poultry_simulated_sensor_readings.csv")

class SensorService:
    def __init__(self):
        self.records: List[Dict[str, Any]] = []
        self.summary: Dict[str, Any] = {}
        self._load_data()

    def _load_data(self):
        if not os.path.exists(CSV_PATH):
            raise FileNotFoundError(f"Sensor CSV not found at {CSV_PATH}")

        with open(CSV_PATH, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for idx, row in enumerate(reader):
                # Preserve all original fields with explicit types
                record = {
                    "index": idx,
                    "timestamp": row["timestamp"],
                    "data_mode": row["data_mode"],
                    "temperature_c": float(row["temperature_c"]),
                    "humidity_percent": float(row["humidity_percent"]),
                    "mq135_raw_adc": float(row["mq135_raw_adc"]),
                    "mq135_relative_index": float(row["mq135_relative_index"]),
                    "fan_status": row["fan_status"],
                    "relay_status": row["relay_status"],
                    "buzzer_status": row["buzzer_status"],
                    "environment_status": row["environment_status"],
                    "automation_reason": row["automation_reason"],
                    "temperature_threshold_on_c": float(row["temperature_threshold_on_c"]),
                    "temperature_threshold_off_c": float(row["temperature_threshold_off_c"]),
                    "gas_index_threshold_on": float(row["gas_index_threshold_on"]),
                    "gas_index_threshold_off": float(row["gas_index_threshold_off"])
                }
                self.records.append(record)

        self._compute_summary()

    def _compute_summary(self):
        total = len(self.records)
        temps = [r["temperature_c"] for r in self.records]
        hums = [r["humidity_percent"] for r in self.records]
        mq_raws = [r["mq135_raw_adc"] for r in self.records]
        mq_idxs = [r["mq135_relative_index"] for r in self.records]

        env_counts = {}
        fan_counts = {}
        relay_counts = {}
        buzzer_counts = {}
        reason_counts = {}

        for r in self.records:
            env_counts[r["environment_status"]] = env_counts.get(r["environment_status"], 0) + 1
            fan_counts[r["fan_status"]] = fan_counts.get(r["fan_status"], 0) + 1
            relay_counts[r["relay_status"]] = relay_counts.get(r["relay_status"], 0) + 1
            buzzer_counts[r["buzzer_status"]] = buzzer_counts.get(r["buzzer_status"], 0) + 1
            reason_counts[r["automation_reason"]] = reason_counts.get(r["automation_reason"], 0) + 1

        self.summary = {
            "total_records": total,
            "time_range": {
                "start": self.records[0]["timestamp"] if total > 0 else None,
                "end": self.records[-1]["timestamp"] if total > 0 else None,
                "interval_minutes": 10
            },
            "metrics": {
                "temperature": {
                    "unit": "°C",
                    "min": round(min(temps), 2),
                    "max": round(max(temps), 2),
                    "mean": round(sum(temps) / total, 2),
                    "latest": temps[-1]
                },
                "humidity": {
                    "unit": "%",
                    "min": round(min(hums), 2),
                    "max": round(max(hums), 2),
                    "mean": round(sum(hums) / total, 2),
                    "latest": hums[-1],
                    "demonstration_reference_band": "50% - 70% RH (configurable demo reference)"
                },
                "mq135_gas": {
                    "raw_adc": {
                        "min": round(min(mq_raws), 1),
                        "max": round(max(mq_raws), 1),
                        "mean": round(sum(mq_raws) / total, 1),
                        "latest": mq_raws[-1]
                    },
                    "relative_index": {
                        "min": round(min(mq_idxs), 2),
                        "max": round(max(mq_idxs), 2),
                        "mean": round(sum(mq_idxs) / total, 2),
                        "latest": mq_idxs[-1],
                        "note": "Relative index = ADC/10 (relative air quality indicator, not calibrated ppm)"
                    }
                }
            },
            "actuators": {
                "fan": fan_counts,
                "relay": relay_counts,
                "buzzer": buzzer_counts
            },
            "environment_status_distribution": env_counts,
            "automation_reasons": reason_counts,
            "thresholds": {
                "fan_on_temperature_c": 30.0,
                "fan_off_temperature_c": 28.5,
                "fan_on_gas_index": 65.0,
                "fan_off_gas_index": 55.0,
                "buzzer_alarm_temperature_c": 34.0,
                "buzzer_alarm_gas_index": 85.0
            },
            "historical_integrity": {
                "records_preserved": total,
                "all_buzzer_status_off": buzzer_counts.get("OFF", 0) == total,
                "is_simulated_dataset": True
            }
        }

    def get_summary(self) -> Dict[str, Any]:
        return self.summary

    def get_records(self, offset: int = 0, limit: int = 100, status_filter: Optional[str] = None) -> Dict[str, Any]:
        filtered = self.records
        if status_filter:
            filtered = [r for r in filtered if r["environment_status"].upper() == status_filter.upper()]
        
        sliced = filtered[offset:offset + limit]
        return {
            "total": len(filtered),
            "offset": offset,
            "limit": limit,
            "records": sliced
        }

    def get_record_by_index(self, index: int) -> Optional[Dict[str, Any]]:
        if 0 <= index < len(self.records):
            return self.records[index]
        return None

    def get_timeseries(self, step: int = 1) -> List[Dict[str, Any]]:
        # Downsample or full time series for frontend charting
        return [{
            "index": r["index"],
            "timestamp": r["timestamp"],
            "temperature_c": r["temperature_c"],
            "humidity_percent": r["humidity_percent"],
            "mq135_relative_index": r["mq135_relative_index"],
            "fan_status": r["fan_status"],
            "environment_status": r["environment_status"]
        } for r in self.records[::step]]

sensor_service = SensorService()
