from typing import Dict, Any

class TestBenchService:
    def __init__(self):
        # Default threshold parameters matching hardware specification
        self.FAN_ON_TEMP = 30.0
        self.FAN_OFF_TEMP = 28.5
        self.FAN_ON_GAS = 65.0
        self.FAN_OFF_GAS = 55.0
        self.BUZZER_ALARM_TEMP = 34.0
        self.BUZZER_ALARM_GAS = 85.0

    def evaluate_state(
        self,
        temperature_c: float,
        gas_index: float,
        previous_fan_state: str = "OFF",
        previous_buzzer_state: str = "OFF"
    ) -> Dict[str, Any]:
        """
        Evaluates simulated environmental conditions against automated hardware thresholds.
        Includes hysteresis for fan control and emergency alarm threshold for buzzer.
        This operates strictly in an isolated simulation sandbox.
        """
        # Fan logic with hysteresis
        fan_trigger_reasons = []
        if temperature_c >= self.FAN_ON_TEMP:
            fan_trigger_reasons.append(f"Temperature ({temperature_c:.1f}°C) >= {self.FAN_ON_TEMP}°C")
        if gas_index >= self.FAN_ON_GAS:
            fan_trigger_reasons.append(f"Gas Index ({gas_index:.1f}) >= {self.FAN_ON_GAS}")

        if fan_trigger_reasons:
            current_fan = "ON"
            automation_reason = " | ".join(fan_trigger_reasons)
        elif previous_fan_state == "ON" and (temperature_c > self.FAN_OFF_TEMP or gas_index > self.FAN_OFF_GAS):
            # Maintain fan ON due to hysteresis
            current_fan = "ON"
            automation_reason = "Hysteresis hold: cooling down toward target off-thresholds"
        else:
            current_fan = "OFF"
            automation_reason = "Conditions nominal; fan idle"

        # Relay follows fan state
        current_relay = current_fan

        # Buzzer emergency logic
        buzzer_trigger_reasons = []
        if temperature_c >= self.BUZZER_ALARM_TEMP:
            buzzer_trigger_reasons.append(f"CRITICAL HEAT: Temperature ({temperature_c:.1f}°C) >= {self.BUZZER_ALARM_TEMP}°C")
        if gas_index >= self.BUZZER_ALARM_GAS:
            buzzer_trigger_reasons.append(f"CRITICAL GAS: Relative Index ({gas_index:.1f}) >= {self.BUZZER_ALARM_GAS}")

        if buzzer_trigger_reasons:
            current_buzzer = "ON"
            alarm_details = " | ".join(buzzer_trigger_reasons)
            env_status = "CRITICAL ALERT"
        elif current_fan == "ON":
            current_buzzer = "OFF"
            alarm_details = "Buzzer inactive"
            env_status = "WARNING"
        else:
            current_buzzer = "OFF"
            alarm_details = "Buzzer inactive"
            env_status = "NORMAL"

        return {
            "inputs": {
                "simulated_temperature_c": round(temperature_c, 1),
                "simulated_gas_index": round(gas_index, 1)
            },
            "actuator_outputs": {
                "fan_status": current_fan,
                "relay_status": current_relay,
                "buzzer_status": current_buzzer
            },
            "environment_status": env_status,
            "automation_reason": automation_reason,
            "buzzer_alarm_details": alarm_details,
            "threshold_rules": {
                "fan_on": f"Temp >= {self.FAN_ON_TEMP}°C OR Gas Index >= {self.FAN_ON_GAS}",
                "fan_off": f"Temp <= {self.FAN_OFF_TEMP}°C AND Gas Index <= {self.FAN_OFF_GAS}",
                "buzzer_alarm": f"Temp >= {self.BUZZER_ALARM_TEMP}°C OR Gas Index >= {self.BUZZER_ALARM_GAS}"
            },
            "sandbox_disclaimer": "Diagnostic demonstration test bench only. Does not alter or overwrite historical 7-day dataset records."
        }

test_bench_service = TestBenchService()
